import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pedometer } from 'expo-sensors';
import { stepCounterService } from '../stepCounterService';
import { localDateKey, localDateKeyDaysAgo, toStepData } from '../stepMath';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factories cannot use import
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-sensors', () => ({
  Pedometer: {
    isAvailableAsync: jest.fn(),
    getStepCountAsync: jest.fn(),
    watchStepCount: jest.fn(),
    getPermissionsAsync: jest.fn(),
    requestPermissionsAsync: jest.fn(),
  },
}));

const pedometer = Pedometer as jest.Mocked<typeof Pedometer>;
const today = () => localDateKey();

/** Capture the callback the service hands to the pedometer, so a test can send readings. */
const captureLiveCallback = () => {
  let send: (steps: number) => void = () => {};
  pedometer.watchStepCount.mockImplementation(callback => {
    send = steps => callback({ steps });
    return { remove: jest.fn() } as any;
  });
  return (steps: number) => send(steps);
};

/** Let saves that the service started but did not wait for finish. */
const flushPromises = () => new Promise(resolve => setImmediate(resolve));

const permission = (granted: boolean, canAskAgain = true) => ({ granted, canAskAgain }) as any;

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  // Permission already given, unless a test says otherwise
  pedometer.getPermissionsAsync.mockResolvedValue(permission(true));
});

describe('getStepsToday', () => {
  it('returns an empty day when there is no pedometer and nothing saved', async () => {
    pedometer.isAvailableAsync.mockResolvedValue(false);

    expect(await stepCounterService.getStepsToday()).toEqual(toStepData(today(), 0));
    expect(pedometer.getStepCountAsync).not.toHaveBeenCalled();
  });

  it('returns the saved day when there is no pedometer (the web demo)', async () => {
    pedometer.isAvailableAsync.mockResolvedValue(false);
    await stepCounterService.saveSteps(toStepData(today(), 6877));

    expect((await stepCounterService.getStepsToday()).steps).toBe(6877);
  });

  it('uses the sensor total when it is ahead of what was saved (iOS)', async () => {
    pedometer.isAvailableAsync.mockResolvedValue(true);
    pedometer.getStepCountAsync.mockResolvedValue({ steps: 8000 });
    await stepCounterService.saveSteps(toStepData(today(), 5000));

    expect((await stepCounterService.getStepsToday()).steps).toBe(8000);
  });

  it('keeps the saved total when the sensor cannot report a date range (Android)', async () => {
    pedometer.isAvailableAsync.mockResolvedValue(true);
    pedometer.getStepCountAsync.mockRejectedValue(new Error('not supported on Android'));
    await stepCounterService.saveSteps(toStepData(today(), 5000));

    expect((await stepCounterService.getStepsToday()).steps).toBe(5000);
  });
});

describe('startTracking', () => {
  it('reports an error instead of subscribing when there is no pedometer', async () => {
    pedometer.isAvailableAsync.mockResolvedValue(false);
    jest.spyOn(console, 'log').mockImplementation(() => {});

    const result = await stepCounterService.startTracking(jest.fn());

    expect(result).toEqual({ error: 'Pedometer not available' });
    expect(pedometer.watchStepCount).not.toHaveBeenCalled();
  });

  it('adds live steps to the total the day already had', async () => {
    pedometer.isAvailableAsync.mockResolvedValue(true);
    pedometer.getStepCountAsync.mockRejectedValue(new Error('not supported on Android'));
    await stepCounterService.saveSteps(toStepData(today(), 5000));
    const sendReading = captureLiveCallback();
    const onUpdate = jest.fn();

    await stepCounterService.startTracking(onUpdate);
    sendReading(10); // ten steps since the app started listening
    await flushPromises();

    // Before the fix this reported 10 and overwrote the day's 5,000.
    expect(onUpdate).toHaveBeenLastCalledWith(toStepData(today(), 5010));
    expect((await stepCounterService.getLocalSteps(today()))?.steps).toBe(5010);
  });
});

describe('getStepHistory', () => {
  it('returns one entry per day, oldest first, with zeros for days without data', async () => {
    await stepCounterService.saveSteps(toStepData(today(), 4000));
    await stepCounterService.saveSteps(toStepData(localDateKeyDaysAgo(2), 9000));

    const history = await stepCounterService.getStepHistory(3);

    expect(history.map(day => day.date)).toEqual([
      localDateKeyDaysAgo(2),
      localDateKeyDaysAgo(1),
      today(),
    ]);
    expect(history.map(day => day.steps)).toEqual([9000, 0, 4000]);
  });

  it('is empty when nothing has ever been saved', async () => {
    expect(await stepCounterService.getStepHistory(7)).toEqual([]);
  });
});

describe('getWeeklyAverage', () => {
  it('averages over all seven days, counting missing days as zero', async () => {
    await stepCounterService.saveSteps(toStepData(today(), 7000));

    expect(await stepCounterService.getWeeklyAverage()).toBe(1000);
  });
});

describe('step permission', () => {
  it('does not ask again when permission was already given', async () => {
    expect(await stepCounterService.ensurePermission()).toBe(true);
    expect(pedometer.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it('asks the user when it has not asked before', async () => {
    pedometer.getPermissionsAsync.mockResolvedValue(permission(false, true));
    pedometer.requestPermissionsAsync.mockResolvedValue(permission(true));

    expect(await stepCounterService.ensurePermission()).toBe(true);
    expect(pedometer.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('does not ask again after the user said no for good', async () => {
    pedometer.getPermissionsAsync.mockResolvedValue(permission(false, false));

    expect(await stepCounterService.ensurePermission()).toBe(false);
    expect(pedometer.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it('does not start listening when permission is refused', async () => {
    pedometer.isAvailableAsync.mockResolvedValue(true);
    pedometer.getPermissionsAsync.mockResolvedValue(permission(false, true));
    pedometer.requestPermissionsAsync.mockResolvedValue(permission(false));

    const result = await stepCounterService.startTracking(jest.fn());

    expect(result).toEqual({ error: 'Step permission not granted' });
    expect(pedometer.watchStepCount).not.toHaveBeenCalled();
  });

  it('does not query the sensor for today without permission', async () => {
    pedometer.isAvailableAsync.mockResolvedValue(true);
    pedometer.getPermissionsAsync.mockResolvedValue(permission(false, true));
    await stepCounterService.saveSteps(toStepData(today(), 1200));

    expect((await stepCounterService.getStepsToday()).steps).toBe(1200);
    expect(pedometer.getStepCountAsync).not.toHaveBeenCalled();
  });
});
