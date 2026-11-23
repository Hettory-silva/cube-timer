import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Check } from 'lucide-react';
import { CubeEvent } from '../core/scramble';
import { formatTimeMs, Penalty, SessionStats } from '../core/stats';
import { InspectionWarning, TimerPhase } from '../hooks/useTimer';
import { ScramblePreview } from './ScramblePreview';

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
  event,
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
  zenMode,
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

  // Semantic colors toned to sit inside the graphite ramp (tokens.md: positive #4cc38a, negative #e5484d)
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
      className="flex-1 min-h-0 flex flex-col justify-between px-4 py-2 relative cursor-pointer select-none touch-none"
    >
      {/* Scramble Card: 14px radius, graphite surface, sentence-case header, weight 400-500 */}
      <div className="relative z-10">
        <div className="surface-card rounded-[14px] p-3.5 space-y-2.5">
          {phase !== 'running' && !inInspectionFlow && (
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span className="font-mono tabular-nums">
                Embaralhamento {scrambleIndex + 1} de {scrambleTotal}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onPrevScramble}
                  disabled={!canPrevScramble}
                  aria-label="Scramble anterior"
                  className="h-7 w-7 rounded-[6px] inline-flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] disabled:opacity-30 disabled:pointer-events-none transition-colors duration-150"
                >
                  <ChevronLeft size={16} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={handleCopyScramble}
                  aria-label="Copiar scramble"
                  title="Copiar embaralhamento"
                  className="h-7 px-2 rounded-[6px] inline-flex items-center gap-1.5 text-xs text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150"
                >
                  {copiedScramble ? (
                    <Check size={14} strokeWidth={1.5} className="text-[#4cc38a]" />
                  ) : (
                    <Copy size={14} strokeWidth={1.5} />
                  )}
                  <span>{copiedScramble ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  type="button"
                  onClick={onNextScramble}
                  aria-label="Próximo scramble"
                  className="h-7 w-7 rounded-[6px] inline-flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150"
                >
                  <ChevronRight size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}

          {/* Clean Monospace Notation (No boxes around letters, weight 500, calm spacing) */}
          <div
            data-testid="scramble-text"
            className="text-center font-mono text-[15px] sm:text-base font-medium text-[#ededed] leading-relaxed tracking-normal select-text"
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
          <div className="w-full max-w-[200px] mx-auto h-1 bg-[#232325] rounded-[4px] overflow-hidden mt-3">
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

      {/* Central Touch Timer Zone (Text on calm space, weight 500, zero glow) */}
      <div
        data-testid="timer-touch-zone"
        className="relative z-10 flex-1 flex flex-col items-center justify-center cursor-pointer select-none touch-none"
      >
        {/* Quiet Personal Record Tag (No exclamation marks, no emoji, no bounce loop) */}
        {showCelebration && (
          <div
            data-testid="pb-celebration"
            className="mb-3 inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-[#232325] border border-white/[0.1] text-xs font-medium text-[#ededed]"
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
        )}

        {inInspectionFlow && (
          <span className="mb-2 text-xs font-mono text-[#a1a1a6]">
            {inspectionWarning === '8s'
              ? 'Inspeção · 8s'
              : inspectionWarning === '12s'
              ? 'Inspeção · 12s'
              : inspectionWarning === 'plus2'
              ? 'Penalidade +2s'
              : 'Inspeção · 15s'}
          </span>
        )}

        <div
          data-testid="timer-display"
          style={{ color: activeColor }}
          className={
            phase === 'running'
              ? 'text-3xl sm:text-4xl font-mono font-medium tracking-tight text-[#a1a1a6] transition-colors duration-150'
              : 'text-[68px] sm:text-[76px] leading-none font-mono font-medium tabular-nums tracking-[-0.03em] transition-colors duration-150'
          }
        >
          {getMainDisplayText()}
        </div>

        {/* 300ms Hold-to-Arm Indicator */}
        {(phase === 'holding' || phase === 'ready') && (
          <div className="w-28 h-1 rounded-[4px] bg-[#232325] overflow-hidden mt-3">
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
          <p className="mt-3 text-xs text-[#85858b] flex items-center gap-1.5">
            {inInspectionFlow ? (
              <span>Segure na tela para armar e solte para iniciar</span>
            ) : (
              <>
                <span>Toque ou pressione</span>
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
              className="h-7 px-3 rounded-[6px] bg-[#232325] border border-white/[0.08] text-xs text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>

      {/* The One Bright Element: 3D Rendered Cube in the bottom-right corner */}
      {!zenMode && (
        <div className="relative z-10 flex items-end justify-end">
          <ScramblePreview
            event={event}
            scramble={scramble}
            accentColor={accentColor}
          />
        </div>
      )}
    </main>
  );
}
