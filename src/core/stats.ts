import { CubeEvent } from './scramble';

export type Penalty = null | '+2' | 'DNF';

export interface SolveRecord {
  id: string;
  event: CubeEvent;
  timeMs: number;
  penalty: Penalty;
  scramble: string;
  createdAt: number;
}

export interface SessionStats {
  current: string;
  best: string;
  ao5: string;
  ao12: string;
  mo3: string;
  mean: string;
  stdDev: string;
  count: number;
  bestId: string | null;
}

export function getEffectiveTimeMs(solve: SolveRecord): number {
  if (solve.penalty === 'DNF') return Infinity;
  return solve.penalty === '+2' ? solve.timeMs + 2000 : solve.timeMs;
}

export function formatTimeMs(ms: number, penalty: Penalty = null): string {
  if (penalty === 'DNF' || !Number.isFinite(ms)) return 'DNF';
  const effectiveMs = Math.max(0, penalty === '+2' ? ms + 2000 : ms);
  const totalCs = Math.round(effectiveMs / 10);
  const minutes = Math.floor(totalCs / 6000);
  const remCs = totalCs % 6000;
  const seconds = (remCs / 100).toFixed(2);

  const formattedSeconds = minutes > 0 ? seconds.padStart(5, '0') : seconds;
  const base = minutes > 0 ? `${minutes}:${formattedSeconds}` : formattedSeconds;
  return penalty === '+2' ? `${base}+` : base;
}

export function calculateMo3(solves: SolveRecord[]): number | 'DNF' | null {
  if (solves.length < 3) return null;
  const window = solves.slice(0, 3);
  if (window.some((s) => s.penalty === 'DNF')) return 'DNF';
  const sum = window.reduce((acc, s) => acc + getEffectiveTimeMs(s), 0);
  return Math.round(sum / 3);
}

export function calculateAoN(
  solves: SolveRecord[],
  n: number
): number | 'DNF' | null {
  if (solves.length < n || n < 3) return null;
  const window = solves.slice(0, n);
  const dnfCount = window.filter((s) => s.penalty === 'DNF').length;
  const trimCount = Math.max(1, Math.floor(n * 0.05));

  if (dnfCount > trimCount) return 'DNF';

  const effective = window.map(getEffectiveTimeMs).sort((a, b) => a - b);
  const trimmed = effective.slice(trimCount, n - trimCount);
  const sum = trimmed.reduce((acc, val) => acc + val, 0);
  return Math.round(sum / trimmed.length);
}

function formatAoValue(val: number | 'DNF' | null): string {
  if (val === null) return '-';
  if (val === 'DNF') return 'DNF';
  return formatTimeMs(val);
}

export function calculateSessionStats(solves: SolveRecord[]): SessionStats {
  if (solves.length === 0) {
    return {
      current: '-',
      best: '-',
      ao5: '-',
      ao12: '-',
      mo3: '-',
      mean: '-',
      stdDev: '-',
      count: 0,
      bestId: null,
    };
  }

  const current = formatTimeMs(solves[0].timeMs, solves[0].penalty);

  let bestMs = Infinity;
  let bestId: string | null = null;
  const validTimes: number[] = [];

  for (const s of solves) {
    const eff = getEffectiveTimeMs(s);
    if (Number.isFinite(eff)) {
      validTimes.push(eff);
      if (eff < bestMs) {
        bestMs = eff;
        bestId = s.id;
      }
    }
  }

  const best = Number.isFinite(bestMs) ? formatTimeMs(bestMs) : '-';
  const validMeanMs =
    validTimes.length > 0
      ? validTimes.reduce((a, b) => a + b, 0) / validTimes.length
      : null;
  const mean =
    validMeanMs !== null ? formatTimeMs(Math.round(validMeanMs)) : '-';

  let stdDev = '-';
  if (validTimes.length >= 2 && validMeanMs !== null) {
    const variance =
      validTimes.reduce((acc, t) => acc + Math.pow(t - validMeanMs, 2), 0) /
      validTimes.length;
    const sdSec = Math.sqrt(variance) / 1000;
    stdDev = `±${sdSec.toFixed(2)}`;
  }

  const ao5 = formatAoValue(calculateAoN(solves, 5));
  const ao12 = formatAoValue(calculateAoN(solves, 12));
  const mo3 = formatAoValue(calculateMo3(solves));

  return {
    current,
    best,
    ao5,
    ao12,
    mo3,
    mean,
    stdDev,
    count: solves.length,
    bestId,
  };
}
