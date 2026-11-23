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
      className="relative z-20 px-4 pb-3 pt-1 space-y-2"
    >
      {/* Selected Solve Inspector Card (14px outer radius, 12px padding -> 6px inner buttons) */}
      {inspectedSolve && (
        <div className="surface-card p-3 rounded-[14px] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="text-[#85858b]">
                #{solves.length - solves.indexOf(inspectedSolve)}
              </span>
              <span className="font-medium text-sm text-[#ededed]">
                {formatTimeMs(
                  inspectedSolve.timeMs,
                  inspectedSolve.penalty
                )}
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => onTogglePenalty(inspectedSolve.id, '+2')}
                className={`h-7 px-2.5 rounded-[6px] border transition-colors duration-150 ${
                  inspectedSolve.penalty === '+2'
                    ? 'bg-[#232325] border-white/[0.18] text-[#ededed]'
                    : 'bg-[#141415] border-white/[0.08] text-[#a1a1a6]'
                }`}
              >
                +2
              </button>
              <button
                type="button"
                onClick={() => onTogglePenalty(inspectedSolve.id, 'DNF')}
                className={`h-7 px-2.5 rounded-[6px] border transition-colors duration-150 ${
                  inspectedSolve.penalty === 'DNF'
                    ? 'bg-[#232325] border-[#e5484d]/50 text-[#e5484d]'
                    : 'bg-[#141415] border-white/[0.08] text-[#a1a1a6]'
                }`}
              >
                DNF
              </button>
              {onLoadScramble && (
                <button
                  type="button"
                  onClick={() => onLoadScramble(inspectedSolve.scramble)}
                  className="h-7 px-2.5 rounded-[6px] bg-[#141415] border border-white/[0.08] text-[#a1a1a6] hover:text-[#ededed] font-sans inline-flex items-center gap-1 transition-colors duration-150"
                >
                  <RotateCcw size={13} strokeWidth={1.5} />
                  <span>Repetir</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onDeleteSolve(inspectedSolve.id);
                  setSelectedSolveId(null);
                }}
                className="h-7 px-2.5 rounded-[6px] bg-[#141415] border border-white/[0.08] text-[#e5484d] font-sans transition-colors duration-150"
              >
                Apagar
              </button>
              <button
                type="button"
                onClick={() => setSelectedSolveId(null)}
                className="h-7 w-7 rounded-[6px] inline-flex items-center justify-center text-[#85858b] hover:text-[#ededed]"
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>
          </div>
          <p className="font-mono text-xs text-[#a1a1a6] leading-relaxed">
            {inspectedSolve.scramble}
          </p>
        </div>
      )}

      {/* Asymmetric Rhythm (unslop §7): 5 Compact Stat Figures in a Row ABOVE the Times Table Card */}
      <div
        data-testid="solve-trend-chart"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="surface-card rounded-[14px] px-4 py-2.5 grid grid-cols-5 gap-3 cursor-pointer select-none touch-none"
      >
        <div>
          <div className="text-xs text-[#85858b]">Atual</div>
          <div className="mt-0.5 text-base font-mono font-medium tabular-nums text-[#ededed]">
            {stats.current}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#85858b]">Melhor</div>
          <div
            style={{ color: accentColor }}
            className="mt-0.5 text-base font-mono font-medium tabular-nums"
          >
            {stats.best}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#85858b]">Ao5</div>
          <div className="mt-0.5 text-base font-mono font-medium tabular-nums text-[#ededed]">
            {stats.ao5}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#85858b]">Ao12</div>
          <div className="mt-0.5 text-base font-mono font-medium tabular-nums text-[#ededed]">
            {stats.ao12}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#85858b]">Mo3</div>
          <div className="mt-0.5 text-base font-mono font-medium tabular-nums text-[#a1a1a6]">
            {stats.mo3}
          </div>
        </div>
      </div>

      {/* Main Solves Table Card: 14px radius, aligned numeric columns, signature keycap penalties */}
      <div className="surface-card rounded-[14px] p-3">
        <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!latestSolve}
              onClick={() =>
                latestSolve && onTogglePenalty(latestSolve.id, '+2')
              }
              className={`keycap h-7 px-2.5 text-xs font-mono font-medium transition-colors duration-150 ${
                latestSolve?.penalty === '+2'
                  ? 'text-[#fbbf24] border-[#fbbf24]/40'
                  : 'text-[#a1a1a6] hover:text-[#ededed] disabled:opacity-30'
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
              className={`keycap h-7 px-2.5 text-xs font-mono font-medium transition-colors duration-150 ${
                latestSolve?.penalty === 'DNF'
                  ? 'text-[#e5484d] border-[#e5484d]/40'
                  : 'text-[#a1a1a6] hover:text-[#ededed] disabled:opacity-30'
              }`}
            >
              DNF
            </button>
            <button
              type="button"
              disabled={!latestSolve}
              onClick={() => latestSolve && onDeleteSolve(latestSolve.id)}
              className="keycap h-7 px-2.5 inline-flex items-center gap-1.5 text-xs text-[#a1a1a6] hover:text-[#e5484d] disabled:opacity-30 transition-colors duration-150"
            >
              <Trash2 size={13} strokeWidth={1.5} />
              <span>Apagar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleExpand}
            className="h-7 px-2.5 rounded-[6px] inline-flex items-center gap-1.5 text-xs font-mono text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150"
          >
            <span>
              {stats.count} {stats.count === 1 ? 'tempo' : 'tempos'}
            </span>
            {expanded ? (
              <ChevronDown size={14} strokeWidth={1.5} />
            ) : (
              <ChevronUp size={14} strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Table Rows: 32px uniform height (h-8), right-aligned tabular figures */}
        <div className="grid grid-cols-12 items-center h-7 px-2 text-xs text-[#85858b] border-b border-white/[0.06]">
          <span className="col-span-2">Nº</span>
          <span className="col-span-5 text-right">Tempo</span>
          <span className="col-span-5 text-right">Média 5</span>
        </div>

        <div
          className={`no-scrollbar overflow-y-auto divide-y divide-white/[0.04] font-mono text-xs tabular-nums ${
            expanded ? 'max-h-44' : 'max-h-24'
          }`}
        >
          {solves.length === 0 ? (
            <div className="h-12 flex items-center justify-center font-sans text-xs text-[#85858b]">
              Nenhum tempo registrado nesta sessão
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
                  className={`w-full grid grid-cols-12 items-center h-8 px-2 rounded-[6px] transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'hover:bg-[#232325]/60 text-[#ededed]'
                  }`}
                >
                  <span className="col-span-2 text-left text-[#85858b]">
                    {solves.length - idx}
                  </span>
                  <span
                    style={isPb ? { color: accentColor } : undefined}
                    className="col-span-5 text-right font-medium"
                  >
                    {formatTimeMs(s.timeMs, s.penalty)}
                  </span>
                  <span className="col-span-5 text-right text-[#a1a1a6]">
                    {rollingAo5}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
