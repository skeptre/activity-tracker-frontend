import {
  applyLiveReading,
  averageSteps,
  caloriesFromSteps,
  distanceKmFromSteps,
  emptyDay,
  localDateKey,
  localDateKeyDaysAgo,
  minutesFromSteps,
  startLiveCount,
  toStepData,
} from '../stepMath';

describe('step conversions', () => {
  it('converts 10,000 steps', () => {
    expect(caloriesFromSteps(10000)).toBe(400);
    expect(distanceKmFromSteps(10000)).toBe(7.6);
    expect(minutesFromSteps(10000)).toBe(100);
  });

  it('gives zeros for zero steps', () => {
    expect(emptyDay('2026-06-15')).toEqual({
      date: '2026-06-15',
      steps: 0,
      calories: 0,
      distance: 0,
      duration: 0,
    });
  });

  it('rounds distance to one decimal place', () => {
    // 1,234 steps x 0.762 m = 940.3 m
    expect(distanceKmFromSteps(1234)).toBe(0.9);
  });

  it('builds a full day record from a step count', () => {
    expect(toStepData('2026-06-15', 6877)).toEqual({
      date: '2026-06-15',
      steps: 6877,
      calories: 275,
      distance: 5.2,
      duration: 69,
    });
  });
});

describe('localDateKey', () => {
  // jest.global-setup.js asks for a time zone ahead of UTC. If the machine
  // ignores that request, this one case cannot be shown and is skipped.
  const aheadOfUtc = new Date(2026, 5, 15, 0, 30).getTimezoneOffset() < 0;
  const itAheadOfUtc = aheadOfUtc ? it : it.skip;

  itAheadOfUtc('uses the local day just after midnight, when UTC is still on yesterday', () => {
    const halfPastMidnight = new Date(2026, 5, 15, 0, 30);

    expect(halfPastMidnight.toISOString().slice(0, 10)).toBe('2026-06-14'); // the old bug
    expect(localDateKey(halfPastMidnight)).toBe('2026-06-15');
  });

  it('pads single-digit months and days', () => {
    expect(localDateKey(new Date(2026, 0, 5, 12, 0))).toBe('2026-01-05');
  });

  it('counts back across a month boundary', () => {
    const firstOfMarch = new Date(2026, 2, 1, 9, 0);

    expect(localDateKeyDaysAgo(0, firstOfMarch)).toBe('2026-03-01');
    expect(localDateKeyDaysAgo(1, firstOfMarch)).toBe('2026-02-28');
  });
});

describe('live step count', () => {
  it('adds the live count to what the day already had', () => {
    const count = startLiveCount('2026-06-15', 5000);

    expect(applyLiveReading(count, 10, '2026-06-15').total).toBe(5010);
    expect(applyLiveReading(count, 250, '2026-06-15').total).toBe(5250);
  });

  it('starts from zero when the day had no steps yet', () => {
    const count = startLiveCount('2026-06-15', 0);

    expect(applyLiveReading(count, 42, '2026-06-15').total).toBe(42);
  });

  it('starts the new day from zero when midnight passes while listening', () => {
    const before = startLiveCount('2026-06-15', 9000);

    const firstAfterMidnight = applyLiveReading(before, 300, '2026-06-16');
    expect(firstAfterMidnight.total).toBe(0);
    expect(firstAfterMidnight.count.day).toBe('2026-06-16');

    const later = applyLiveReading(firstAfterMidnight.count, 380, '2026-06-16');
    expect(later.total).toBe(80);
  });
});

describe('averageSteps', () => {
  it('is 0 for no days', () => {
    expect(averageSteps([])).toBe(0);
  });

  it('rounds the mean', () => {
    expect(averageSteps([{ steps: 100 }, { steps: 201 }])).toBe(151);
  });
});
