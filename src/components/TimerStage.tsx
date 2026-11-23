import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Check } from 'lucide-react';
import { CubeEvent } from '../core/scramble';
import { formatTimeMs, Penalty, SessionStats } from '../core/stats';
import { InspectionWarning, TimerPhase } from '../hooks/useTimer';

export interface RecordCelebration {
  isSinglePb: boolean;
  isAo5Pb: boolean;
  timeText: string;
}

interface TimerStageProps {
  event: CubeEvent;
  scramble: string;
  scrambleIndex: number;
  scrambleTotal: number;
  canPrevScramble: boolean;
  phase: TimerPhase;
  displayMs: number;
  isInspecting: boolean;
  inspectionRemainingSec: number;
  inspectionWarning: InspectionWarning;
  lastPenalty: Penalty;
  stats: SessionStats;
  celebration: RecordCelebration | null;
  accentColor: string;
  glowEnabled: boolean;
  inspectionEnabled: boolean;
  zenMode: boolean;
  onPrevScramble: () => void;
  onNextScramble: () => void;
  onPointerDown: () => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  onCancelInspection: () => void;
}

export function TimerStage({
  scramble,
  scrambleIndex,
  scrambleTotal,
  canPrevScramble,
  phase,
  displayMs,
  isInspecting,
  inspectionRemainingSec,
  inspectionWarning,
  lastPenalty,
  celebration,
  accentColor,
  inspectionEnabled,
  onPrevScramble,
  onNextScramble,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onCancelInspection,
}: TimerStageProps) {
  const [copiedScramble, setCopiedScramble] = useState(false);
  const inInspectionFlow = phase === 'inspection' || isInspecting;

  const scrambleTokens = useMemo(
    () => scramble.trim().split(/\s+/).filter(Boolean),
    [scramble]
  );

  const handleCopyScramble = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard?.writeText(scramble);
    } catch {
      // ignore if clipboard unavailable
    }
    setCopiedScramble(true);
    setTimeout(() => setCopiedScramble(false), 1400);
  };

  // Semantic colors toned to sit inside the graphite ramp (positive #4cc38a, negative #e5484d)
  const getTimerColor = (): string => {
    if (phase === 'holding') return '#e5484d';
    if (phase === 'ready') return '#4cc38a';
    if (inInspectionFlow) {
      if (inspectionWarning === 'plus2' || inspectionWarning === '12s') {
        return '#e5484d';
      }
      return accentColor;
    }
    if (lastPenalty === 'DNF' && phase === 'stopped') return '#e5484d';
    return '#ededed';
  };

  const getMainDisplayText = (): string => {
    if (phase === 'running') {
      return 'Resolvendo';
    }
    if (inInspectionFlow) {
      if (inspectionWarning === 'plus2') return '+2';
      return `${inspectionRemainingSec}`;
    }
    return formatTimeMs(displayMs, phase === 'stopped' ? lastPenalty : null);
  };

  const activeColor = getTimerColor();
  const inspectionProgressPct = Math.max(
    0,
    Math.min(100, (inspectionRemainingSec / 15) * 100)
  );
  const showCelebration =
    phase === 'stopped' &&
    celebration &&
    (celebration.isSinglePb || celebration.isAo5Pb);

  const shouldIgnorePointer = (target: EventTarget | null) => {
    if (phase === 'running') return false;
    const el = target as HTMLElement | null;
    if (!el || typeof el.closest !== 'function') return false;
    return Boolean(
      el.closest('button, a, input, select, textarea, [data-no-timer="true"]')
    );
  };

  const handleStagePointerDown = (e: React.PointerEvent) => {
    if (shouldIgnorePointer(e.target)) return;
    onPointerDown();
  };

  const handleStagePointerUp = (e: React.PointerEvent) => {
    if (shouldIgnorePointer(e.target)) return;
    onPointerUp();
  };

  return (
    <main
      onPointerDown={handleStagePointerDown}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={onPointerCancel}
      className="flex-1 min-h-0 flex flex-col justify-between px-4 py-1.5 relative cursor-pointer select-none touch-none"
    >
      {/* Scramble Card: 14px outer radius, 12px padding -> recessed notation well (8px radius) */}
      <div className="relative z-10">
        <div className="surface-card rounded-[14px] p-3 space-y-2">
          {phase !== 'running' && !inInspectionFlow && (
            <div className="flex items-center justify-between text-xs text-[#7e7e85]">
              <div className="flex items-center gap-2">
                <span
                  style={{ backgroundColor: accentColor }}
                  className="w-1.5 h-1.5 rounded-full opacity-90"
                />
                <span className="font-mono tabular-nums text-[#a1a1a6]">
                  Embaralhamento {scrambleIndex + 1}/{scrambleTotal}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onPrevScramble}
                  disabled={!canPrevScramble}
                  aria-label="Scramble anterior"
                  className="h-6 w-6 rounded-[6px] inline-flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#222225] disabled:opacity-30 disabled:pointer-events-none transition-colors duration-150"
                >
                  <ChevronLeft size={15} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={handleCopyScramble}
                  aria-label="Copiar scramble"
                  title="Copiar embaralhamento"
                  className="h-6 px-2 rounded-[6px] inline-flex items-center gap-1.5 text-xs text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#222225] transition-colors duration-150"
                >
                  {copiedScramble ? (
                    <Check size={13} strokeWidth={1.5} className="text-[#4cc38a]" />
                  ) : (
                    <Copy size={13} strokeWidth={1.5} />
                  )}
                  <span>{copiedScramble ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  type="button"
                  onClick={onNextScramble}
                  aria-label="Próximo scramble"
                  className="h-6 w-6 rounded-[6px] inline-flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#222225] transition-colors duration-150"
                >
                  <ChevronRight size={15} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}

          {/* Recessed Monospace Notation Well */}
          <div
            data-testid="scramble-text"
            className="surface-well rounded-[8px] px-3 py-2.5 text-center font-mono text-[15px] font-medium text-[#ededed] leading-relaxed tracking-normal select-text"
          >
            {scrambleTokens.map((token, idx) => (
              <React.Fragment key={`${scrambleIndex}-${idx}`}>
                {idx > 0 && ' '}
                <span className="inline-block mx-[2px]">{token}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* 15s Inspection Progress Bar */}
        {inInspectionFlow && (
          <div className="w-full max-w-[200px] mx-auto h-1 bg-[#222225] rounded-[4px] overflow-hidden mt-3">
            <div
              className="h-full transition-[width,background-color] duration-150"
              style={{
                width: `${inspectionProgressPct}%`,
                backgroundColor: activeColor,
              }}
            />
          </div>
        )}
      </div>

      {/* Central Touch Timer Stage (Balanced proportion in mobile portrait frame) */}
      <div
        data-testid="timer-touch-zone"
        className="relative z-10 flex-1 flex flex-col items-center justify-center cursor-pointer select-none touch-none py-4"
      >
        {/* Status / Personal Record Badge */}
        {showCelebration ? (
          <div
            data-testid="pb-celebration"
            className="mb-3 inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-[#222225] border border-white/[0.1] text-xs font-medium text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
          >
            <span
              style={{ backgroundColor: accentColor }}
              className="w-1.5 h-1.5 rounded-full"
            />
            <span>
              {celebration.isSinglePb
                ? 'Novo recorde pessoal'
                : 'Melhor média de 5'}
            </span>
          </div>
        ) : inInspectionFlow ? (
          <span className="mb-2 text-xs font-mono text-[#a1a1a6]">
            {inspectionWarning === '8s'
              ? 'Inspeção · 8s'
              : inspectionWarning === '12s'
              ? 'Inspeção · 12s'
              : inspectionWarning === 'plus2'
              ? 'Penalidade +2s'
              : 'Inspeção · 15s'}
          </span>
        ) : null}

        <div
          data-testid="timer-display"
          style={{ color: activeColor }}
          className={
            phase === 'running'
              ? 'text-3xl sm:text-4xl font-mono font-medium tracking-tight text-[#a1a1a6] transition-colors duration-150'
              : 'text-[76px] sm:text-[84px] leading-none font-mono font-medium tabular-nums tracking-[-0.04em] transition-colors duration-150'
          }
        >
          {getMainDisplayText()}
        </div>

        {/* 300ms Hold-to-Arm Indicator */}
        {(phase === 'holding' || phase === 'ready') && (
          <div className="w-32 h-1 rounded-[4px] bg-[#222225] overflow-hidden mt-3">
            <div
              style={{
                backgroundColor: phase === 'ready' ? '#4cc38a' : '#e5484d',
              }}
              className={`h-full ${
                phase === 'ready' ? 'w-full' : 'animate-hold-arm'
              }`}
            />
          </div>
        )}

        {/* Signature Hardware Keycap Prompt */}
        {phase !== 'running' && (
          <p className="mt-3 text-xs text-[#7e7e85] flex items-center gap-1.5">
            {inInspectionFlow ? (
              <span>Segure na tela para armar e solte para iniciar</span>
            ) : (
              <>
                <span>Toque na tela ou</span>
                <kbd className="keycap px-2 py-0.5 font-mono text-xs text-[#ededed]">
                  Espaço
                </kbd>
                <span>
                  {inspectionEnabled ? 'para inspecionar' : 'para armar'}
                </span>
              </>
            )}
          </p>
        )}

        {inInspectionFlow && (
          <div
            className="mt-3"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCancelInspection}
              className="h-7 px-3 rounded-[6px] bg-[#222225] border border-white/[0.08] text-xs text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
