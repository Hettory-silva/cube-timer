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
      className="relative z-20 px-4 pb-3 pt-1 space-y-2"
    >
      {/* Selected Solve Inspector Card (14px outer radius, 12px padding -> 6px inner buttons) */}
      {inspectedSolve && (
        <div className="surface-card p-3 rounded-[14px] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="text-[#7e7e85]">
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
                    ? 'bg-[#222225] border-white/[0.18] text-[#ededed]'
                    : 'bg-[#131314] border-white/[0.08] text-[#a1a1a6]'
                }`}
              >
                +2
              </button>
              <button
                type="button"
                onClick={() => onTogglePenalty(inspectedSolve.id, 'DNF')}
                className={`h-7 px-2.5 rounded-[6px] border transition-colors duration-150 ${
                  inspectedSolve.penalty === 'DNF'
                    ? 'bg-[#222225] border-[#e5484d]/50 text-[#e5484d]'
                    : 'bg-[#131314] border-white/[0.08] text-[#a1a1a6]'
                }`}
              >
                DNF
              </button>
              {onLoadScramble && (
                <button
                  type="button"
                  onClick={() => onLoadScramble(inspectedSolve.scramble)}
                  className="h-7 px-2.5 rounded-[6px] bg-[#131314] border border-white/[0.08] text-[#a1a1a6] hover:text-[#ededed] font-sans inline-flex items-center gap-1 transition-colors duration-150"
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
                className="h-7 px-2.5 rounded-[6px] bg-[#131314] border border-white/[0.08] text-[#e5484d] font-sans transition-colors duration-150"
              >
                Apagar
              </button>
              <button
                type="button"
                onClick={() => setSelectedSolveId(null)}
                className="h-7 w-7 rounded-[6px] inline-flex items-center justify-center text-[#7e7e85] hover:text-[#ededed]"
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

      {/* Docked Bento Row: Best Times Telemetry Matrix (Left) + 3D Scramble Cube Pod (Right) */}
      <div className="flex items-stretch gap-2">
        <div
          data-testid="solve-trend-chart"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          className="surface-card flex-1 rounded-[14px] p-3 flex flex-col justify-between cursor-pointer select-none touch-none"
        >
          {/* Top Row: Primary Figures (Atual & Melhor) */}
          <div className="grid grid-cols-2 gap-3 pb-2.5 border-b border-white/[0.07]">
            <div>
              <div className="text-[11px] text-[#7e7e85]">Atual</div>
              <div className="mt-0.5 text-lg font-mono font-medium tabular-nums text-[#ededed] leading-tight">
                {stats.current}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#7e7e85] flex items-center gap-1.5">
                <span>Melhor</span>
                <span
                  style={{ backgroundColor: accentColor }}
                  className="w-1.5 h-1.5 rounded-full"
                />
              </div>
              <div
                style={{ color: accentColor }}
                className="mt-0.5 text-lg font-mono font-medium tabular-nums leading-tight"
              >
                {stats.best}
              </div>
            </div>
          </div>

          {/* Bottom Row: Rolling Averages (Ao5, Ao12, Mo3) */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div>
              <div className="text-[11px] text-[#7e7e85]">Ao5</div>
              <div className="mt-0.5 text-sm font-mono font-medium tabular-nums text-[#ededed]">
                {stats.ao5}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#7e7e85]">Ao12</div>
              <div className="mt-0.5 text-sm font-mono font-medium tabular-nums text-[#ededed]">
                {stats.ao12}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#7e7e85]">Mo3</div>
              <div className="mt-0.5 text-sm font-mono font-medium tabular-nums text-[#a1a1a6]">
                {stats.mo3}
              </div>
            </div>
          </div>
        </div>

        <ScramblePreview
          event={event}
          scramble={scramble}
          accentColor={accentColor}
        />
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
            className="h-7 px-2.5 rounded-[6px] inline-flex items-center gap-1.5 text-xs font-mono text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#222225] transition-colors duration-150"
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
        <div className="grid grid-cols-12 items-center h-7 px-2 text-xs text-[#7e7e85] border-b border-white/[0.06]">
          <span className="col-span-2">Nº</span>
          <span className="col-span-5 text-right">Tempo</span>
          <span className="col-span-5 text-right">Média 5</span>
        </div>

        <div
          className={`no-scrollbar overflow-y-auto divide-y divide-white/[0.04] font-mono text-xs tabular-nums ${
            expanded ? 'max-h-40' : 'max-h-24'
          }`}
        >
          {solves.length === 0 ? (
            <div className="h-12 flex items-center justify-center font-sans text-xs text-[#7e7e85]">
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
                      ? 'bg-[#222225] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'hover:bg-[#222225]/60 text-[#ededed]'
                  }`}
                >
                  <span className="col-span-2 text-left text-[#7e7e85]">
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
