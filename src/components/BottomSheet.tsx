import React, { useMemo, useState } from 'react';
import {
  calculateAoN,
  formatTimeMs,
  getEffectiveTimeMs,
  Penalty,
  SessionStats,
  SolveRecord,
} from '../core/stats';

interface BottomSheetProps {
  solves: SolveRecord[];
  stats: SessionStats;
  expanded: boolean;
  accentColor: string;
  onToggleExpand: () => void;
  onTogglePenalty: (solveId: string, penalty: Exclude<Penalty, null>) => void;
  onDeleteSolve: (solveId: string) => void;
  onLoadScramble?: (scramble: string) => void;
}

function formatRollingAo5(solves: SolveRecord[], startIndex: number): string {
  const val = calculateAoN(solves.slice(startIndex), 5);
  if (val === null) return '-';
  if (val === 'DNF') return 'DNF';
  return formatTimeMs(val);
}

export function BottomSheet({
  solves,
  stats,
  expanded,
  accentColor,
  onToggleExpand,
  onTogglePenalty,
  onDeleteSolve,
  onLoadScramble,
}: BottomSheetProps) {
  const [selectedSolveId, setSelectedSolveId] = useState<string | null>(null);
  const latestSolve = solves[0] ?? null;
  const inspectedSolve =
    solves.find((s) => s.id === selectedSolveId) ?? null;

  const sparkline = useMemo(() => {
    const chronological = [...solves]
      .slice(0, 20)
      .reverse()
      .map((s) => ({
        id: s.id,
        ms: getEffectiveTimeMs(s),
      }))
      .filter((d) => Number.isFinite(d.ms));

    if (chronological.length < 2) return null;

    const minMs = Math.min(...chronological.map((d) => d.ms));
    const maxMs = Math.max(...chronological.map((d) => d.ms));
    const span = Math.max(100, maxMs - minMs);

    const w = 140;
    const h = 22;
    const padX = 4;
    const padY = 3;

    const points = chronological.map((d, idx) => {
      const x =
        padX + (idx / (chronological.length - 1)) * (w - 2 * padX);
      const norm = (d.ms - minMs) / span;
      const y = padY + norm * (h - 2 * padY);
      return { x, y, isPb: d.id === stats.bestId };
    });

    const polyline = points
      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
    const pbPoint = points.find((p) => p.isPb) || points[0];

    return { polyline, pbPoint, w, h };
  }, [solves, stats.bestId]);

  return (
    <section
      data-testid="bottom-sheet"
      className="relative z-20 px-4 pb-3 pt-1 space-y-2"
    >
      {/* Selected Solve Inspector Popover */}
      {inspectedSolve && (
        <div className="tagda-bento-card p-2.5 rounded-2xl space-y-1.5 text-xs animate-popover-spring">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono">
              <span className="text-white/45">
                #{solves.length - solves.indexOf(inspectedSolve)}
              </span>
              <span className="font-bold text-sm text-white">
                {formatTimeMs(
                  inspectedSolve.timeMs,
                  inspectedSolve.penalty
                )}
              </span>
            </div>
            <div className="flex items-center gap-1 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => onTogglePenalty(inspectedSolve.id, '+2')}
                className={`px-2 py-0.5 rounded-md ${
                  inspectedSolve.penalty === '+2'
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'bg-white/[0.06] text-white/60'
                }`}
              >
                +2
              </button>
              <button
                type="button"
                onClick={() => onTogglePenalty(inspectedSolve.id, 'DNF')}
                className={`px-2 py-0.5 rounded-md ${
                  inspectedSolve.penalty === 'DNF'
                    ? 'bg-red-400/20 text-red-200'
                    : 'bg-white/[0.06] text-white/60'
                }`}
              >
                DNF
              </button>
              {onLoadScramble && (
                <button
                  type="button"
                  onClick={() => onLoadScramble(inspectedSolve.scramble)}
                  className="px-2 py-0.5 rounded-md bg-white/[0.06] text-white/80 hover:text-white font-sans"
                >
                  Repetir
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onDeleteSolve(inspectedSolve.id);
                  setSelectedSolveId(null);
                }}
                className="px-2 py-0.5 rounded-md bg-white/[0.06] text-red-300"
              >
                Apagar
              </button>
              <button
                type="button"
                onClick={() => setSelectedSolveId(null)}
                className="px-1.5 text-white/45 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>
          <p className="font-mono text-[11px] text-white/55 leading-snug">
            {inspectedSolve.scramble}
          </p>
        </div>
      )}

      {/* Tagda Timer Dual Bento Dock: [ TIMES ] on Left, [ STATS ] on Right */}
      <div className="grid grid-cols-12 gap-2.5">
        {/* LEFT CARD: TIMES (Solves Table & Quick Penalty Footer) */}
        <div className="col-span-6 tagda-bento-card rounded-2xl p-3 flex flex-col justify-between">
          <div>
            {/* Header with Tagda drag-handle dots */}
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-white/55">
                TEMPOS
              </span>
              <button
                type="button"
                onClick={onToggleExpand}
                className="text-[10px] font-mono text-white/40 hover:text-white/80 transition"
              >
                {stats.count} solves {expanded ? '▾' : '▴'}
              </button>
            </div>

            <div className="grid grid-cols-2 text-[9px] font-mono uppercase tracking-wider text-white/35 pb-1 border-b border-white/[0.06]">
              <span>TEMPO</span>
              <span className="text-right">AO5</span>
            </div>

            {/* Clean Borderless Solve Rows */}
            <div
              className={`no-scrollbar overflow-y-auto mt-1 space-y-0.5 font-mono text-xs tabular-nums ${
                expanded ? 'max-h-44' : 'max-h-[104px]'
              }`}
            >
              {solves.length === 0 ? (
                <div className="py-5 text-center font-sans text-[11px] text-white/30">
                  Sem tempos ainda
                </div>
              ) : (
                solves.map((s, idx) => {
                  const isPb = s.id === stats.bestId;
                  const rollingAo5 = formatRollingAo5(solves, idx);
                  const isSelected = s.id === selectedSolveId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setSelectedSolveId(isSelected ? null : s.id)
                      }
                      className={`w-full grid grid-cols-2 items-center px-1.5 py-1 rounded-lg text-left transition ${
                        isSelected
                          ? 'bg-white/[0.12] text-white'
                          : 'hover:bg-white/[0.05] text-white/85'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="text-[10px] text-white/30">
                          {solves.length - idx}.
                        </span>
                        <span
                          style={isPb ? { color: accentColor } : undefined}
                          className="font-semibold"
                        >
                          {formatTimeMs(s.timeMs, s.penalty)}
                        </span>
                      </span>
                      <span className="text-right text-[11px] text-white/45">
                        {rollingAo5}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Minimalist Footer Actions (+2, DNF, Apagar) */}
          <div className="mt-2 pt-1.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono">
            <button
              type="button"
              disabled={!latestSolve}
              onClick={() =>
                latestSolve && onTogglePenalty(latestSolve.id, '+2')
              }
              className={`px-1.5 py-0.5 rounded transition ${
                latestSolve?.penalty === '+2'
                  ? 'text-amber-300 font-bold'
                  : 'text-white/45 hover:text-white disabled:opacity-25'
              }`}
            >
              +2
            </button>
            <button
              type="button"
              disabled={!latestSolve}
              onClick={() =>
                latestSolve && onTogglePenalty(latestSolve.id, 'DNF')
              }
              className={`px-1.5 py-0.5 rounded transition ${
                latestSolve?.penalty === 'DNF'
                  ? 'text-red-300 font-bold'
                  : 'text-white/45 hover:text-white disabled:opacity-25'
              }`}
            >
              DNF
            </button>
            <button
              type="button"
              disabled={!latestSolve}
              onClick={() => latestSolve && onDeleteSolve(latestSolve.id)}
              className="px-1.5 py-0.5 rounded text-white/45 hover:text-red-300 disabled:opacity-25 transition"
            >
              Apagar
            </button>
          </div>
        </div>

        {/* RIGHT CARD: STATS (Tagda 2×3 Soft Tiles + Sparkline) */}
        <div className="col-span-6 tagda-bento-card rounded-2xl p-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-white/55">
                STATS
              </span>
              <span className="text-[10px] font-mono text-white/35">
                {stats.stdDev}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div className="tagda-stat-tile rounded-xl px-2.5 py-1.5">
                <div className="text-[9px] font-mono uppercase text-white/40">
                  Ao5
                </div>
                <div className="text-xs font-mono font-bold tabular-nums text-white/90">
                  {stats.ao5}
                </div>
              </div>
              <div className="tagda-stat-tile rounded-xl px-2.5 py-1.5">
                <div className="text-[9px] font-mono uppercase text-white/40">
                  Ao12
                </div>
                <div className="text-xs font-mono font-bold tabular-nums text-white/90">
                  {stats.ao12}
                </div>
              </div>
              <div className="tagda-stat-tile rounded-xl px-2.5 py-1.5">
                <div className="text-[9px] font-mono uppercase text-white/40">
                  Mo3
                </div>
                <div className="text-xs font-mono font-bold tabular-nums text-white/90">
                  {stats.mo3}
                </div>
              </div>
              <div className="tagda-stat-tile rounded-xl px-2.5 py-1.5">
                <div className="text-[9px] font-mono uppercase text-white/40">
                  Melhor
                </div>
                <div
                  style={{ color: accentColor }}
                  className="text-xs font-mono font-bold tabular-nums"
                >
                  {stats.best}
                </div>
              </div>
              <div className="tagda-stat-tile rounded-xl px-2.5 py-1.5">
                <div className="text-[9px] font-mono uppercase text-white/40">
                  Atual
                </div>
                <div className="text-xs font-mono font-bold tabular-nums text-white/90">
                  {stats.current}
                </div>
              </div>
              <div className="tagda-stat-tile rounded-xl px-2.5 py-1.5">
                <div className="text-[9px] font-mono uppercase text-white/40">
                  Média
                </div>
                <div className="text-xs font-mono font-bold tabular-nums text-white/90">
                  {stats.mean}
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Bottom Sparkline inside STATS Card */}
          <div
            data-testid="solve-trend-chart"
            className="mt-2 pt-1.5 border-t border-white/[0.06] flex items-center justify-center min-h-[24px]"
          >
            {sparkline ? (
              <svg
                width="100%"
                height={sparkline.h}
                viewBox={`0 0 ${sparkline.w} ${sparkline.h}`}
                className="overflow-visible"
              >
                <polyline
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.85"
                  points={sparkline.polyline}
                />
                <circle
                  cx={sparkline.pbPoint.x}
                  cy={sparkline.pbPoint.y}
                  r="2.4"
                  fill="#fde68a"
                />
              </svg>
            ) : (
              <span className="text-[9px] font-mono text-white/25">
                evolução da sessão
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
