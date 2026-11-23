import React, { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Trash2, X } from 'lucide-react';
import { CubeEvent } from '../core/scramble';
import {
  calculateAoN,
  formatTimeMs,
  Penalty,
  SessionStats,
  SolveRecord,
} from '../core/stats';
import { ScramblePreview } from './ScramblePreview';

interface BottomSheetProps {
  event: CubeEvent;
  scramble: string;
  solves: SolveRecord[];
  stats: SessionStats;
  expanded: boolean;
  accentColor: string;
  onToggleExpand: () => void;
  onTogglePenalty: (solveId: string, penalty: Exclude<Penalty, null>) => void;
  onDeleteSolve: (solveId: string) => void;
  onLoadScramble?: (scramble: string) => void;
  onPointerDown?: () => void;
  onPointerUp?: () => void;
  onPointerCancel?: () => void;
}

function formatRollingAo5(solves: SolveRecord[], startIndex: number): string {
  const val = calculateAoN(solves.slice(startIndex), 5);
  if (val === null) return '-';
  if (val === 'DNF') return 'DNF';
  return formatTimeMs(val);
}

export function BottomSheet({
  event,
  scramble,
  solves,
  stats,
  expanded,
  accentColor,
  onToggleExpand,
  onTogglePenalty,
  onDeleteSolve,
  onLoadScramble,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
}: BottomSheetProps) {
  const [selectedSolveId, setSelectedSolveId] = useState<string | null>(null);
  const latestSolve = solves[0] ?? null;
  const inspectedSolve =
    solves.find((s) => s.id === selectedSolveId) ?? null;

  return (
    <section
      data-testid="bottom-sheet"
      className="relative z-20 px-5 pb-3 pt-1"
    >
      {/* Selected Solve Inspector Strip */}
      {inspectedSolve && (
        <div className="mb-2 p-2.5 rounded-[8px] bg-[#141417] border border-white/[0.08] space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="text-[#686870]">
                #{solves.length - solves.indexOf(inspectedSolve)}
              </span>
              <span className="font-medium text-sm text-[#ededed]">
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
                className={`h-6 px-2 rounded-[4px] transition-colors duration-150 ${
                  inspectedSolve.penalty === '+2'
                    ? 'bg-white/[0.12] text-[#ededed]'
                    : 'bg-white/[0.04] text-[#9e9ea6]'
                }`}
              >
                +2
              </button>
              <button
                type="button"
                onClick={() => onTogglePenalty(inspectedSolve.id, 'DNF')}
                className={`h-6 px-2 rounded-[4px] transition-colors duration-150 ${
                  inspectedSolve.penalty === 'DNF'
                    ? 'bg-[#e5484d]/20 text-[#e5484d]'
                    : 'bg-white/[0.04] text-[#9e9ea6]'
                }`}
              >
                DNF
              </button>
              {onLoadScramble && (
                <button
                  type="button"
                  onClick={() => onLoadScramble(inspectedSolve.scramble)}
                  className="h-6 px-2 rounded-[4px] bg-white/[0.04] text-[#9e9ea6] hover:text-[#ededed] font-sans inline-flex items-center gap-1 transition-colors duration-150"
                >
                  <RotateCcw size={11} strokeWidth={1.5} />
                  <span>Repetir</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onDeleteSolve(inspectedSolve.id);
                  setSelectedSolveId(null);
                }}
                className="h-6 px-2 rounded-[4px] bg-white/[0.04] text-[#e5484d] font-sans transition-colors duration-150"
              >
                Apagar
              </button>
              <button
                type="button"
                onClick={() => setSelectedSolveId(null)}
                className="h-6 w-6 rounded-[4px] inline-flex items-center justify-center text-[#686870] hover:text-[#ededed]"
              >
                <X size={13} strokeWidth={1.5} />
              </button>
            </div>
          </div>
          <p className="font-mono text-[11px] text-[#9e9ea6] leading-relaxed">
            {inspectedSolve.scramble}
          </p>
        </div>
      )}

      {/* Minimalist Hairline Telemetry Strip + Floating 76px 3D Cube (Zero bulky card boxes) */}
      <div className="flex items-center justify-between gap-4 py-2.5 hairline-t hairline-b">
        <div
          data-testid="solve-trend-chart"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          className="flex-1 grid grid-cols-5 gap-2 cursor-pointer select-none touch-none py-1"
        >
          <div>
            <div className="text-[11px] text-[#686870]">Atual</div>
            <div className="mt-0.5 text-[15px] font-display font-medium tabular-nums text-[#ededed]">
              {stats.current}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#686870]">Melhor</div>
            <div
              style={{ color: accentColor }}
              className="mt-0.5 text-[15px] font-display font-medium tabular-nums"
            >
              {stats.best}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#686870]">Ao5</div>
            <div className="mt-0.5 text-[15px] font-display font-medium tabular-nums text-[#ededed]">
              {stats.ao5}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#686870]">Ao12</div>
            <div className="mt-0.5 text-[15px] font-display font-medium tabular-nums text-[#ededed]">
              {stats.ao12}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#686870]">Mo3</div>
            <div className="mt-0.5 text-[15px] font-display font-medium tabular-nums text-[#9e9ea6]">
              {stats.mo3}
            </div>
          </div>
        </div>

        <ScramblePreview
          event={event}
          scramble={scramble}
          accentColor={accentColor}
        />
      </div>

      {/* Ultra-slim Footer Bar & Collapsible History Ledger (No bulky card container) */}
      <div className="pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!latestSolve}
              onClick={() =>
                latestSolve && onTogglePenalty(latestSolve.id, '+2')
              }
              className={`h-6 px-2 rounded-[4px] text-[11px] font-mono transition-colors duration-150 ${
                latestSolve?.penalty === '+2'
                  ? 'bg-[#fbbf24]/15 text-[#fbbf24]'
                  : 'text-[#686870] hover:text-[#ededed] hover:bg-white/[0.05] disabled:opacity-25'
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
              className={`h-6 px-2 rounded-[4px] text-[11px] font-mono transition-colors duration-150 ${
                latestSolve?.penalty === 'DNF'
                  ? 'bg-[#e5484d]/15 text-[#e5484d]'
                  : 'text-[#686870] hover:text-[#ededed] hover:bg-white/[0.05] disabled:opacity-25'
              }`}
            >
              DNF
            </button>
            <button
              type="button"
              disabled={!latestSolve}
              onClick={() => latestSolve && onDeleteSolve(latestSolve.id)}
              className="h-6 px-2 rounded-[4px] inline-flex items-center gap-1 text-[11px] text-[#686870] hover:text-[#e5484d] hover:bg-white/[0.05] disabled:opacity-25 transition-colors duration-150"
            >
              <Trash2 size={11} strokeWidth={1.5} />
              <span>Apagar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleExpand}
            className="h-6 px-2 rounded-[4px] inline-flex items-center gap-1 text-[11px] font-mono text-[#9e9ea6] hover:text-[#ededed] hover:bg-white/[0.05] transition-colors duration-150"
          >
            <span>
              {stats.count} {stats.count === 1 ? 'tempo' : 'tempos'}
            </span>
            {expanded ? (
              <ChevronDown size={13} strokeWidth={1.5} />
            ) : (
              <ChevronUp size={13} strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Compact History List (2 rows collapsed, 5 rows expanded) */}
        {solves.length > 0 && (
          <div
            className={`mt-1.5 no-scrollbar overflow-y-auto divide-y divide-white/[0.04] font-mono text-[11px] tabular-nums ${
              expanded ? 'max-h-36' : 'max-h-14'
            }`}
          >
            {solves.map((s, idx) => {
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
                  className={`w-full grid grid-cols-12 items-center h-7 px-1.5 rounded-[4px] transition-colors duration-150 ${
                    isSelected
                      ? 'bg-white/[0.07] text-[#ededed]'
                      : 'hover:bg-white/[0.04] text-[#ededed]'
                  }`}
                >
                  <span className="col-span-2 text-left text-[#686870]">
                    #{solves.length - idx}
                  </span>
                  <span
                    style={isPb ? { color: accentColor } : undefined}
                    className="col-span-5 text-right font-medium"
                  >
                    {formatTimeMs(s.timeMs, s.penalty)}
                  </span>
                  <span className="col-span-5 text-right text-[#686870]">
                    ao5 {rollingAo5}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
