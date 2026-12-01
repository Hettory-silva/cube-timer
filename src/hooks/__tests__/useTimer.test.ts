import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTimer } from '../useTimer';

describe('useTimer WCA state machine hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('cancels back to idle on short tap (<300ms) when inspection is disabled', () => {
    const onSolveComplete = vi.fn();
    const { result } = renderHook(() =>
      useTimer({ inspectionEnabled: false, onSolveComplete })
    );

    expect(result.current.phase).toBe('idle');

    act(() => {
      result.current.handlePointerDown();
    });
    expect(result.current.phase).toBe('holding');

    act(() => {
      vi.advanceTimersByTime(150);
      result.current.handlePointerUp();
    });
    expect(result.current.phase).toBe('idle');
    expect(onSolveComplete).not.toHaveBeenCalled();
  });

  it('arms after 300ms hold, starts on release, and stops on next pointer down', () => {
    const onSolveComplete = vi.fn();
    const { result } = renderHook(() =>
      useTimer({ inspectionEnabled: false, onSolveComplete })
    );

    act(() => {
      result.current.handlePointerDown();
    });
    expect(result.current.phase).toBe('holding');

    act(() => {
      vi.advanceTimersByTime(310);
    });
    expect(result.current.phase).toBe('ready');

    act(() => {
      result.current.handlePointerUp();
    });
    expect(result.current.phase).toBe('running');

    act(() => {
      vi.advanceTimersByTime(2450);
      result.current.handlePointerDown();
    });
    expect(result.current.phase).toBe('stopped');
    expect(onSolveComplete).toHaveBeenCalledTimes(1);
    const [timeMs, penalty] = onSolveComplete.mock.calls[0];
    expect(timeMs).toBeGreaterThanOrEqual(2400);
    expect(penalty).toBeNull();
  });

  it('supports 15s inspection with 8s and 12s visual warnings, +2 at 15-17s, and cancelInspection', () => {
    const onSolveComplete = vi.fn();
    const { result } = renderHook(() =>
      useTimer({ inspectionEnabled: true, onSolveComplete })
    );

    // First tap + release starts inspection
    act(() => {
      result.current.handlePointerDown();
      result.current.handlePointerUp();
    });
    expect(result.current.phase).toBe('inspection');
    expect(result.current.inspectionWarning).toBe('none');

    // Advance 8s -> 8s warning
    act(() => {
      vi.advanceTimersByTime(8100);
    });
    expect(result.current.inspectionWarning).toBe('8s');

    // Advance 4s more (12s total) -> 12s warning
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(result.current.inspectionWarning).toBe('12s');

    // Advance 3.5s more (15.5s total) -> plus2 warning
    act(() => {
      vi.advanceTimersByTime(3500);
    });
    expect(result.current.inspectionWarning).toBe('plus2');

    // Hold 300ms and release to start solve with +2 penalty queued
    act(() => {
      result.current.handlePointerDown();
      vi.advanceTimersByTime(310);
    });
    expect(result.current.phase).toBe('ready');

    act(() => {
      result.current.handlePointerUp();
    });
    expect(result.current.phase).toBe('running');

    act(() => {
      vi.advanceTimersByTime(1000);
      result.current.handlePointerDown();
    });
    expect(result.current.phase).toBe('stopped');
    expect(onSolveComplete).toHaveBeenCalledWith(expect.any(Number), '+2');
  });

  it('auto-records DNF when inspection exceeds 17s and supports cancelInspection', () => {
    const onSolveComplete = vi.fn();
    const { result } = renderHook(() =>
      useTimer({ inspectionEnabled: true, onSolveComplete })
    );

    act(() => {
      result.current.handlePointerDown();
      result.current.handlePointerUp();
    });
    expect(result.current.phase).toBe('inspection');

    act(() => {
      result.current.cancelInspection();
    });
    expect(result.current.phase).toBe('idle');
    expect(onSolveComplete).not.toHaveBeenCalled();

    // Start inspection again and let it exceed 17s
    act(() => {
      result.current.handlePointerDown();
      result.current.handlePointerUp();
    });
    act(() => {
      vi.advanceTimersByTime(17200);
    });
    expect(result.current.phase).toBe('stopped');
    expect(result.current.lastPenalty).toBe('DNF');
    expect(onSolveComplete).toHaveBeenCalledTimes(1);
    expect(onSolveComplete).toHaveBeenCalledWith(0, 'DNF');
  });

  it('keeps phase stopped with DNF when pointer is held across 17s auto-DNF and released later, and handles pointerCancel', () => {
    const onSolveComplete = vi.fn();
    const { result } = renderHook(() =>
      useTimer({ inspectionEnabled: true, onSolveComplete })
    );

    // Start inspection
    act(() => {
      result.current.handlePointerDown();
      result.current.handlePointerUp();
    });
    expect(result.current.phase).toBe('inspection');
    expect(result.current.isInspecting).toBe(true);

    // Hold at 16.8s
    act(() => {
      vi.advanceTimersByTime(16800);
      result.current.handlePointerDown();
    });
    expect(result.current.phase).toBe('holding');

    // Cross 17s while still holding -> auto-DNF
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current.phase).toBe('stopped');
    expect(result.current.lastPenalty).toBe('DNF');
    expect(onSolveComplete).toHaveBeenCalledTimes(1);

    // Releasing finger after 17s auto-DNF must NOT start a new inspection or clear DNF
    act(() => {
      result.current.handlePointerUp();
    });
    expect(result.current.phase).toBe('stopped');
    expect(result.current.lastPenalty).toBe('DNF');

    // Test handlePointerCancel during a normal hold
    act(() => {
      result.current.resetToIdle();
      result.current.handlePointerDown();
      result.current.handlePointerUp(); // enter inspection
      result.current.handlePointerDown(); // holding inside inspection
    });
    expect(result.current.phase).toBe('holding');
    act(() => {
      result.current.handlePointerCancel();
    });
    expect(result.current.phase).toBe('inspection');
  });

  it('requires two simultaneous touches to arm in Two-Hand Stackmat mode and starts when both release', () => {
    const onSolveComplete = vi.fn();
    const { result } = renderHook(() =>
      useTimer({
        inspectionEnabled: false,
        twoHandMode: true,
        onSolveComplete,
      })
    );

    // Single finger down -> stays idle (does not arm yet)
    act(() => {
      result.current.handlePointerDown(1);
    });
    expect(result.current.phase).toBe('idle');
    expect(result.current.activeTouchCount).toBe(1);

    // Second finger down -> begins holding
    act(() => {
      result.current.handlePointerDown(2);
    });
    expect(result.current.phase).toBe('holding');
    expect(result.current.activeTouchCount).toBe(2);

    // Hold 310ms -> ready
    act(() => {
      vi.advanceTimersByTime(310);
    });
    expect(result.current.phase).toBe('ready');

    // Release first finger -> waits for second finger
    act(() => {
      result.current.handlePointerUp(1);
    });
    expect(result.current.phase).toBe('ready');

    // Release second finger -> running!
    act(() => {
      result.current.handlePointerUp(2);
    });
    expect(result.current.phase).toBe('running');

    // Single touch stops immediately
    act(() => {
      vi.advanceTimersByTime(1500);
      result.current.handlePointerDown(3);
    });
    expect(result.current.phase).toBe('stopped');
    expect(onSolveComplete).toHaveBeenCalledTimes(1);
  });

  it('records 4-phase splits (Cross, F2L, OLL, PLL) before stopping when splitCount is 4', () => {
    const onSolveComplete = vi.fn();
    const { result } = renderHook(() =>
      useTimer({
        inspectionEnabled: false,
        splitCount: 4,
        onSolveComplete,
      })
    );

    act(() => {
      result.current.handlePointerDown(1);
      vi.advanceTimersByTime(310);
      result.current.handlePointerUp(1);
    });
    expect(result.current.phase).toBe('running');

    // Tap 1 -> Cross split at 1000ms
    act(() => {
      vi.advanceTimersByTime(1000);
      result.current.handlePointerDown(1);
      result.current.handlePointerUp(1);
    });
    expect(result.current.phase).toBe('running');
    expect(result.current.currentSplits).toHaveLength(1);

    // Tap 2 -> F2L split at 2500ms
    act(() => {
      vi.advanceTimersByTime(1500);
      result.current.handlePointerDown(1);
      result.current.handlePointerUp(1);
    });
    expect(result.current.phase).toBe('running');
    expect(result.current.currentSplits).toHaveLength(2);

    // Tap 3 -> OLL split at 3500ms
    act(() => {
      vi.advanceTimersByTime(1000);
      result.current.handlePointerDown(1);
      result.current.handlePointerUp(1);
    });
    expect(result.current.phase).toBe('running');
    expect(result.current.currentSplits).toHaveLength(3);

    // Tap 4 -> PLL finishes the solve at 4500ms
    act(() => {
      vi.advanceTimersByTime(1000);
      result.current.handlePointerDown(1);
    });
    expect(result.current.phase).toBe('stopped');
    expect(onSolveComplete).toHaveBeenCalledTimes(1);
    const [totalMs, penalty, splitsMs] = onSolveComplete.mock.calls[0];
    expect(totalMs).toBeGreaterThanOrEqual(4450);
    expect(penalty).toBeNull();
    expect(splitsMs).toHaveLength(4);
  });
});
