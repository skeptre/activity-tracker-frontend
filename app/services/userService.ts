import AsyncStorage from '@react-native-async-storage/async-storage';
import { authViewModel } from '../features/auth/viewModels/AuthViewModel';

const USER_STORAGE_KEY = 'USER_DATA';
const RANKING_STORAGE_KEY = 'USER_RANKINGS';

export interface User {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  steps?: number;
  lastActive?: string;
}

export interface UserRanking {
  id: string;
  name: string;
  steps: number;
  position: number;
  profileImage?: string;
}

/** Simulated friends so the leaderboard has company in demo mode. */
const DEMO_FRIENDS: Omit<UserRanking, 'position'>[] = [
  { id: 'f1', name: 'Maya Chen', steps: 11240 },
  { id: 'f2', name: 'Jordan Lee', steps: 9875 },
  { id: 'f3', name: 'Priya Shah', steps: 8120 },
  { id: 'f4', name: 'Tom Becker', steps: 7455 },
  { id: 'f5', name: 'Lena Fischer', steps: 6310 },
  { id: 'f6', name: 'Omar Haddad', steps: 5020 },
];

const withFriends = (rankings: UserRanking[]): UserRanking[] => {
  const ids = new Set(rankings.map(r => r.id));
  const merged = [
    ...rankings,
    ...DEMO_FRIENDS.filter(f => !ids.has(f.id)).map(f => ({ ...f, position: 0 })),
  ];
  merged.sort((a, b) => b.steps - a.steps);
  return merged.map((r, i) => ({ ...r, position: i + 1 }));
};

export const userService = {
  // Get current user
  getCurrentUser: async (): Promise<User | null> => {
    try {
      // First check if we have a user from auth
      const authUser = authViewModel.user;
      if (!authUser) return null;
      
      // Try to get additional user data from storage
      const userData = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (userData) {
        const parsedData = JSON.parse(userData);
        const user = parsedData[authUser.id];
        if (user) return user;
      }
      
      // Create a basic user object from auth data
      return {
        id: authUser.id,
        name: authUser.name || 'User',
        email: authUser.email,
        lastActive: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  },
  
  // Update user data
  updateUserData: async (userData: Partial<User>): Promise<boolean> => {
    try {
      const currentUser = await userService.getCurrentUser();
      if (!currentUser) return false;
      
      // Get all user data
      const storedData = await AsyncStorage.getItem(USER_STORAGE_KEY);
      const allUserData = storedData ? JSON.parse(storedData) : {};
      
      // Update current user
      allUserData[currentUser.id] = {
        ...currentUser,
        ...userData,
        lastUpdated: new Date().toISOString()
      };
      
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(allUserData));
      return true;
    } catch (error) {
      console.error('Error updating user data:', error);
      return false;
    }
  },
  
  // Get user rankings (currently generates simulated rankings)
  getUserRankings: async (): Promise<UserRanking[]> => {
    try {
      // For now, let's generate simulated rankings with current user
      const currentUser = await userService.getCurrentUser();
      if (!currentUser) return [];
      
      // Try to get existing rankings
      const rankingsData = await AsyncStorage.getItem(RANKING_STORAGE_KEY);
      if (rankingsData) {
        return withFriends(JSON.parse(rankingsData).filter((r: UserRanking) => r.id === currentUser.id));
      }
      
      // Create rankings with just the current user
      const currentUserSteps = currentUser.steps || Math.floor(Math.random() * 3000) + 7000;
      
      const rankings: UserRanking[] = [
        {
          id: currentUser.id,
          name: currentUser.name,
          steps: currentUserSteps,
          position: 1,
          profileImage: currentUser.profileImage,
        }
      ];
      
      // Store rankings
      await AsyncStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(rankings));
      
      return withFriends(rankings);
    } catch (error) {
      console.error('Error getting user rankings:', error);
      return [];
    }
  },
  
  // Update steps and rankings
  updateSteps: async (steps: number): Promise<boolean> => {
    try {
      // Update current user steps
      await userService.updateUserData({ steps });
      
      // Update rankings
      const rankings = await userService.getUserRankings();
      const currentUser = await userService.getCurrentUser();
      
      if (!currentUser) return false;
      
      // Keep only the current user's entry in storage; friends are merged on read
      const own = rankings.filter(r => r.id === currentUser.id);
      if (own.length) own[0].steps = steps;
      rankings.length = 0;
      rankings.push(...own);
      
      // Sort and update positions
      rankings.sort((a, b) => b.steps - a.steps);
      rankings.forEach((user, index) => {
        user.position = index + 1;
      });
      
      // Save updated rankings
      await AsyncStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(rankings));
      
      return true;
    } catch (error) {
      console.error('Error updating steps:', error);
      return false;
    }
  },
  
  // Generate demo data for testing
  generateDemoData: async (): Promise<void> => {
    try {
      const currentUser = await userService.getCurrentUser();
      if (!currentUser) return;
      
      const demoRankings: UserRanking[] = [
        {
          id: currentUser.id,
          name: currentUser.name,
          steps: 8567,
          position: 1,
          profileImage: currentUser.profileImage,
        }
      ];
      
      await AsyncStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(demoRankings));
    } catch (error) {
      console.error('Error generating demo data:', error);
    }
  }
}; 