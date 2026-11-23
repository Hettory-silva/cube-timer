import React, { useMemo, useState } from 'react';
import { CubeEvent } from '../core/scramble';
import { formatTimeMs, Penalty, SessionStats } from '../core/stats';
import { InspectionWarning, TimerPhase } from '../hooks/useTimer';
import { ScramblePreview } from './ScramblePreview';

export interface RecordCelebration {
  isSinglePb: boolean;
  isAo5Pb: boolean;
  timeText: string;
}

interface TouchBurst {
  id: number;
  x: number;
  y: number;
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
  canPrevScramble,
  phase,
  displayMs,
  isInspecting,
  inspectionRemainingSec,
  inspectionWarning,
  lastPenalty,
  celebration,
  accentColor,
  glowEnabled,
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
  const [isPressed, setIsPressed] = useState(false);
  const [bursts, setBursts] = useState<TouchBurst[]>([]);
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
      // ignore if clipboard blocked
    }
    setCopiedScramble(true);
    setTimeout(() => setCopiedScramble(false), 1400);
  };

  const getTimerColor = (): string => {
    if (phase === 'holding') return '#fda4af'; // Soft Rose
    if (phase === 'ready') return '#6ee7b7'; // Soft Emerald
    if (inInspectionFlow) {
      if (inspectionWarning === 'plus2' || inspectionWarning === '12s') {
        return '#fca5a5';
      }
      if (inspectionWarning === '8s') {
        return '#fde68a';
      }
      return '#fde68a';
    }
    if (lastPenalty === 'DNF' && phase === 'stopped') return '#fca5a5';
    return accentColor;
  };

  const getMainDisplayText = (): string => {
    if (phase === 'running') {
      return 'Resolvendo...';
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

  const handleStagePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldIgnorePointer(e.target)) return;
    setIsPressed(true);

    if (typeof e.currentTarget.getBoundingClientRect === 'function') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x =
        e.clientX && rect.width
          ? e.clientX - rect.left
          : rect.width / 2 || 180;
      const y =
        e.clientY && rect.height
          ? e.clientY - rect.top
          : rect.height / 2 || 240;
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-3), { id, x, y }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 480);
    }

    onPointerDown();
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    setIsPressed(false);
    if (shouldIgnorePointer(e.target)) return;
    onPointerUp();
  };

  const handleStagePointerCancel = () => {
    setIsPressed(false);
    onPointerCancel();
  };

  return (
    <main
      onPointerDown={handleStagePointerDown}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerCancel}
      className="flex-1 min-h-0 flex flex-col justify-between px-4 pt-2 pb-1 relative cursor-pointer select-none touch-none overflow-hidden"
    >
      {/* Tactile Touch Pulse Rings */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {bursts.map((b) => (
          <span
            key={b.id}
            data-testid="touch-pulse-ring"
            style={{
              left: `${b.x}px`,
              top: `${b.y}px`,
              borderColor:
                phase === 'ready'
                  ? '#6ee7b7'
                  : phase === 'holding'
                  ? '#fda4af'
                  : accentColor,
            }}
            className="animate-touch-ring absolute w-14 h-14 rounded-full border"
          />
        ))}
      </div>

      {/* Authentic Tagda Timer Scramble Box: Micro-label above + clean unboxed monospace moves */}
      <div className="relative z-10">
        <div className="text-center text-[10px] font-mono uppercase tracking-[0.26em] text-white/35 mb-1.5">
          SCRAMBLE
        </div>

        <div
          className={`tagda-scramble-box rounded-2xl px-4 py-3 relative transition-transform duration-150 ${
            isPressed ? 'scale-[0.988]' : 'scale-100'
          }`}
        >
          {/* Clean, Unboxed Monospace Scramble Typography */}
          <div
            data-testid="scramble-text"
            className="text-center font-mono text-[15px] sm:text-[17px] font-semibold text-white/95 leading-relaxed tracking-wide select-text"
          >
            {scrambleTokens.map((token, idx) => (
              <React.Fragment key={`${scrambleIndex}-${idx}`}>
                {idx > 0 && ' '}
                <span
                  style={{ animationDelay: `${idx * 10}ms` }}
                  className="animate-token-pop inline-block mx-[3px] hover:text-white transition-colors"
                >
                  {token}
                </span>
              </React.Fragment>
            ))}
          </div>

          {/* Discreet Corner Navigation & Copy Action */}
          {phase !== 'running' && !inInspectionFlow && (
            <div className="mt-2 pt-1.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-white/40">
              <button
                type="button"
                onClick={onPrevScramble}
                disabled={!canPrevScramble}
                aria-label="Scramble anterior"
                className="tap-press px-1.5 py-0.5 rounded hover:text-white/90 disabled:opacity-20 disabled:pointer-events-none transition"
              >
                ‹ anterior
              </button>

              <button
                type="button"
                onClick={handleCopyScramble}
                aria-label="Copiar scramble"
                className="tap-press px-1.5 py-0.5 rounded hover:text-white/90 transition"
              >
                {copiedScramble ? 'copiado ✓' : 'copiar'}
              </button>

              <button
                type="button"
                onClick={onNextScramble}
                aria-label="Próximo scramble"
                className="tap-press px-1.5 py-0.5 rounded hover:text-white/90 transition"
              >
                próximo ›
              </button>
            </div>
          )}
        </div>

        {/* Live 15s Inspection Progress Bar */}
        {inInspectionFlow && (
          <div className="w-full max-w-[220px] mx-auto h-1 bg-white/[0.08] rounded-full overflow-hidden mt-2.5">
            <div
              className="h-full transition-all duration-150 rounded-full"
              style={{
                width: `${inspectionProgressPct}%`,
                backgroundColor: activeColor,
              }}
            />
          </div>
        )}
      </div>

      {/* Central Touch Timer Zone */}
      <div
        data-testid="timer-touch-zone"
        className="relative z-10 flex-1 flex flex-col items-center justify-center cursor-pointer select-none touch-none"
      >
        {/* Subtle PB Indicator */}
        {showCelebration && (
          <div
            data-testid="pb-celebration"
            className="mb-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-300/15 border border-amber-300/40 text-amber-200 text-[11px] font-mono font-semibold tracking-wider animate-popover-spring"
          >
            <span>★</span>
            <span>
              {celebration.isSinglePb ? 'Novo PB' : 'Novo Ao5 PB'}
            </span>
          </div>
        )}

        {inInspectionFlow && (
          <span className="mb-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-amber-200/75">
            {inspectionWarning === '8s'
              ? '8 segundos'
              : inspectionWarning === '12s'
              ? '12 segundos'
              : inspectionWarning === 'plus2'
              ? '+2 segundos'
              : 'inspeção 15s'}
          </span>
        )}

        <div
          data-testid="timer-display"
          style={{
            color: showCelebration ? '#fde68a' : activeColor,
            textShadow: glowEnabled
              ? `0 0 32px ${activeColor}35`
              : 'none',
          }}
          className={
            phase === 'running'
              ? 'text-3xl sm:text-4xl font-mono font-bold tracking-tight animate-pulse transition-all'
              : `text-[76px] sm:text-[88px] leading-none font-mono font-bold tabular-nums tracking-tight transition-all duration-150 ${
                  phase === 'ready'
                    ? 'scale-105'
                    : isPressed || phase === 'holding'
                    ? 'scale-[0.94]'
                    : 'scale-100'
                }`
          }
        >
          {getMainDisplayText()}
        </div>

        {/* 300ms Hold-to-Arm Visual Bar */}
        {(phase === 'holding' || phase === 'ready') && (
          <div className="w-28 h-1 rounded-full bg-white/[0.1] overflow-hidden mt-3">
            <div
              style={{
                backgroundColor: phase === 'ready' ? '#6ee7b7' : '#fda4af',
              }}
              className={`h-full rounded-full ${
                phase === 'ready' ? 'w-full' : 'animate-hold-arm'
              }`}
            />
          </div>
        )}

        {/* Authentic Tagda Keycap Prompt */}
        {phase !== 'running' && (
          <p className="mt-3 text-xs text-white/45 flex items-center gap-1.5">
            {inInspectionFlow ? (
              <span>segure na tela para armar e solte</span>
            ) : (
              <>
                <span>toque ou</span>
                <kbd
                  className={`px-2 py-0.5 rounded-md bg-white/[0.07] border border-white/[0.12] font-mono text-[11px] text-white/70 transition-transform duration-150 ${
                    isPressed ? 'scale-90 bg-white/[0.15] text-white' : ''
                  }`}
                >
                  espaço
                </kbd>
                <span>
                  {inspectionEnabled
                    ? 'para inspecionar'
                    : 'e solte para iniciar'}
                </span>
              </>
            )}
          </p>
        )}

        {inInspectionFlow && (
          <div
            className="mt-2.5"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCancelInspection}
              className="tap-press px-3 py-0.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-[11px] text-white/60 hover:text-white transition"
            >
              cancelar
            </button>
          </div>
        )}
      </div>

      {/* Floating 3D Cube Preview above Bento Dock */}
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
