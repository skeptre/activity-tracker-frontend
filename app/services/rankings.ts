/** Pure leaderboard logic: merging, sorting and numbering. */

export interface UserRanking {
  id: string;
  name: string;
  steps: number;
  position: number;
  profileImage?: string;
}

/** Simulated friends so the leaderboard has company in demo mode. */
export const DEMO_FRIENDS: Omit<UserRanking, 'position'>[] = [
  { id: 'f1', name: 'Maya Chen', steps: 11240 },
  { id: 'f2', name: 'Jordan Lee', steps: 9875 },
  { id: 'f3', name: 'Priya Shah', steps: 8120 },
  { id: 'f4', name: 'Tom Becker', steps: 7455 },
  { id: 'f5', name: 'Lena Fischer', steps: 6310 },
  { id: 'f6', name: 'Omar Haddad', steps: 5020 },
];

/** Sort by steps, highest first, and number the positions from 1. */
export const rank = (entries: Omit<UserRanking, 'position'>[]): UserRanking[] =>
  [...entries]
    .sort((a, b) => b.steps - a.steps)
    .map((entry, index) => ({ ...entry, position: index + 1 }));

/** Add the demo friends to real entries (never twice), then rank everyone. */
export const withDemoFriends = (rankings: UserRanking[]): UserRanking[] => {
  const ids = new Set(rankings.map(r => r.id));
  return rank([...rankings, ...DEMO_FRIENDS.filter(friend => !ids.has(friend.id))]);
};
