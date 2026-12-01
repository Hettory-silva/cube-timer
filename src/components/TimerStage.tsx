import React, { useMemo, useState } from 'react';
import { CubeEvent } from '../core/scramble';
import {
  formatTimeMs,
  parseManualTimeInput,
  Penalty,
  SessionStats,
} from '../core/stats';
import {
  InspectionWarning,
  SPLIT_LABELS,
  TimerPhase,
} from '../hooks/useTimer';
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

export interface ActiveTrainerBanner {
  modeLabel: string;
  caseName: string;
  algorithm: string;
  isRandomContinuous: boolean;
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
  activeTouchCount: number;
  currentSplits: number[];
  stats: SessionStats;
  celebration: RecordCelebration | null;
  accentColor: string;
  glowEnabled: boolean;
  inspectionEnabled: boolean;
  twoHandMode: boolean;
  manualEntry: boolean;
  splitsEnabled: boolean;
  zenMode: boolean;
  trainerBanner: ActiveTrainerBanner | null;
  onPrevScramble: () => void;
  onNextScramble: () => void;
  onPointerDown: (pointerId?: number) => void;
  onPointerUp: (pointerId?: number) => void;
  onPointerCancel: (pointerId?: number) => void;
  onCancelInspection: () => void;
  onSubmitManualSolve: (timeMs: number, penalty: Penalty) => void;
  onExitTrainer: () => void;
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
  activeTouchCount,
  currentSplits,
  celebration,
  accentColor,
  glowEnabled,
  inspectionEnabled,
  twoHandMode,
  manualEntry,
  splitsEnabled,
  zenMode,
  trainerBanner,
  onPrevScramble,
  onNextScramble,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onCancelInspection,
  onSubmitManualSolve,
  onExitTrainer,
}: TimerStageProps) {
  const [copiedScramble, setCopiedScramble] = useState(false);
  const [revealAlg, setRevealAlg] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [bursts, setBursts] = useState<TouchBurst[]>([]);
  const [manualInput, setManualInput] = useState('');
  const [manualPenalty, setManualPenalty] = useState<Penalty>(null);
  const inInspectionFlow = phase === 'inspection' || isInspecting;

  // Hide peeked algorithm whenever a new random case arrives
  React.useEffect(() => {
    setRevealAlg(false);
  }, [scramble, trainerBanner?.caseName]);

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

  const handleManualFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualPenalty === 'DNF') {
      const parsed = parseManualTimeInput(manualInput) ?? 0;
      onSubmitManualSolve(parsed, 'DNF');
      setManualInput('');
      setManualPenalty(null);
      return;
    }
    const parsedMs = parseManualTimeInput(manualInput);
    if (parsedMs === null) return;
    onSubmitManualSolve(parsedMs, manualPenalty);
    setManualInput('');
    setManualPenalty(null);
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
      if (splitsEnabled) {
        const idx = Math.min(currentSplits.length, SPLIT_LABELS.length - 1);
        return `Resolvendo · ${SPLIT_LABELS[idx]}`;
      }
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
    if (manualEntry) return true;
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

    onPointerDown(e.pointerId || 1);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    setIsPressed(false);
    if (shouldIgnorePointer(e.target)) return;
    onPointerUp(e.pointerId || 1);
  };

  const handleStagePointerCancel = (e: React.PointerEvent<HTMLElement>) => {
    setIsPressed(false);
    onPointerCancel(e.pointerId || 1);
  };

  const parsedManualPreview = parseManualTimeInput(manualInput);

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

      {/* Authentic Tagda Timer Scramble Box */}
      <div className="relative z-10">
        <div className="flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-white/45 mb-1.5">
          <span data-testid="scramble-header-label">
            {trainerBanner
              ? `${
                  trainerBanner.isRandomContinuous
                    ? `TREINO ALEATÓRIO · ${trainerBanner.modeLabel}`
                    : `TREINO · ${trainerBanner.caseName}`
                } · AMARELO ↑`
              : 'SCRAMBLE'}
          </span>
          {trainerBanner && (
            <button
              type="button"
              data-testid="exit-trainer-drill-btn"
              onClick={onExitTrainer}
              className="text-red-300/80 hover:text-red-200 tracking-normal normal-case"
            >
              (sair)
            </button>
          )}
        </div>

        <div
          className={`tagda-scramble-box rounded-2xl px-4 py-3 relative transition-transform duration-150 ${
            isPressed ? 'scale-[0.988]' : 'scale-100'
          }`}
        >
          <div
            data-testid="scramble-text"
            className={`text-center font-mono font-semibold text-white/95 leading-relaxed tracking-wide select-text ${
              scrambleTokens.length > 26
                ? 'text-[12px] sm:text-[13px]'
                : 'text-[15px] sm:text-[17px]'
            }`}
          >
            {scrambleTokens.map((token, idx) => (
              <React.Fragment key={`${scrambleIndex}-${idx}`}>
                {idx > 0 && ' '}
                <span
                  style={{ animationDelay: `${Math.min(idx * 8, 160)}ms` }}
                  className="animate-token-pop inline-block mx-[3px] hover:text-white transition-colors"
                >
                  {token}
                </span>
              </React.Fragment>
            ))}
          </div>

          {/* Optional Peek of Current Trainer Case Name & Algorithm */}
          {trainerBanner && revealAlg && phase !== 'running' && (
            <div
              data-testid="trainer-peek-box"
              className="mt-2 px-2.5 py-1.5 rounded-xl bg-black/25 border border-white/[0.08] text-center font-mono text-[11px] animate-popover-spring"
            >
              <span className="text-white/60 mr-1.5">
                {trainerBanner.caseName}:
              </span>
              <span style={{ color: accentColor }} className="font-bold">
                {trainerBanner.algorithm}
              </span>
            </div>
          )}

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

              <div className="flex items-center gap-3">
                {trainerBanner && (
                  <button
                    type="button"
                    data-testid="toggle-peek-alg-btn"
                    onClick={() => setRevealAlg((v) => !v)}
                    style={{ color: revealAlg ? accentColor : undefined }}
                    className="tap-press px-1.5 py-0.5 rounded hover:text-white/90 transition"
                  >
                    {revealAlg ? 'ocultar alg' : 'ver alg'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopyScramble}
                  aria-label="Copiar scramble"
                  className="tap-press px-1.5 py-0.5 rounded hover:text-white/90 transition"
                >
                  {copiedScramble ? 'copiado ✓' : 'copiar'}
                </button>
              </div>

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

      {/* Central Touch Timer Zone OR Manual Entry Form */}
      <div
        data-testid="timer-touch-zone"
        className="relative z-10 flex-1 flex flex-col items-center justify-center cursor-pointer select-none touch-none"
      >
        {manualEntry ? (
          <form
            data-testid="manual-entry-form"
            data-no-timer="true"
            onSubmit={handleManualFormSubmit}
            className="w-full max-w-[280px] tagda-bento-card rounded-2xl p-4 space-y-3 text-center"
          >
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45">
              ENTRADA MANUAL (STACKMAT)
            </div>
            <input
              type="text"
              inputMode="decimal"
              data-testid="manual-time-input"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="ex: 12.34 ou 1234"
              className="w-full bg-white/[0.06] border border-white/[0.12] rounded-xl px-3 py-2 text-center font-mono text-2xl font-bold text-white placeholder:text-white/25 focus:outline-none focus:border-white/30"
            />
            <div className="text-[11px] font-mono text-white/55 h-4">
              {manualPenalty === 'DNF'
                ? 'Registrar como DNF'
                : parsedManualPreview !== null
                ? `Prévia: ${formatTimeMs(parsedManualPreview, manualPenalty)}`
                : 'Digite segundos ou centésimos'}
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setManualPenalty((p) => (p === '+2' ? null : '+2'))
                }
                className={`tap-press px-3 py-1 rounded-lg text-xs font-mono border ${
                  manualPenalty === '+2'
                    ? 'bg-amber-400/20 border-amber-300/40 text-amber-200 font-bold'
                    : 'bg-white/[0.05] border-white/[0.08] text-white/60'
                }`}
              >
                +2
              </button>
              <button
                type="button"
                onClick={() =>
                  setManualPenalty((p) => (p === 'DNF' ? null : 'DNF'))
                }
                className={`tap-press px-3 py-1 rounded-lg text-xs font-mono border ${
                  manualPenalty === 'DNF'
                    ? 'bg-red-400/20 border-red-300/40 text-red-200 font-bold'
                    : 'bg-white/[0.05] border-white/[0.08] text-white/60'
                }`}
              >
                DNF
              </button>
              <button
                type="submit"
                data-testid="manual-time-submit"
                disabled={parsedManualPreview === null && manualPenalty !== 'DNF'}
                style={{
                  backgroundColor: accentColor,
                }}
                className="tap-press flex-1 py-1.5 rounded-lg text-xs font-bold text-slate-950 disabled:opacity-30"
              >
                Salvar
              </button>
            </div>
          </form>
        ) : (
          <>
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
                  ? 'text-2xl sm:text-3xl font-mono font-bold tracking-tight animate-pulse transition-all text-center'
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

            {/* Live Split Pills while solving in 4-phase mode */}
            {phase === 'running' && splitsEnabled && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                {SPLIT_LABELS.map((label, idx) => {
                  const done = idx < currentSplits.length;
                  const active = idx === currentSplits.length;
                  const prevMs = idx > 0 ? currentSplits[idx - 1] : 0;
                  const segMs = done ? currentSplits[idx] - prevMs : null;
                  return (
                    <span
                      key={label}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                        done
                          ? 'bg-emerald-400/15 border-emerald-300/35 text-emerald-200'
                          : active
                          ? 'bg-white/[0.12] border-white/30 text-white'
                          : 'bg-white/[0.04] border-white/[0.08] text-white/35'
                      }`}
                    >
                      {label}
                      {segMs !== null ? ` ${formatTimeMs(segMs)}` : ''}
                    </span>
                  );
                })}
              </div>
            )}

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

            {/* Two-Hand Stackmat Pad Indicators */}
            {twoHandMode && phase !== 'running' && (
              <div
                data-testid="two-hand-pads"
                className="mt-3 flex items-center gap-4 text-[10px] font-mono"
              >
                <span
                  className={`px-3 py-1 rounded-full border transition ${
                    activeTouchCount >= 1
                      ? 'bg-emerald-400/20 border-emerald-300/50 text-emerald-200'
                      : 'bg-white/[0.04] border-white/[0.1] text-white/45'
                  }`}
                >
                  Mão Esq
                </span>
                <span
                  className={`px-3 py-1 rounded-full border transition ${
                    activeTouchCount >= 2
                      ? 'bg-emerald-400/20 border-emerald-300/50 text-emerald-200'
                      : 'bg-white/[0.04] border-white/[0.1] text-white/45'
                  }`}
                >
                  Mão Dir
                </span>
              </div>
            )}

            {/* Authentic Tagda Keycap Prompt */}
            {phase !== 'running' && (
              <p className="mt-3 text-xs text-white/45 flex items-center gap-1.5">
                {twoHandMode ? (
                  <span>
                    {inInspectionFlow
                      ? 'segure com 2 dedos para armar e solte'
                      : inspectionEnabled
                      ? 'toque para inspecionar · 2 dedos para armar'
                      : 'segure com 2 dedos na tela e solte'}
                  </span>
                ) : inInspectionFlow ? (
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
          </>
        )}
      </div>

      {/* Floating 3D Cube Preview above Bento Dock */}
      {!zenMode && (
        <div className="relative z-10 flex items-end justify-end">
          <ScramblePreview
            event={event}
            scramble={scramble}
            accentColor={accentColor}
            yellowTop={Boolean(trainerBanner)}
          />
        </div>
      )}
    </main>
  );
}
