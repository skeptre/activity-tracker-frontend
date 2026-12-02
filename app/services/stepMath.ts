/**
 * Pure step maths: no sensors, no storage, no clock unless one is passed in.
 * Everything here can be tested with plain inputs and outputs.
 */

export interface StepData {
  date: string;
  steps: number;
  calories: number;
  distance: number;
  duration: number;
}

/** Rough averages for an adult walking. */
export const CALORIES_PER_STEP = 0.04;
export const METRES_PER_STEP = 0.762;
export const STEPS_PER_MINUTE = 100;

export const caloriesFromSteps = (steps: number): number => Math.round(steps * CALORIES_PER_STEP);

/** Distance in kilometres, rounded to one decimal place. */
export const distanceKmFromSteps = (steps: number): number =>
  Math.round(((steps * METRES_PER_STEP) / 1000) * 10) / 10;

export const minutesFromSteps = (steps: number): number => Math.round(steps / STEPS_PER_MINUTE);

/** A full day record derived from a step count. */
export const toStepData = (date: string, steps: number): StepData => ({
  date,
  steps,
  calories: caloriesFromSteps(steps),
  distance: distanceKmFromSteps(steps),
  duration: minutesFromSteps(steps),
});

export const emptyDay = (date: string): StepData => toStepData(date, 0);

/**
 * The calendar day in the device's own time zone, as YYYY-MM-DD.
 *
 * `toISOString()` gives the day in UTC. East of Greenwich that is still
 * yesterday for the first hours after midnight, so steps taken then would be
 * filed under the wrong day.
 */
export const localDateKey = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** The day `daysBack` days before `from`, as a local date key. */
export const localDateKeyDaysAgo = (daysBack: number, from: Date = new Date()): string => {
  const date = new Date(from);
  date.setDate(date.getDate() - daysBack);
  return localDateKey(date);
};

/**
 * Turning the pedometer's live count into a total for the day.
 *
 * The live count starts at zero every time the app subscribes: it means
 * "steps since you started listening", not "steps today". So the day's total
 * is what the day already had when listening began, plus the live count.
 *
 *   day total = base + (live - liveAtDayStart)
 */
export interface LiveCount {
  /** The day this count belongs to, as a local date key. */
  day: string;
  /** Steps the day already had when listening began. */
  base: number;
  /** The live count at the moment this day began (0 unless midnight passed while listening). */
  liveAtDayStart: number;
}

export const startLiveCount = (day: string, stepsAlreadyToday: number): LiveCount => ({
  day,
  base: stepsAlreadyToday,
  liveAtDayStart: 0,
});

/**
 * Apply one reading from the pedometer. Returns the day's total and the count
 * to use for the next reading. If midnight has passed since the last reading,
 * the new day starts from zero at this reading.
 */
export const applyLiveReading = (
  count: LiveCount,
  liveSteps: number,
  day: string,
): { count: LiveCount; total: number } => {
  if (day !== count.day) {
    return { count: { day, base: 0, liveAtDayStart: liveSteps }, total: 0 };
  }
  return { count, total: count.base + (liveSteps - count.liveAtDayStart) };
};

/** Mean steps per day, rounded; 0 for an empty list. */
export const averageSteps = (days: Pick<StepData, 'steps'>[]): number => {
  if (days.length === 0) return 0;
  return Math.round(days.reduce((sum, day) => sum + day.steps, 0) / days.length);
};
