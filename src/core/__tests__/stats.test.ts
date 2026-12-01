import { describe, it, expect } from 'vitest';
import {
  formatTimeMs,
  getEffectiveTimeMs,
  calculateAoN,
  calculateSessionStats,
  calculateAo5Target,
  calculateGoalProgress,
  parseManualTimeInput,
  SolveRecord,
} from '../stats';

function makeSolve(
  id: string,
  timeMs: number,
  penalty: SolveRecord['penalty'] = null
): SolveRecord {
  return {
    id,
    event: '3x3',
    timeMs,
    penalty,
    scramble: 'R U R\'',
    createdAt: Date.now(),
  };
}

describe('WCA statistics and time formatting', () => {
  it('formats milliseconds into ss.cc and mm:ss.cc with penalties', () => {
    expect(formatTimeMs(11420)).toBe('11.42');
    expect(formatTimeMs(11420, '+2')).toBe('13.42+');
    expect(formatTimeMs(11420, 'DNF')).toBe('DNF');
    expect(formatTimeMs(65430)).toBe('1:05.43');
  });

  it('computes effective time with +2 (+2000ms) and DNF (Infinity)', () => {
    expect(getEffectiveTimeMs(makeSolve('1', 10000, null))).toBe(10000);
    expect(getEffectiveTimeMs(makeSolve('2', 10000, '+2'))).toBe(12000);
    expect(getEffectiveTimeMs(makeSolve('3', 10000, 'DNF'))).toBe(Infinity);
  });

  it('calculates Ao5 dropping best 1 and worst 1', () => {
    const solves = [
      makeSolve('5', 10000),
      makeSolve('4', 11000),
      makeSolve('3', 12000),
      makeSolve('2', 9000), // best -> dropped
      makeSolve('1', 15000), // worst -> dropped
    ];
    expect(calculateAoN(solves, 5)).toBe(11000);
  });

  it('calculates Ao5 with 1 DNF as numeric and 2+ DNFs as DNF', () => {
    const oneDnf = [
      makeSolve('5', 10000),
      makeSolve('4', 11000),
      makeSolve('3', 12000),
      makeSolve('2', 9000), // best -> dropped
      makeSolve('1', 11000, 'DNF'), // worst -> dropped
    ];
    expect(calculateAoN(oneDnf, 5)).toBe(11000);

    const twoDnfs = [
      makeSolve('5', 10000, 'DNF'),
      makeSolve('4', 11000),
      makeSolve('3', 12000),
      makeSolve('2', 9000),
      makeSolve('1', 11000, 'DNF'),
    ];
    expect(calculateAoN(twoDnfs, 5)).toBe('DNF');
  });

  it('calculates Ao12 with 2 DNFs as DNF and accounts for +2 before sorting and PB detection', () => {
    const solves12 = Array.from({ length: 12 }, (_, i) =>
      makeSolve(String(i), 10000 + i * 100, i < 2 ? 'DNF' : null)
    );
    expect(calculateAoN(solves12, 12)).toBe('DNF');

    const withPlus2 = [
      makeSolve('3', 9500, '+2'), // effective 11500
      makeSolve('2', 10500, null), // effective 10500 (true PB)
    ];
    const stats = calculateSessionStats(withPlus2);
    expect(stats.best).toBe('10.50');
    expect(stats.bestId).toBe('2');
    expect(stats.current).toBe('11.50+');
  });

  it('calculates Mo3 (Mean of 3) and consistency standard deviation (stdDev)', () => {
    const solves = [
      makeSolve('3', 10000),
      makeSolve('2', 11000),
      makeSolve('1', 12000),
    ];
    const stats = calculateSessionStats(solves);
    expect(stats.mo3).toBe('11.00');
    expect(stats.stdDev).toBe('±0.82');
  });

  it('parses manual time inputs in decimal, mm:ss.cc, and csTimer shorthand formats', () => {
    expect(parseManualTimeInput('12.34')).toBe(12340);
    expect(parseManualTimeInput('12,5')).toBe(12500);
    expect(parseManualTimeInput('1234')).toBe(12340);
    expect(parseManualTimeInput('1:05.42')).toBe(65420);
    expect(parseManualTimeInput('10542')).toBe(65420);
    expect(parseManualTimeInput('15')).toBe(15000);
    expect(parseManualTimeInput('abc')).toBeNull();
    expect(parseManualTimeInput('')).toBeNull();
  });

  it('calculates BPA, WPA, target time to beat Best Ao5, and session goal progress', () => {
    const solves = [
      makeSolve('5', 10000),
      makeSolve('4', 11000),
      makeSolve('3', 12000),
      makeSolve('2', 9000),
      makeSolve('1', 15000), // Ao5 = (10 + 11 + 12)/3 = 11.00
    ];
    // Recent 4 are: 9.00, 10.00, 11.00, 12.00
    // BPA = (9 + 10 + 11)/3 = 10.00
    // WPA = (10 + 11 + 12)/3 = 11.00
    // Target to beat 11.00 (<= 10.99): 3 * 10.99 - 10 - 11 = 11.97
    const target = calculateAo5Target(solves);
    expect(target).not.toBeNull();
    expect(target?.bpa).toBe('10.00');
    expect(target?.wpa).toBe('11.00');
    expect(target?.bestAo5).toBe('11.00');
    expect(target?.targetForPb).toBe('≤ 11.97');

    const goal = calculateGoalProgress(solves, 11000);
    expect(goal).toEqual({
      goalMs: 11000,
      metCount: 3, // 9s, 10s, 11s
      validCount: 5,
      pct: 60,
    });
  });
});
