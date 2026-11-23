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
      // ignore if clipboard unavailable
    }
    setCopiedScramble(true);
    setTimeout(() => setCopiedScramble(false), 1400);
  };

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

  const handleStagePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldIgnorePointer(e.target)) return;
    setIsPressed(true);

    // Spawn tactile ring pulse at the exact touch coordinate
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

  const isDigitsCompressed =
    isPressed || phase === 'holding' || phase === 'ready';

  return (
    <main
      onPointerDown={handleStagePointerDown}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerCancel}
      className="flex-1 min-h-0 flex flex-col justify-between px-5 pt-3 pb-2 relative cursor-pointer select-none touch-none overflow-hidden"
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
                  ? '#4cc38a'
                  : phase === 'holding'
                  ? '#e5484d'
                  : accentColor,
            }}
            className="animate-touch-ring absolute w-14 h-14 rounded-full border"
          />
        ))}
      </div>

      {/* Borderless Minimalist Scramble Header */}
      <div className="relative z-10 space-y-2">
        {phase !== 'running' && !inInspectionFlow && (
          <div className="flex items-center justify-between text-[11px] text-[#686870]">
            <span className="font-mono tabular-nums">
              #{scrambleIndex + 1}/{scrambleTotal}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onPrevScramble}
                disabled={!canPrevScramble}
                aria-label="Scramble anterior"
                className="tap-press h-6 w-6 rounded-[4px] inline-flex items-center justify-center text-[#686870] hover:text-[#ededed] hover:bg-white/[0.05] disabled:opacity-25 disabled:pointer-events-none"
              >
                <ChevronLeft size={14} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={handleCopyScramble}
                aria-label="Copiar scramble"
                title="Copiar embaralhamento"
                className="tap-press h-6 px-1.5 rounded-[4px] inline-flex items-center gap-1 text-[11px] text-[#686870] hover:text-[#ededed] hover:bg-white/[0.05]"
              >
                {copiedScramble ? (
                  <Check size={12} strokeWidth={1.5} className="text-[#4cc38a]" />
                ) : (
                  <Copy size={12} strokeWidth={1.5} />
                )}
                <span>{copiedScramble ? 'Copiado' : 'Copiar'}</span>
              </button>
              <button
                type="button"
                onClick={onNextScramble}
                aria-label="Próximo scramble"
                className="tap-press h-6 w-6 rounded-[4px] inline-flex items-center justify-center text-[#686870] hover:text-[#ededed] hover:bg-white/[0.05]"
              >
                <ChevronRight size={14} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {/* Distinctive Space Mono Notation directly on the dark canvas */}
        <div
          data-testid="scramble-text"
          className={`text-center font-mono text-[14px] text-[#ededed]/90 leading-[1.65] tracking-[0.02em] select-text px-2 transition-transform duration-150 ${
            isPressed ? 'scale-[0.985] opacity-80' : 'scale-100 opacity-100'
          }`}
        >
          {scrambleTokens.map((token, idx) => (
            <React.Fragment key={`${scrambleIndex}-${idx}`}>
              {idx > 0 && ' '}
              <span className="inline-block mx-[2px]">{token}</span>
            </React.Fragment>
          ))}
        </div>

        {/* 15s Inspection Progress Bar */}
        {inInspectionFlow && (
          <div className="w-full max-w-[160px] mx-auto h-[2px] bg-white/[0.08] rounded-full overflow-hidden mt-2">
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

      {/* Central Touch Timer Stage — Architectural Space Grotesk Display Typography */}
      <div
        data-testid="timer-touch-zone"
        className="relative z-10 flex-1 flex flex-col items-center justify-center cursor-pointer select-none touch-none"
      >
        {showCelebration ? (
          <div
            data-testid="pb-celebration"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#ededed]"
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
          <span className="mb-2 text-xs font-mono text-[#9e9ea6]">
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
          className={`${
            phase === 'running'
              ? 'text-3xl font-display font-medium tracking-[-0.03em] text-[#9e9ea6]'
              : 'text-[88px] sm:text-[96px] leading-none font-display font-medium tabular-nums tracking-[-0.055em]'
          } transition-[transform,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDigitsCompressed ? 'scale-[0.94]' : 'scale-100'
          }`}
        >
          {getMainDisplayText()}
        </div>

        {/* Minimalist 2px Hold-to-Arm Line */}
        {(phase === 'holding' || phase === 'ready') && (
          <div className="w-24 h-[2px] rounded-full bg-white/[0.08] overflow-hidden mt-3">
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

        {/* Quiet Minimal Prompt */}
        {phase !== 'running' && (
          <p className="mt-3 text-[11px] text-[#686870] flex items-center gap-1.5">
            {inInspectionFlow ? (
              <span>Segure para armar · solte para iniciar</span>
            ) : (
              <>
                <span>Toque ou</span>
                <kbd
                  className={`keycap px-1.5 py-0.5 font-mono text-[10px] text-[#9e9ea6] transition-transform duration-150 ${
                    isPressed ? 'scale-90 bg-white/[0.12] text-[#ededed]' : ''
                  }`}
                >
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
              className="tap-press h-6 px-2.5 rounded-[5px] bg-white/[0.06] text-[11px] text-[#9e9ea6] hover:text-[#ededed]"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>

      {/* 3D Cube Preview positioned ABOVE the bottom stats strip */}
      {!zenMode && (
        <div className="relative z-10 flex items-end justify-end pb-1">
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
