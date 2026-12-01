import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CubeEvent,
  EVENT_LABELS,
  generateScramble,
} from '../core/scramble';
import { formatTimeMs } from '../core/stats';
import { HOLD_DELAY_MS } from '../hooks/useTimer';
import { triggerHaptic } from '../utils/feedback';

interface DuelModeProps {
  open: boolean;
  event: CubeEvent;
  accentColor: string;
  hapticsEnabled: boolean;
  onClose: () => void;
}

type PlayerPhase = 'idle' | 'holding' | 'ready' | 'running' | 'finished';

interface PlayerState {
  phase: PlayerPhase;
  timeMs: number;
}

export function DuelMode({
  open,
  event,
  accentColor,
  hapticsEnabled,
  onClose,
}: DuelModeProps) {
  const [scramble, setScramble] = useState<string>(() =>
    generateScramble(event)
  );
  const [scores, setScores] = useState<{ p1: number; p2: number }>({
    p1: 0,
    p2: 0,
  });
  const [p1, setP1] = useState<PlayerState>({ phase: 'idle', timeMs: 0 });
  const [p2, setP2] = useState<PlayerState>({ phase: 'idle', timeMs: 0 });
  const [roundWinner, setRoundWinner] = useState<'p1' | 'p2' | 'tie' | null>(
    null
  );

  const p1Ref = useRef<PlayerState>(p1);
  p1Ref.current = p1;
  const p2Ref = useRef<PlayerState>(p2);
  p2Ref.current = p2;

  const startRef = useRef<{ p1: number; p2: number }>({ p1: 0, p2: 0 });
  const holdRef = useRef<{
    p1: ReturnType<typeof setTimeout> | null;
    p2: ReturnType<typeof setTimeout> | null;
  }>({ p1: null, p2: null });
  const scoredRoundRef = useRef<boolean>(false);

  const clearTimers = useCallback(() => {
    if (holdRef.current.p1) {
      clearTimeout(holdRef.current.p1);
      holdRef.current.p1 = null;
    }
    if (holdRef.current.p2) {
      clearTimeout(holdRef.current.p2);
      holdRef.current.p2 = null;
    }
  }, []);

  useEffect(() => {
    if (open) {
      clearTimers();
      scoredRoundRef.current = false;
      setScramble(generateScramble(event));
      setP1({ phase: 'idle', timeMs: 0 });
      setP2({ phase: 'idle', timeMs: 0 });
      setRoundWinner(null);
    }
    return () => clearTimers();
  }, [open, event, clearTimers]);

  // Evaluate winner once both players finish a round
  useEffect(() => {
    if (
      p1.phase === 'finished' &&
      p2.phase === 'finished' &&
      !scoredRoundRef.current
    ) {
      scoredRoundRef.current = true;
      if (p1.timeMs < p2.timeMs) {
        setRoundWinner('p1');
        setScores((s) => ({ ...s, p1: s.p1 + 1 }));
      } else if (p2.timeMs < p1.timeMs) {
        setRoundWinner('p2');
        setScores((s) => ({ ...s, p2: s.p2 + 1 }));
      } else {
        setRoundWinner('tie');
      }
    }
  }, [p1.phase, p1.timeMs, p2.phase, p2.timeMs]);

  const handleNextRound = () => {
    clearTimers();
    scoredRoundRef.current = false;
    setScramble(generateScramble(event));
    setP1({ phase: 'idle', timeMs: 0 });
    setP2({ phase: 'idle', timeMs: 0 });
    setRoundWinner(null);
  };

  const handlePlayerDown = (player: 'p1' | 'p2') => {
    const state = player === 'p1' ? p1Ref.current : p2Ref.current;
    const setState = player === 'p1' ? setP1 : setP2;

    if (state.phase === 'running') {
      const elapsed = Math.max(
        10,
        Math.round(performance.now() - startRef.current[player])
      );
      triggerHaptic('stop', hapticsEnabled);
      setState({ phase: 'finished', timeMs: elapsed });
      return;
    }

    if (state.phase === 'idle') {
      setState({ phase: 'holding', timeMs: 0 });
      if (holdRef.current[player]) clearTimeout(holdRef.current[player]!);
      holdRef.current[player] = setTimeout(() => {
        triggerHaptic('ready', hapticsEnabled);
        setState({ phase: 'ready', timeMs: 0 });
      }, HOLD_DELAY_MS);
    }
  };

  const handlePlayerUp = (player: 'p1' | 'p2') => {
    const state = player === 'p1' ? p1Ref.current : p2Ref.current;
    const setState = player === 'p1' ? setP1 : setP2;

    if (state.phase === 'holding') {
      if (holdRef.current[player]) {
        clearTimeout(holdRef.current[player]!);
        holdRef.current[player] = null;
      }
      setState({ phase: 'idle', timeMs: 0 });
      return;
    }

    if (state.phase === 'ready') {
      startRef.current[player] = performance.now();
      setState({ phase: 'running', timeMs: 0 });
    }
  };

  if (!open) return null;

  const getColor = (phase: PlayerPhase, isWinner: boolean) => {
    if (isWinner) return '#fde68a';
    if (phase === 'holding') return '#fda4af';
    if (phase === 'ready') return '#6ee7b7';
    return accentColor;
  };

  const getLabel = (state: PlayerState) => {
    if (state.phase === 'running') return 'Resolvendo...';
    if (state.phase === 'finished') return formatTimeMs(state.timeMs);
    return '0.00';
  };

  const diffMs =
    roundWinner && roundWinner !== 'tie'
      ? Math.abs(p1.timeMs - p2.timeMs)
      : 0;

  return (
    <div
      data-testid="duel-mode-overlay"
      className="fixed inset-0 z-50 tagda-aurora-bg flex flex-col justify-between max-w-md mx-auto select-none overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
    >
      {/* PLAYER 1 HALF (Rotated 180° to face opponent across the phone) */}
      <div
        data-testid="duel-p1-zone"
        onPointerDown={() => handlePlayerDown('p1')}
        onPointerUp={() => handlePlayerUp('p1')}
        onPointerCancel={() => handlePlayerUp('p1')}
        className="flex-1 rotate-180 flex flex-col items-center justify-center p-4 cursor-pointer touch-none relative"
      >
        <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45 mb-2">
          JOGADOR 1 · {scores.p1} pts
        </div>
        {roundWinner === 'p1' && (
          <div className="mb-1.5 px-2.5 py-0.5 rounded-full bg-amber-300/20 border border-amber-300/40 text-amber-200 text-[10px] font-mono font-bold">
            ★ Vencedor (-{formatTimeMs(diffMs)})
          </div>
        )}
        <div
          data-testid="duel-p1-display"
          style={{ color: getColor(p1.phase, roundWinner === 'p1') }}
          className={`font-mono font-bold tabular-nums transition-transform duration-150 ${
            p1.phase === 'running'
              ? 'text-2xl animate-pulse'
              : 'text-6xl'
          } ${p1.phase === 'ready' ? 'scale-105' : ''}`}
        >
          {getLabel(p1)}
        </div>
        <p className="mt-2 text-[11px] text-white/40 font-mono">
          {p1.phase === 'idle'
            ? 'segure para armar'
            : p1.phase === 'ready'
            ? 'solte para iniciar!'
            : p1.phase === 'running'
            ? 'toque para parar'
            : 'aguardando...'}
        </p>
      </div>

      {/* CENTER SHARED SCRAMBLE & SCORE DIVIDER */}
      <div className="px-4 py-2.5 bg-slate-950/75 backdrop-blur-xl border-y border-white/[0.12] space-y-2 z-10">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-white/60">
            ⚔️ DUELO 1v1 · {EVENT_LABELS[event]}
          </span>
          <div className="flex items-center gap-2">
            <span
              data-testid="duel-score"
              className="px-2 py-0.5 rounded-full bg-white/[0.08] text-white font-bold"
            >
              {scores.p1} × {scores.p2}
            </span>
            <button
              type="button"
              onClick={handleNextRound}
              className="tap-press px-2.5 py-0.5 rounded-full bg-white/[0.1] hover:bg-white/[0.18] text-white font-semibold"
            >
              Nova rodada
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Sair do Duelo"
              className="tap-press px-2 py-0.5 rounded-full bg-red-400/15 text-red-200 hover:bg-red-400/25"
            >
              Sair
            </button>
          </div>
        </div>
        <div
          data-testid="duel-scramble"
          className="text-center font-mono text-xs text-white/90 leading-snug select-text"
        >
          {scramble}
        </div>
      </div>

      {/* PLAYER 2 HALF (Normal orientation) */}
      <div
        data-testid="duel-p2-zone"
        onPointerDown={() => handlePlayerDown('p2')}
        onPointerUp={() => handlePlayerUp('p2')}
        onPointerCancel={() => handlePlayerUp('p2')}
        className="flex-1 flex flex-col items-center justify-center p-4 cursor-pointer touch-none relative"
      >
        <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45 mb-2">
          JOGADOR 2 · {scores.p2} pts
        </div>
        {roundWinner === 'p2' && (
          <div className="mb-1.5 px-2.5 py-0.5 rounded-full bg-amber-300/20 border border-amber-300/40 text-amber-200 text-[10px] font-mono font-bold">
            ★ Vencedor (-{formatTimeMs(diffMs)})
          </div>
        )}
        <div
          data-testid="duel-p2-display"
          style={{ color: getColor(p2.phase, roundWinner === 'p2') }}
          className={`font-mono font-bold tabular-nums transition-transform duration-150 ${
            p2.phase === 'running'
              ? 'text-2xl animate-pulse'
              : 'text-6xl'
          } ${p2.phase === 'ready' ? 'scale-105' : ''}`}
        >
          {getLabel(p2)}
        </div>
        <p className="mt-2 text-[11px] text-white/40 font-mono">
          {p2.phase === 'idle'
            ? 'segure para armar'
            : p2.phase === 'ready'
            ? 'solte para iniciar!'
            : p2.phase === 'running'
            ? 'toque para parar'
            : 'aguardando...'}
        </p>
      </div>
    </div>
  );
}
