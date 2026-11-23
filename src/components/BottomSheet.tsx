import React, { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Trash2, X } from 'lucide-react';
import {
  calculateAoN,
  formatTimeMs,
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

  return (
    <section
      data-testid="bottom-sheet"
      className="relative z-20 px-5 pb-3 pt-1"
    >
      {/* Animated Selected Solve Inspector Drawer (Smooth spring expand + pop-in keyed by solve ID) */}
      <div
        data-testid="solve-inspector-drawer"
        data-open={inspectedSolve ? 'true' : 'false'}
        className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inspectedSolve
            ? 'grid-rows-[1fr] opacity-100 mb-2'
            : 'grid-rows-[0fr] opacity-0 mb-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          {inspectedSolve && (
            <div
              key={inspectedSolve.id}
              style={{
                borderLeftColor: accentColor,
              }}
              className="animate-pop-card p-2.5 rounded-[8px] bg-[#141417] border border-white/[0.1] border-l-2 space-y-1.5 text-xs shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono tabular-nums">
                  <span className="text-[#686870]">
                    #{solves.length - solves.indexOf(inspectedSolve)}
                  </span>
                  <span
                    style={{
                      color:
                        inspectedSolve.id === stats.bestId
                          ? accentColor
                          : '#ededed',
                    }}
                    className="font-display font-medium text-sm"
                  >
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
                    className={`tap-press h-6 px-2 rounded-[4px] ${
                      inspectedSolve.penalty === '+2'
                        ? 'bg-[#fbbf24]/20 text-[#fbbf24]'
                        : 'bg-white/[0.05] text-[#9e9ea6] hover:text-[#ededed]'
                    }`}
                  >
                    +2
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePenalty(inspectedSolve.id, 'DNF')}
                    className={`tap-press h-6 px-2 rounded-[4px] ${
                      inspectedSolve.penalty === 'DNF'
                        ? 'bg-[#e5484d]/20 text-[#e5484d]'
                        : 'bg-white/[0.05] text-[#9e9ea6] hover:text-[#ededed]'
                    }`}
                  >
                    DNF
                  </button>
                  {onLoadScramble && (
                    <button
                      type="button"
                      onClick={() => onLoadScramble(inspectedSolve.scramble)}
                      className="tap-press h-6 px-2 rounded-[4px] bg-white/[0.05] text-[#9e9ea6] hover:text-[#ededed] font-sans inline-flex items-center gap-1"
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
                    className="tap-press h-6 px-2 rounded-[4px] bg-white/[0.05] text-[#e5484d] font-sans"
                  >
                    Apagar
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSolveId(null)}
                    aria-label="Fechar detalhes do tempo"
                    className="tap-press h-6 w-6 rounded-[4px] inline-flex items-center justify-center text-[#686870] hover:text-[#ededed]"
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
        </div>
      </div>

      {/* Full-width Minimalist Hairline Telemetry Strip (Outside the timer touch zone) */}
      <div
        data-testid="solve-trend-chart"
        className="grid grid-cols-5 gap-3 py-2.5 hairline-t hairline-b select-none"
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

      {/* Ultra-slim Footer Bar & Collapsible History Ledger */}
      <div className="pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!latestSolve}
              onClick={() =>
                latestSolve && onTogglePenalty(latestSolve.id, '+2')
              }
              className={`tap-press h-6 px-2 rounded-[4px] text-[11px] font-mono ${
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
              className={`tap-press h-6 px-2 rounded-[4px] text-[11px] font-mono ${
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
              className="tap-press h-6 px-2 rounded-[4px] inline-flex items-center gap-1 text-[11px] text-[#686870] hover:text-[#e5484d] hover:bg-white/[0.05] disabled:opacity-25"
            >
              <Trash2 size={11} strokeWidth={1.5} />
              <span>Apagar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleExpand}
            className="tap-press h-6 px-2 rounded-[4px] inline-flex items-center gap-1 text-[11px] font-mono text-[#9e9ea6] hover:text-[#ededed] hover:bg-white/[0.05]"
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

        {/* Compact History List with active indicator bar when a solve is clicked */}
        {solves.length > 0 && (
          <div
            className={`mt-1.5 no-scrollbar overflow-y-auto divide-y divide-white/[0.04] font-mono text-[11px] tabular-nums transition-[max-height] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
                  data-testid={`solve-row-${solves.length - idx}`}
                  data-selected={isSelected ? 'true' : 'false'}
                  onClick={() =>
                    setSelectedSolveId(isSelected ? null : s.id)
                  }
                  className={`tap-row relative w-full grid grid-cols-12 items-center h-7 px-2 rounded-[5px] transition-all duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isSelected
                      ? 'bg-white/[0.09] text-[#ededed] translate-x-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'hover:bg-white/[0.04] text-[#ededed]'
                  }`}
                >
                  {/* Animated left accent pill when solve row is clicked */}
                  <span
                    style={{ backgroundColor: accentColor }}
                    className={`absolute left-0.5 top-1.5 bottom-1.5 w-[2px] rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSelected ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0'
                    }`}
                  />
                  <span className="col-span-2 text-left text-[#686870] pl-1">
                    #{solves.length - idx}
                  </span>
                  <span
                    style={isPb ? { color: accentColor } : undefined}
                    className={`col-span-5 text-right font-medium transition-transform duration-150 ${
                      isSelected ? 'scale-[1.04]' : 'scale-100'
                    }`}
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
