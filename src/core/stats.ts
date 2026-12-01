import { CubeEvent } from './scramble';

export type Penalty = null | '+2' | 'DNF';

export interface SolveRecord {
  id: string;
  event: CubeEvent;
  timeMs: number;
  penalty: Penalty;
  scramble: string;
  createdAt: number;
  splitsMs?: number[];
}

export interface Ao5TargetInfo {
  bpa: string;
  wpa: string;
  targetForPb: string | null;
  bestAo5: string;
}

export interface GoalProgressInfo {
  goalMs: number;
  metCount: number;
  validCount: number;
  pct: number;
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

export function parseManualTimeInput(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return null;

  // Format mm:ss.cc or mm:ss
  if (cleaned.includes(':')) {
    const parts = cleaned.split(':');
    if (parts.length !== 2) return null;
    const mins = Number(parts[0]);
    const secs = Number(parts[1]);
    if (
      !Number.isFinite(mins) ||
      !Number.isFinite(secs) ||
      mins < 0 ||
      secs < 0 ||
      secs >= 60
    ) {
      return null;
    }
    const ms = Math.round((mins * 60 + secs) * 1000);
    return ms > 0 ? ms : null;
  }

  // Format with decimal point (e.g., "12.34" or "9.5")
  if (cleaned.includes('.')) {
    const secs = Number(cleaned);
    if (!Number.isFinite(secs) || secs <= 0) return null;
    return Math.round(secs * 1000);
  }

  // Pure digits csTimer style: "1234" -> 12.34s, "10542" -> 1:05.42
  if (/^\d+$/.test(cleaned)) {
    const num = Number(cleaned);
    if (num <= 0) return null;
    if (cleaned.length <= 2) {
      // e.g. "9" -> 9.00s, "14" -> 14.00s? Or centiseconds? Let's treat 1-2 digits as seconds, 3+ as centiseconds (csTimer-friendly)
      return num * 1000;
    }
    const cs = num % 100;
    const rest = Math.floor(num / 100);
    const secs = rest % 100;
    const mins = Math.floor(rest / 100);
    return (mins * 60 + secs) * 1000 + cs * 10;
  }

  return null;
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

/**
 * Computes Best Possible Ao5 (BPA), Worst Possible Ao5 (WPA),
 * and the exact next-solve time needed to beat the session's Best Ao5.
 */
export function calculateAo5Target(solves: SolveRecord[]): Ao5TargetInfo | null {
  if (solves.length < 4) return null;

  const recent4 = solves.slice(0, 4).map(getEffectiveTimeMs).sort((a, b) => a - b);
  const dnfCount = recent4.filter((t) => !Number.isFinite(t)).length;

  // BPA: assume next solve is 0ms (becomes the dropped best) -> average of recent4[0..2]
  const bpaVal: number | 'DNF' =
    dnfCount >= 2 ? 'DNF' : Math.round((recent4[0] + recent4[1] + recent4[2]) / 3);

  // WPA: assume next solve is Infinity (becomes the dropped worst) -> average of recent4[1..3]
  const wpaVal: number | 'DNF' =
    dnfCount >= 1 ? 'DNF' : Math.round((recent4[1] + recent4[2] + recent4[3]) / 3);

  // Best historical Ao5 in session
  let bestAo5Ms = Infinity;
  for (let i = 0; i <= solves.length - 5; i++) {
    const ao = calculateAoN(solves.slice(i), 5);
    if (typeof ao === 'number' && ao < bestAo5Ms) {
      bestAo5Ms = ao;
    }
  }

  let targetForPb: string | null = null;
  if (Number.isFinite(bestAo5Ms) && dnfCount <= 1) {
    // We want a new Ao5 strictly better than bestAo5Ms (at least 10ms faster = 0.01s)
    // If next solve x falls between recent4[0] and recent4[3], average is (recent4[1] + recent4[2] + x)/3
    // Solve (recent4[1] + recent4[2] + x) / 3 <= bestAo5Ms - 10
    if (typeof bpaVal === 'number' && bpaVal < bestAo5Ms) {
      if (typeof wpaVal === 'number' && wpaVal < bestAo5Ms) {
        targetForPb = 'Garantido';
      } else {
        const neededMs = 3 * (bestAo5Ms - 10) - recent4[1] - recent4[2];
        if (neededMs > 0) {
          targetForPb = `≤ ${formatTimeMs(neededMs)}`;
        }
      }
    }
  }

  return {
    bpa: formatAoValue(bpaVal),
    wpa: formatAoValue(wpaVal),
    targetForPb,
    bestAo5: Number.isFinite(bestAo5Ms) ? formatTimeMs(bestAo5Ms) : '-',
  };
}

export function calculateGoalProgress(
  solves: SolveRecord[],
  goalTimeMs: number | null
): GoalProgressInfo | null {
  if (!goalTimeMs || goalTimeMs <= 0) return null;
  const valid = solves
    .map(getEffectiveTimeMs)
    .filter((ms) => Number.isFinite(ms));
  const metCount = valid.filter((ms) => ms <= goalTimeMs).length;
  const pct = valid.length > 0 ? Math.round((metCount / valid.length) * 100) : 0;
  return {
    goalMs: goalTimeMs,
    metCount,
    validCount: valid.length,
    pct,
  };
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
