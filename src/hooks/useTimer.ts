import { useState, useRef, useEffect, useCallback } from 'react';
import { Penalty } from '../core/stats';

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

interface UseTimerOptions {
  inspectionEnabled: boolean;
  onSolveComplete: (timeMs: number, penalty: Penalty) => void;
}

export function useTimer({
  inspectionEnabled,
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
  const isPointerDownRef = useRef<boolean>(false);
  const ignoreNextPointerUpRef = useRef<boolean>(false);

  const onSolveCompleteRef = useRef(onSolveComplete);
  onSolveCompleteRef.current = onSolveComplete;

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
        if (isPointerDownRef.current) {
          ignoreNextPointerUpRef.current = true;
        }
        setInInspectionSync(false);
        queuedPenaltyRef.current = 'DNF';
        setInspectionWarning('dnf');
        setLastPenalty('DNF');
        setDisplayMs(0);
        setPhaseSync('stopped');
        onSolveCompleteRef.current(0, 'DNF');
      } else if (elapsed >= INSPECTION_LIMIT_MS) {
        queuedPenaltyRef.current = '+2';
        setInspectionWarning('plus2');
      } else if (elapsed >= WARN_12S_MS) {
        setInspectionWarning('12s');
      } else if (elapsed >= WARN_8S_MS) {
        setInspectionWarning('8s');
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

  const handlePointerDown = useCallback(() => {
    isPointerDownRef.current = true;
    const current = phaseRef.current;

    if (current === 'running') {
      clearRunLoop();
      const finalMs = Math.max(
        10,
        Math.round(performance.now() - startTimeRef.current)
      );
      const penalty = queuedPenaltyRef.current;
      queuedPenaltyRef.current = null;
      setDisplayMs(finalMs);
      setLastPenalty(penalty);
      ignoreNextPointerUpRef.current = true;
      setPhaseSync('stopped');
      onSolveCompleteRef.current(finalMs, penalty);
      return;
    }

    if (current === 'idle' || current === 'stopped') {
      ignoreNextPointerUpRef.current = false;
      if (inspectionEnabled && !inInspectionRef.current) {
        return;
      }
      queuedPenaltyRef.current = null;
      setLastPenalty(null);
      setPhaseSync('holding');
      clearHoldTimeout();
      holdTimeoutRef.current = setTimeout(() => {
        setPhaseSync('ready');
      }, HOLD_DELAY_MS);
      return;
    }

    if (current === 'inspection') {
      ignoreNextPointerUpRef.current = false;
      setPhaseSync('holding');
      clearHoldTimeout();
      holdTimeoutRef.current = setTimeout(() => {
        setPhaseSync('ready');
      }, HOLD_DELAY_MS);
    }
  }, [clearHoldTimeout, clearRunLoop, inspectionEnabled, setPhaseSync]);

  const handlePointerUp = useCallback(() => {
    const hadActiveDown = isPointerDownRef.current;
    isPointerDownRef.current = false;

    if (ignoreNextPointerUpRef.current) {
      ignoreNextPointerUpRef.current = false;
      return;
    }

    if (!hadActiveDown) return;

    const current = phaseRef.current;

    if (
      (current === 'idle' || current === 'stopped') &&
      inspectionEnabled &&
      !inInspectionRef.current
    ) {
      setLastPenalty(null);
      setPhaseSync('inspection');
      startInspectionLoop();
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
      clearHoldTimeout();
      startRunningLoop();
    }
  }, [
    clearHoldTimeout,
    inspectionEnabled,
    setPhaseSync,
    startInspectionLoop,
    startRunningLoop,
  ]);

  const handlePointerCancel = useCallback(() => {
    isPointerDownRef.current = false;
    ignoreNextPointerUpRef.current = false;
    const current = phaseRef.current;
    if (current === 'holding' || current === 'ready') {
      clearHoldTimeout();
      setPhaseSync(inInspectionRef.current ? 'inspection' : 'idle');
    }
  }, [clearHoldTimeout, setPhaseSync]);

  const cancelInspection = useCallback(() => {
    clearInspectionInterval();
    clearHoldTimeout();
    isPointerDownRef.current = false;
    ignoreNextPointerUpRef.current = false;
    setInInspectionSync(false);
    queuedPenaltyRef.current = null;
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
    isPointerDownRef.current = false;
    ignoreNextPointerUpRef.current = false;
    setInInspectionSync(false);
    queuedPenaltyRef.current = null;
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
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (phaseRef.current === 'running') {
        e.preventDefault();
        handlePointerDown();
        return;
      }

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handlePointerDown();
      } else if (e.code === 'Escape' && inInspectionRef.current) {
        e.preventDefault();
        cancelInspection();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handlePointerUp();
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
    handlePointerDown,
    handlePointerUp,
    handlePointerCancel,
    cancelInspection,
    resetToIdle,
  };
}
