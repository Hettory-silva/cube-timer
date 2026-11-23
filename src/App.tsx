import React, { useState, useCallback, useMemo } from 'react';
import { CubeEvent, generateScramble } from './core/scramble';
import {
  calculateAoN,
  calculateSessionStats,
  formatTimeMs,
  getEffectiveTimeMs,
  Penalty,
  SolveRecord,
} from './core/stats';
import { THEME_PRESETS, useStore } from './storage/useStore';
import { useTimer } from './hooks/useTimer';
import { TopBar } from './components/TopBar';
import { RecordCelebration, TimerStage } from './components/TimerStage';
import { BottomSheet } from './components/BottomSheet';

interface ScrambleHistoryState {
  list: string[];
  index: number;
}

export default function App() {
  const {
    state,
    activeSession,
    allSessions,
    setEvent,
    selectSession,
    createSession,
    addSolve,
    togglePenalty,
    deleteSolve,
    updateSettings,
  } = useStore();

  const [historyByEvent, setHistoryByEvent] = useState<
    Record<CubeEvent, ScrambleHistoryState>
  >(() => ({
    '3x3': { list: [generateScramble('3x3')], index: 0 },
    '2x2': { list: [generateScramble('2x2')], index: 0 },
    '4x4': { list: [generateScramble('4x4')], index: 0 },
    pyra: { list: [generateScramble('pyra')], index: 0 },
  }));

  const [celebration, setCelebration] = useState<RecordCelebration | null>(
    null
  );

  const currentHistory = historyByEvent[state.selectedEvent];
  const scramble = currentHistory.list[currentHistory.index];

  const handleNextScramble = useCallback(
    (ev: CubeEvent = state.selectedEvent) => {
      setHistoryByEvent((prev) => {
        const entry = prev[ev];
        if (entry.index < entry.list.length - 1) {
          return {
            ...prev,
            [ev]: { ...entry, index: entry.index + 1 },
          };
        }
        const nextList = [...entry.list, generateScramble(ev)];
        return {
          ...prev,
          [ev]: { list: nextList, index: nextList.length - 1 },
        };
      });
    },
    [state.selectedEvent]
  );

  const handlePrevScramble = useCallback(() => {
    const ev = state.selectedEvent;
    setHistoryByEvent((prev) => {
      const entry = prev[ev];
      if (entry.index <= 0) return prev;
      return {
        ...prev,
        [ev]: { ...entry, index: entry.index - 1 },
      };
    });
  }, [state.selectedEvent]);

  const handleLoadScramble = useCallback(
    (customScramble: string) => {
      const ev = state.selectedEvent;
      setHistoryByEvent((prev) => {
        const entry = prev[ev];
        const nextList = [...entry.list, customScramble];
        return {
          ...prev,
          [ev]: { list: nextList, index: nextList.length - 1 },
        };
      });
    },
    [state.selectedEvent]
  );

  const handleSolveComplete = useCallback(
    (timeMs: number, penalty: Penalty) => {
      const existingSolves = activeSession.solves;
      const prevBestMs = existingSolves.reduce((min, s) => {
        const eff = getEffectiveTimeMs(s);
        return eff < min ? eff : min;
      }, Infinity);

      const newSolveTemp: SolveRecord = {
        id: 'temp',
        event: state.selectedEvent,
        timeMs,
        penalty,
        scramble,
        createdAt: Date.now(),
      };
      const newEffMs = getEffectiveTimeMs(newSolveTemp);
      const isSinglePb = Number.isFinite(newEffMs) && newEffMs < prevBestMs;

      // Check if new Ao5 beats all prior Ao5 windows in this session
      let prevBestAo5 = Infinity;
      for (let i = 0; i <= existingSolves.length - 5; i++) {
        const ao = calculateAoN(existingSolves.slice(i), 5);
        if (typeof ao === 'number' && ao < prevBestAo5) {
          prevBestAo5 = ao;
        }
      }
      const nextSolves = [newSolveTemp, ...existingSolves];
      const newAo5 = calculateAoN(nextSolves, 5);
      const isAo5Pb = typeof newAo5 === 'number' && newAo5 < prevBestAo5;

      if (isSinglePb || isAo5Pb) {
        setCelebration({
          isSinglePb,
          isAo5Pb,
          timeText: formatTimeMs(timeMs, penalty),
        });
      } else {
        setCelebration(null);
      }

      addSolve(timeMs, penalty, scramble);
      handleNextScramble(state.selectedEvent);
    },
    [activeSession.solves, addSolve, handleNextScramble, scramble, state.selectedEvent]
  );

  const timer = useTimer({
    inspectionEnabled: state.settings.inspectionEnabled,
    onSolveComplete: handleSolveComplete,
  });

  const handleSelectEvent = useCallback(
    (event: CubeEvent) => {
      setCelebration(null);
      setEvent(event);
      timer.resetToIdle();
    },
    [setEvent, timer]
  );

  const handleSelectSession = useCallback(
    (sessionId: string) => {
      setCelebration(null);
      selectSession(sessionId);
      timer.resetToIdle();
    },
    [selectSession, timer]
  );

  const handleCreateSession = useCallback(
    (name: string, chosenEvent: CubeEvent) => {
      setCelebration(null);
      createSession(name, chosenEvent);
      timer.resetToIdle();
    },
    [createSession, timer]
  );

  const stats = useMemo(
    () => calculateSessionStats(activeSession.solves),
    [activeSession.solves]
  );

  const activeTheme =
    THEME_PRESETS[state.settings.themeId] || THEME_PRESETS.obsidian;

  return (
    <div
      data-testid="app-root"
      data-theme={activeTheme.id}
      style={{
        backgroundColor: activeTheme.bg,
        color: activeTheme.textPrimary,
      }}
      className="h-[100dvh] w-full max-w-[430px] mx-auto flex flex-col justify-between overflow-hidden select-none transition-colors duration-200 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:border-x sm:border-white/[0.07]"
    >
      <TopBar
        selectedEvent={state.selectedEvent}
        sessions={allSessions}
        activeSession={activeSession}
        settings={state.settings}
        onSelectEvent={handleSelectEvent}
        onSelectSession={handleSelectSession}
        onCreateSession={handleCreateSession}
        onUpdateSettings={updateSettings}
      />

      <TimerStage
        event={state.selectedEvent}
        scramble={scramble}
        scrambleIndex={currentHistory.index}
        scrambleTotal={currentHistory.list.length}
        canPrevScramble={currentHistory.index > 0}
        phase={timer.phase}
        displayMs={timer.displayMs}
        isInspecting={timer.isInspecting}
        inspectionRemainingSec={timer.inspectionRemainingSec}
        inspectionWarning={timer.inspectionWarning}
        lastPenalty={timer.lastPenalty}
        stats={stats}
        celebration={celebration}
        accentColor={state.settings.accentColor}
        glowEnabled={state.settings.glowEnabled}
        inspectionEnabled={state.settings.inspectionEnabled}
        zenMode={state.settings.zenMode}
        onPrevScramble={handlePrevScramble}
        onNextScramble={() => handleNextScramble()}
        onPointerDown={timer.handlePointerDown}
        onPointerUp={timer.handlePointerUp}
        onPointerCancel={timer.handlePointerCancel}
        onCancelInspection={timer.cancelInspection}
      />

      {!state.settings.zenMode && (
        <BottomSheet
          event={state.selectedEvent}
          scramble={scramble}
          solves={activeSession.solves}
          stats={stats}
          expanded={state.settings.sheetExpanded}
          accentColor={state.settings.accentColor}
          onToggleExpand={() =>
            updateSettings({ sheetExpanded: !state.settings.sheetExpanded })
          }
          onTogglePenalty={togglePenalty}
          onDeleteSolve={deleteSolve}
          onLoadScramble={handleLoadScramble}
          onPointerDown={timer.handlePointerDown}
          onPointerUp={timer.handlePointerUp}
          onPointerCancel={timer.handlePointerCancel}
        />
      )}
    </div>
  );
}
