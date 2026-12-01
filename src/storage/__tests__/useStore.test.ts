import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useStore, STORAGE_KEY } from '../useStore';

describe('useStore localStorage persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with default Principal session and pt-BR defaults including 15s inspection enabled', () => {
    const { result } = renderHook(() => useStore());
    expect(result.current.state.selectedEvent).toBe('3x3');
    expect(result.current.activeSession.name).toBe('Principal');
    expect(result.current.activeSession.solves).toEqual([]);
    expect(result.current.state.settings.glowEnabled).toBe(true);
    expect(result.current.state.settings.inspectionEnabled).toBe(true);
    expect(result.current.state.settings.zenMode).toBe(false);
  });

  it('falls back cleanly when localStorage has corrupted JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{broken_json:');
    const { result } = renderHook(() => useStore());
    expect(result.current.activeSession.name).toBe('Principal');
  });

  it('sanitizes partial or malformed valid JSON in localStorage and still persists subsequent solves', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        selectedEvent: 'invalid_event',
        sessions: [null, { id: 'bad', name: 'Bad', event: '3x3', solves: null }],
        settings: true,
        activeSessionByEvent: null,
      })
    );

    const { result } = renderHook(() => useStore());
    expect(result.current.state.selectedEvent).toBe('3x3');
    expect(Array.isArray(result.current.activeSession.solves)).toBe(true);

    act(() => {
      result.current.addSolve(9870, null, "R U R'");
    });
    expect(result.current.activeSession.solves).toHaveLength(1);
    expect(result.current.activeSession.solves[0].timeMs).toBe(9870);
  });

  it('adds solves, toggles +2/DNF penalties, deletes solves, and creates sessions', () => {
    const { result } = renderHook(() => useStore());

    act(() => {
      result.current.addSolve(11420, null, "R U R' U'");
    });

    expect(result.current.activeSession.solves).toHaveLength(1);
    const solveId = result.current.activeSession.solves[0].id;

    act(() => {
      result.current.togglePenalty(solveId, '+2');
    });
    expect(result.current.activeSession.solves[0].penalty).toBe('+2');

    act(() => {
      result.current.togglePenalty(solveId, '+2');
    });
    expect(result.current.activeSession.solves[0].penalty).toBeNull();

    act(() => {
      result.current.deleteSolve(solveId);
    });
    expect(result.current.activeSession.solves).toHaveLength(0);

    act(() => {
      result.current.createSession('Treino F2L', '4x4');
    });
    expect(result.current.activeSession.name).toBe('Treino F2L');
    expect(result.current.activeSession.event).toBe('4x4');
    expect(result.current.state.selectedEvent).toBe('4x4');

    // User can change the chosen cube of the active session
    act(() => {
      result.current.setEvent('2x2');
    });
    expect(result.current.activeSession.event).toBe('2x2');
    expect(result.current.state.selectedEvent).toBe('2x2');
  });

  it('renames, clears solves of, and deletes sessions safely without deleting the last session', () => {
    const { result } = renderHook(() => useStore());

    // Add solves and rename active session
    act(() => {
      result.current.addSolve(10100, null, "R U R'");
      result.current.addSolve(12300, null, "F R U'");
      result.current.renameSession('3x3-default', 'Campeonato 3x3');
    });
    expect(result.current.activeSession.name).toBe('Campeonato 3x3');
    expect(result.current.activeSession.solves).toHaveLength(2);

    // Clear all solves in the session
    act(() => {
      result.current.clearSessionSolves('3x3-default');
    });
    expect(result.current.activeSession.solves).toHaveLength(0);

    // Delete the active session -> falls back to the first remaining session
    const initialCount = result.current.allSessions.length;
    act(() => {
      result.current.deleteSession('3x3-default');
    });
    expect(result.current.allSessions).toHaveLength(initialCount - 1);
    expect(result.current.activeSession.id).not.toBe('3x3-default');

    // Deleting down to the last remaining session must keep at least 1 session
    while (result.current.allSessions.length > 1) {
      const targetId = result.current.allSessions[0].id;
      act(() => {
        result.current.deleteSession(targetId);
      });
    }
    expect(result.current.allSessions).toHaveLength(1);
    const lastId = result.current.allSessions[0].id;
    act(() => {
      result.current.deleteSession(lastId);
    });
    expect(result.current.allSessions).toHaveLength(1);
    expect(result.current.activeSession.id).toBe(lastId);
  });
});
