import { Pedometer } from 'expo-sensors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  StepData,
  applyLiveReading,
  averageSteps,
  emptyDay,
  localDateKey,
  localDateKeyDaysAgo,
  startLiveCount,
  toStepData,
} from './stepMath';

export type { StepData } from './stepMath';

const STORAGE_KEY = 'STEP_DATA';

export const stepCounterService = {
  // Check if pedometer is available
  isAvailable: async (): Promise<boolean> => {
    try {
      return await Pedometer.isAvailableAsync();
    } catch (error) {
      console.error('Error checking pedometer availability:', error);
      return false;
    }
  },

  /**
   * Whether the app may read the step sensor, asking the user if it has not
   * asked before. iOS calls this Motion & Fitness; Android 10 and later call it
   * physical activity. Without it the sensor reports nothing.
   */
  ensurePermission: async (): Promise<boolean> => {
    try {
      const current = await Pedometer.getPermissionsAsync();
      if (current.granted) return true;
      if (!current.canAskAgain) return false;
      return (await Pedometer.requestPermissionsAsync()).granted;
    } catch (error) {
      console.error('Error checking step permission:', error);
      return false;
    }
  },

  /** Whether permission was already given, without asking. */
  hasPermission: async (): Promise<boolean> => {
    try {
      return (await Pedometer.getPermissionsAsync()).granted;
    } catch {
      return false;
    }
  },

  // Start listening for step updates
  startTracking: async (callback: (data: StepData) => void) => {
    const isAvailable = await stepCounterService.isAvailable();
    if (!isAvailable) {
      console.log('Pedometer not available');
      return { error: 'Pedometer not available' };
    }
    if (!(await stepCounterService.ensurePermission())) {
      return { error: 'Step permission not granted' };
    }
    
    // The live count starts at zero each time we subscribe, so it is added to
    // what the day already had (see LiveCount in stepMath.ts).
    const alreadyToday = await stepCounterService.getStepsToday();
    let count = startLiveCount(alreadyToday.date, alreadyToday.steps);

    return Pedometer.watchStepCount(result => {
      const reading = applyLiveReading(count, result.steps, localDateKey());
      count = reading.count;

      const stepData = toStepData(count.day, reading.total);
      stepCounterService.saveSteps(stepData);
      callback(stepData);
    });
  },
  
  // Get steps for today
  getStepsToday: async (): Promise<StepData> => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    const today = localDateKey(end);

    try {
      const saved = await stepCounterService.getLocalSteps(today);

      // Web and some emulators have no pedometer: use what is saved (demo data) or an empty day
      if (!(await stepCounterService.isAvailable())) {
        return saved ?? emptyDay(today);
      }

      // iOS can report the whole day so far. Android cannot query a date range
      // (the call throws), so there the saved total is all we have.
      let sensorSteps = 0;
      if (await stepCounterService.hasPermission()) {
        try {
          sensorSteps = (await Pedometer.getStepCountAsync(start, end)).steps;
        } catch {
          sensorSteps = 0;
        }
      }

      const stepData = toStepData(today, Math.max(saved?.steps ?? 0, sensorSteps));
      await stepCounterService.saveSteps(stepData);
      return stepData;
    } catch (error) {
      console.error('Error getting steps for today:', error);
      return emptyDay(today);
    }
  },
  
  // Save steps locally
  saveSteps: async (stepData: StepData): Promise<boolean> => {
    try {
      const existingData = await AsyncStorage.getItem(STORAGE_KEY);
      let allStepData: Record<string, StepData> = existingData ? JSON.parse(existingData) : {};
      
      allStepData[stepData.date] = stepData;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(allStepData));
      return true;
    } catch (error) {
      console.error('Error saving steps:', error);
      return false;
    }
  },
  
  // Get local steps for a specific date
  getLocalSteps: async (date: string): Promise<StepData | null> => {
    try {
      const existingData = await AsyncStorage.getItem(STORAGE_KEY);
      if (!existingData) return null;
      
      const allStepData: Record<string, StepData> = JSON.parse(existingData);
      return allStepData[date] || null;
    } catch (error) {
      console.error('Error getting local steps:', error);
      return null;
    }
  },
  
  // Get step history for last N days
  getStepHistory: async (days = 7): Promise<StepData[]> => {
    try {
      const existingData = await AsyncStorage.getItem(STORAGE_KEY);
      if (!existingData) return [];
      
      const allStepData: Record<string, StepData> = JSON.parse(existingData);
      const result: StepData[] = [];
      
      // Get last N days
      for (let i = 0; i < days; i++) {
        const dateStr = localDateKeyDaysAgo(i);
        result.push(allStepData[dateStr] ?? emptyDay(dateStr));
      }
      
      return result.reverse();
    } catch (error) {
      console.error('Error getting step history:', error);
      return [];
    }
  },
  
  // Get weekly average
  getWeeklyAverage: async (): Promise<number> => {
    return averageSteps(await stepCounterService.getStepHistory(7));
  },
  
  // Clear all step data (for testing)
  clearAllData: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing step data:', error);
    }
  },
  
  // Generate mock data for development
  generateMockData: async (): Promise<void> => {
    try {
      const mockData: Record<string, StepData> = {};
      
      // Generate data for last 14 days
      for (let i = 0; i < 14; i++) {
        const dateStr = localDateKeyDaysAgo(i);

        // A believable fortnight: a few goal days, a lazy Sunday, and today part-finished
        const shape = [0.66, 1.08, 0.74, 1.16, 0.52, 0.93, 1.03, 0.81, 0.69, 1.12, 0.88, 0.61, 1.05, 0.77];
        const jitter = Math.floor(Math.random() * 600) - 300;
        const steps = Math.max(Math.round(shape[i] * 10000) + jitter, 0);
        
        mockData[dateStr] = toStepData(dateStr, steps);
      }
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(mockData));
    } catch (error) {
      console.error('Error generating mock data:', error);
    }
  }
}; 