import { useState, useRef, useEffect, useCallback } from 'react';
import { Penalty } from '../core/stats';
import { playWcaAudioCue, triggerHaptic } from '../utils/feedback';

export type TimerPhase =
  | 'idle'
  | 'holding'
  | 'ready'
  | 'inspection'
  | 'running'
  | 'stopped';

export type InspectionWarning = 'none' | '8s' | '12s' | 'plus2' | 'dnf';

export const HOLD_DELAY_MS = 300;
export const INSPECTION_LIMIT_MS = 15000;
export const INSPECTION_PLUS2_MS = 17000;
export const WARN_8S_MS = 8000;
export const WARN_12S_MS = 12000;

export const SPLIT_LABELS = ['Cruz', 'F2L', 'OLL', 'PLL'] as const;

interface UseTimerOptions {
  inspectionEnabled: boolean;
  hapticsEnabled?: boolean;
  soundEnabled?: boolean;
  twoHandMode?: boolean;
  splitCount?: number;
  disabled?: boolean;
  onSolveComplete: (timeMs: number, penalty: Penalty, splitsMs?: number[]) => void;
}

export function useTimer({
  inspectionEnabled,
  hapticsEnabled = false,
  soundEnabled = false,
  twoHandMode = false,
  splitCount = 1,
  disabled = false,
  onSolveComplete,
}: UseTimerOptions) {
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [displayMs, setDisplayMs] = useState<number>(0);
  const [isInspecting, setIsInspecting] = useState<boolean>(false);
  const [inspectionRemainingSec, setInspectionRemainingSec] =
    useState<number>(15);
  const [inspectionWarning, setInspectionWarning] =
    useState<InspectionWarning>('none');
  const [lastPenalty, setLastPenalty] = useState<Penalty>(null);
  const [activeTouchCount, setActiveTouchCount] = useState<number>(0);
  const [currentSplits, setCurrentSplits] = useState<number[]>([]);

  const phaseRef = useRef<TimerPhase>('idle');
  const startTimeRef = useRef<number>(0);
  const inspectionStartRef = useRef<number>(0);
  const inInspectionRef = useRef<boolean>(false);
  const queuedPenaltyRef = useRef<Penalty>(null);
  const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runRafRef = useRef<number | null>(null);
  const inspectionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const activePointersRef = useRef<Set<number>>(new Set());
  const isPointerDownRef = useRef<boolean>(false);
  const ignoreNextPointerUpRef = useRef<boolean>(false);
  const splitsRef = useRef<number[]>([]);
  const lastWarnAnnouncedRef = useRef<InspectionWarning>('none');

  const onSolveCompleteRef = useRef(onSolveComplete);
  onSolveCompleteRef.current = onSolveComplete;

  const hapticsRef = useRef(hapticsEnabled);
  hapticsRef.current = hapticsEnabled;

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const twoHandRef = useRef(twoHandMode);
  twoHandRef.current = twoHandMode;

  const splitCountRef = useRef(Math.max(1, splitCount));
  splitCountRef.current = Math.max(1, splitCount);

  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  const setPhaseSync = useCallback((next: TimerPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const setInInspectionSync = useCallback((val: boolean) => {
    inInspectionRef.current = val;
    setIsInspecting(val);
  }, []);

  const clearHoldTimeout = useCallback(() => {
    if (holdTimeoutRef.current !== null) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
  }, []);

  const clearRunLoop = useCallback(() => {
    if (runRafRef.current !== null) {
      cancelAnimationFrame(runRafRef.current);
      runRafRef.current = null;
    }
  }, []);

  const clearInspectionInterval = useCallback(() => {
    if (inspectionIntervalRef.current !== null) {
      clearInterval(inspectionIntervalRef.current);
      inspectionIntervalRef.current = null;
    }
  }, []);

  const startInspectionLoop = useCallback(() => {
    clearInspectionInterval();
    inspectionStartRef.current = performance.now();
    setInInspectionSync(true);
    queuedPenaltyRef.current = null;
    lastWarnAnnouncedRef.current = 'none';
    setDisplayMs(0);
    setInspectionRemainingSec(15);
    setInspectionWarning('none');

    inspectionIntervalRef.current = setInterval(() => {
      const elapsed = performance.now() - inspectionStartRef.current;
      const remaining = Math.max(
        0,
        Math.ceil((INSPECTION_LIMIT_MS - elapsed) / 1000)
      );
      setInspectionRemainingSec(remaining);

      if (elapsed >= INSPECTION_PLUS2_MS) {
        clearInspectionInterval();
        clearHoldTimeout();
        if (isPointerDownRef.current || activePointersRef.current.size > 0) {
          ignoreNextPointerUpRef.current = true;
        }
        setInInspectionSync(false);
        queuedPenaltyRef.current = 'DNF';
        setInspectionWarning('dnf');
        lastWarnAnnouncedRef.current = 'dnf';
        setLastPenalty('DNF');
        setDisplayMs(0);
        setPhaseSync('stopped');
        triggerHaptic('warn', hapticsRef.current);
        onSolveCompleteRef.current(0, 'DNF');
      } else if (elapsed >= INSPECTION_LIMIT_MS) {
        queuedPenaltyRef.current = '+2';
        setInspectionWarning('plus2');
        if (lastWarnAnnouncedRef.current !== 'plus2') {
          lastWarnAnnouncedRef.current = 'plus2';
          triggerHaptic('warn', hapticsRef.current);
          playWcaAudioCue('plus2', soundRef.current);
        }
      } else if (elapsed >= WARN_12S_MS) {
        setInspectionWarning('12s');
        if (lastWarnAnnouncedRef.current !== '12s') {
          lastWarnAnnouncedRef.current = '12s';
          triggerHaptic('warn', hapticsRef.current);
          playWcaAudioCue('12s', soundRef.current);
        }
      } else if (elapsed >= WARN_8S_MS) {
        setInspectionWarning('8s');
        if (lastWarnAnnouncedRef.current !== '8s') {
          lastWarnAnnouncedRef.current = '8s';
          triggerHaptic('tap', hapticsRef.current);
          playWcaAudioCue('8s', soundRef.current);
        }
      } else {
        setInspectionWarning('none');
      }
    }, 50);
  }, [
    clearHoldTimeout,
    clearInspectionInterval,
    setInInspectionSync,
    setPhaseSync,
  ]);

  const startRunningLoop = useCallback(() => {
    clearInspectionInterval();
    clearRunLoop();
    setInInspectionSync(false);
    startTimeRef.current = performance.now();
    splitsRef.current = [];
    setCurrentSplits([]);
    setDisplayMs(0);
    setLastPenalty(queuedPenaltyRef.current);
    setPhaseSync('running');

    const tick = () => {
      if (phaseRef.current !== 'running') return;
      setDisplayMs(performance.now() - startTimeRef.current);
      runRafRef.current = requestAnimationFrame(tick);
    };
    runRafRef.current = requestAnimationFrame(tick);
  }, [clearInspectionInterval, clearRunLoop, setInInspectionSync, setPhaseSync]);

  const beginHoldArming = useCallback(() => {
    setPhaseSync('holding');
    clearHoldTimeout();
    holdTimeoutRef.current = setTimeout(() => {
      setPhaseSync('ready');
      triggerHaptic('ready', hapticsRef.current);
      playWcaAudioCue('ready', soundRef.current);
    }, HOLD_DELAY_MS);
  }, [clearHoldTimeout, setPhaseSync]);

  const handlePointerDown = useCallback(
    (pointerId = 1, isKeyboard = false) => {
      if (disabledRef.current) return;

      activePointersRef.current.add(pointerId);
      setActiveTouchCount(activePointersRef.current.size);
      isPointerDownRef.current = true;
      const current = phaseRef.current;

      if (current === 'running') {
        const elapsedMs = Math.max(
          10,
          Math.round(performance.now() - startTimeRef.current)
        );

        // If multiphase splits are enabled and more phases remain, log intermediate split
        if (
          splitCountRef.current > 1 &&
          splitsRef.current.length < splitCountRef.current - 1
        ) {
          const nextSplits = [...splitsRef.current, elapsedMs];
          splitsRef.current = nextSplits;
          setCurrentSplits(nextSplits);
          ignoreNextPointerUpRef.current = true;
          triggerHaptic('split', hapticsRef.current);
          playWcaAudioCue('split', soundRef.current);
          return;
        }

        clearRunLoop();
        const penalty = queuedPenaltyRef.current;
        queuedPenaltyRef.current = null;
        setDisplayMs(elapsedMs);
        setLastPenalty(penalty);
        ignoreNextPointerUpRef.current = true;
        setPhaseSync('stopped');
        triggerHaptic('stop', hapticsRef.current);
        playWcaAudioCue('stop', soundRef.current);

        if (splitCountRef.current > 1) {
          const finalSplits = [...splitsRef.current, elapsedMs];
          splitsRef.current = finalSplits;
          setCurrentSplits(finalSplits);
          onSolveCompleteRef.current(elapsedMs, penalty, finalSplits);
        } else {
          onSolveCompleteRef.current(elapsedMs, penalty);
        }
        return;
      }

      if (current === 'idle' || current === 'stopped') {
        ignoreNextPointerUpRef.current = false;
        if (inspectionEnabled && !inInspectionRef.current) {
          return;
        }
        // In 2-hand Stackmat mode (for touch/mouse), wait until 2 fingers are down
        if (
          twoHandRef.current &&
          !isKeyboard &&
          activePointersRef.current.size < 2
        ) {
          return;
        }
        queuedPenaltyRef.current = null;
        setLastPenalty(null);
        beginHoldArming();
        return;
      }

      if (current === 'inspection') {
        ignoreNextPointerUpRef.current = false;
        if (
          twoHandRef.current &&
          !isKeyboard &&
          activePointersRef.current.size < 2
        ) {
          return;
        }
        beginHoldArming();
      }
    },
    [beginHoldArming, clearRunLoop, inspectionEnabled, setPhaseSync]
  );

  const handlePointerUp = useCallback(
    (pointerId = 1, isKeyboard = false) => {
      const hadActiveDown =
        isPointerDownRef.current || activePointersRef.current.has(pointerId);
      activePointersRef.current.delete(pointerId);
      setActiveTouchCount(activePointersRef.current.size);

      if (activePointersRef.current.size === 0) {
        isPointerDownRef.current = false;
      }

      if (ignoreNextPointerUpRef.current) {
        if (activePointersRef.current.size === 0) {
          ignoreNextPointerUpRef.current = false;
        }
        return;
      }

      if (!hadActiveDown) return;

      const current = phaseRef.current;

      if (
        (current === 'idle' || current === 'stopped') &&
        inspectionEnabled &&
        !inInspectionRef.current
      ) {
        if (activePointersRef.current.size === 0) {
          setLastPenalty(null);
          setPhaseSync('inspection');
          triggerHaptic('tap', hapticsRef.current);
          startInspectionLoop();
        }
        return;
      }

      if (current === 'holding') {
        clearHoldTimeout();
        if (inInspectionRef.current) {
          setPhaseSync('inspection');
        } else {
          setPhaseSync('idle');
        }
        return;
      }

      if (current === 'ready') {
        // In 2-hand mode, wait until both fingers release to start (or keyboard space up)
        if (
          twoHandRef.current &&
          !isKeyboard &&
          activePointersRef.current.size > 0
        ) {
          return;
        }
        clearHoldTimeout();
        startRunningLoop();
      }
    },
    [
      clearHoldTimeout,
      inspectionEnabled,
      setPhaseSync,
      startInspectionLoop,
      startRunningLoop,
    ]
  );

  const handlePointerCancel = useCallback(
    (pointerId?: number) => {
      if (typeof pointerId === 'number') {
        activePointersRef.current.delete(pointerId);
      } else {
        activePointersRef.current.clear();
      }
      setActiveTouchCount(activePointersRef.current.size);
      if (activePointersRef.current.size === 0) {
        isPointerDownRef.current = false;
        ignoreNextPointerUpRef.current = false;
      }
      const current = phaseRef.current;
      if (current === 'holding' || current === 'ready') {
        clearHoldTimeout();
        setPhaseSync(inInspectionRef.current ? 'inspection' : 'idle');
      }
    },
    [clearHoldTimeout, setPhaseSync]
  );

  const cancelInspection = useCallback(() => {
    clearInspectionInterval();
    clearHoldTimeout();
    activePointersRef.current.clear();
    setActiveTouchCount(0);
    isPointerDownRef.current = false;
    ignoreNextPointerUpRef.current = false;
    setInInspectionSync(false);
    queuedPenaltyRef.current = null;
    lastWarnAnnouncedRef.current = 'none';
    setInspectionWarning('none');
    setInspectionRemainingSec(15);
    setDisplayMs(0);
    setPhaseSync('idle');
  }, [
    clearHoldTimeout,
    clearInspectionInterval,
    setInInspectionSync,
    setPhaseSync,
  ]);

  const resetToIdle = useCallback(() => {
    clearRunLoop();
    clearInspectionInterval();
    clearHoldTimeout();
    activePointersRef.current.clear();
    setActiveTouchCount(0);
    isPointerDownRef.current = false;
    ignoreNextPointerUpRef.current = false;
    setInInspectionSync(false);
    queuedPenaltyRef.current = null;
    lastWarnAnnouncedRef.current = 'none';
    splitsRef.current = [];
    setCurrentSplits([]);
    setInspectionWarning('none');
    setLastPenalty(null);
    setDisplayMs(0);
    setPhaseSync('idle');
  }, [
    clearHoldTimeout,
    clearInspectionInterval,
    clearRunLoop,
    setInInspectionSync,
    setPhaseSync,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (disabledRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (phaseRef.current === 'running') {
        e.preventDefault();
        handlePointerDown(0, true);
        return;
      }

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handlePointerDown(0, true);
      } else if (e.code === 'Escape' && inInspectionRef.current) {
        e.preventDefault();
        cancelInspection();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (disabledRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handlePointerUp(0, true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [cancelInspection, handlePointerDown, handlePointerUp]);

  useEffect(() => {
    return () => {
      clearHoldTimeout();
      clearRunLoop();
      clearInspectionInterval();
    };
  }, [clearHoldTimeout, clearInspectionInterval, clearRunLoop]);

  return {
    phase,
    displayMs,
    isInspecting,
    inspectionRemainingSec,
    inspectionWarning,
    lastPenalty,
    activeTouchCount,
    currentSplits,
    handlePointerDown,
    handlePointerUp,
    handlePointerCancel,
    cancelInspection,
    resetToIdle,
  };
}
