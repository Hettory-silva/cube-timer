import React, { useState, useCallback, useMemo } from 'react';
import { ALL_EVENTS, CubeEvent, generateScramble } from './core/scramble';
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
import { useWakeLock } from './utils/feedback';
import { TopBar } from './components/TopBar';
import { RecordCelebration, TimerStage } from './components/TimerStage';
import { BottomSheet } from './components/BottomSheet';
import { TrainerModal } from './components/TrainerModal';
import { DuelMode } from './components/DuelMode';

interface ScrambleHistoryState {
  list: string[];
  index: number;
}

function buildInitialHistory(): Record<CubeEvent, ScrambleHistoryState> {
  const map = {} as Record<CubeEvent, ScrambleHistoryState>;
  for (const ev of ALL_EVENTS) {
    map[ev] = { list: [generateScramble(ev)], index: 0 };
  }
  return map;
}

export default function App() {
  const {
    state,
    activeSession,
    allSessions,
    customAlgorithms,
    setEvent,
    selectSession,
    createSession,
    renameSession,
    clearSessionSolves,
    deleteSession,
    addSolve,
    togglePenalty,
    deleteSolve,
    updateSettings,
    setCustomAlgorithm,
  } = useStore();

  useWakeLock(state.settings.keepAwake);

  const [historyByEvent, setHistoryByEvent] = useState<
    Record<CubeEvent, ScrambleHistoryState>
  >(() => buildInitialHistory());

  const [celebration, setCelebration] = useState<RecordCelebration | null>(
    null
  );
  const [trainerOpen, setTrainerOpen] = useState(false);
  const [duelOpen, setDuelOpen] = useState(false);
  const [trainerLabel, setTrainerLabel] = useState<string | null>(null);

  const currentHistory =
    historyByEvent[state.selectedEvent] ?? historyByEvent['3x3'];
  const scramble = currentHistory.list[currentHistory.index];

  const handleNextScramble = useCallback(
    (ev: CubeEvent = state.selectedEvent) => {
      setTrainerLabel(null);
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
    setTrainerLabel(null);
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
    (customScramble: string, label?: string) => {
      const ev = label ? '3x3' : state.selectedEvent;
      if (label && state.selectedEvent !== '3x3') {
        setEvent('3x3');
      }
      setTrainerLabel(label ?? null);
      setHistoryByEvent((prev) => {
        const entry = prev[ev];
        const nextList = [...entry.list, customScramble];
        return {
          ...prev,
          [ev]: { list: nextList, index: nextList.length - 1 },
        };
      });
    },
    [setEvent, state.selectedEvent]
  );

  const handleSolveComplete = useCallback(
    (timeMs: number, penalty: Penalty, splitsMs?: number[]) => {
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
        ...(splitsMs && splitsMs.length > 1 ? { splitsMs } : {}),
      };
      const newEffMs = getEffectiveTimeMs(newSolveTemp);
      const isSinglePb = Number.isFinite(newEffMs) && newEffMs < prevBestMs;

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

      addSolve(timeMs, penalty, scramble, splitsMs);
      handleNextScramble(state.selectedEvent);
    },
    [
      activeSession.solves,
      addSolve,
      handleNextScramble,
      scramble,
      state.selectedEvent,
    ]
  );

  const timer = useTimer({
    inspectionEnabled: state.settings.inspectionEnabled,
    hapticsEnabled: state.settings.hapticsEnabled,
    soundEnabled: state.settings.soundEnabled,
    twoHandMode: state.settings.twoHandMode,
    splitCount: state.settings.splitsEnabled ? 4 : 1,
    disabled: state.settings.manualEntry || trainerOpen || duelOpen,
    onSolveComplete: handleSolveComplete,
  });

  const handleSelectEvent = useCallback(
    (event: CubeEvent) => {
      setCelebration(null);
      setTrainerLabel(null);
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

  const handleClearSession = useCallback(
    (sessionId: string) => {
      if (sessionId === activeSession.id) {
        setCelebration(null);
        timer.resetToIdle();
      }
      clearSessionSolves(sessionId);
    },
    [activeSession.id, clearSessionSolves, timer]
  );

  const handleDeleteSession = useCallback(
    (sessionId: string) => {
      if (sessionId === activeSession.id) {
        setCelebration(null);
        timer.resetToIdle();
      }
      deleteSession(sessionId);
    },
    [activeSession.id, deleteSession, timer]
  );

  const stats = useMemo(
    () => calculateSessionStats(activeSession.solves),
    [activeSession.solves]
  );

  const activeTheme =
    THEME_PRESETS[state.settings.themeId] || THEME_PRESETS.obsidian;
  const accent = state.settings.accentColor;

  const themeVars = {
    backgroundColor: activeTheme.bg,
    backgroundImage: activeTheme.bgGradient,
    color: activeTheme.textPrimary,
    '--theme-bg': activeTheme.bg,
    '--theme-bg-gradient': activeTheme.bgGradient,
    '--theme-card-bg': activeTheme.surface,
    '--theme-menu-bg': activeTheme.menuBg,
    '--theme-scramble-bg': activeTheme.isLight
      ? 'rgba(255, 255, 255, 0.88)'
      : activeTheme.surface,
    '--theme-tile-bg': activeTheme.isLight
      ? 'rgba(15, 23, 42, 0.045)'
      : 'rgba(255, 255, 255, 0.04)',
    '--theme-pill-bg': activeTheme.isLight
      ? 'rgba(255, 255, 255, 0.78)'
      : activeTheme.surface,
    '--theme-border': activeTheme.isLight
      ? 'rgba(15, 23, 42, 0.12)'
      : `${accent}26`,
    '--theme-border-soft': activeTheme.isLight
      ? 'rgba(15, 23, 42, 0.07)'
      : 'rgba(255, 255, 255, 0.06)',
    '--theme-shadow': activeTheme.isLight
      ? 'rgba(15, 23, 42, 0.14)'
      : 'rgba(0, 0, 0, 0.65)',
    '--theme-text': activeTheme.textPrimary,
    '--theme-text-muted': activeTheme.textMuted,
    '--theme-accent': accent,
    '--theme-accent-bg': `${accent}24`,
    '--theme-accent-border': `${accent}55`,
  } as React.CSSProperties;

  return (
    <div
      data-testid="app-root"
      data-theme={activeTheme.id}
      style={themeVars}
      className="h-[100dvh] w-full max-w-md mx-auto flex flex-col justify-between overflow-hidden select-none transition-colors duration-300 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
    >
      <TopBar
        selectedEvent={state.selectedEvent}
        sessions={allSessions}
        activeSession={activeSession}
        settings={state.settings}
        onSelectEvent={handleSelectEvent}
        onSelectSession={handleSelectSession}
        onCreateSession={handleCreateSession}
        onRenameSession={renameSession}
        onClearSession={handleClearSession}
        onDeleteSession={handleDeleteSession}
        onUpdateSettings={updateSettings}
        onOpenTrainer={() => setTrainerOpen(true)}
        onOpenDuel={() => setDuelOpen(true)}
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
        activeTouchCount={timer.activeTouchCount}
        currentSplits={timer.currentSplits}
        stats={stats}
        celebration={celebration}
        accentColor={state.settings.accentColor}
        glowEnabled={state.settings.glowEnabled}
        inspectionEnabled={state.settings.inspectionEnabled}
        twoHandMode={state.settings.twoHandMode}
        manualEntry={state.settings.manualEntry}
        splitsEnabled={state.settings.splitsEnabled}
        zenMode={state.settings.zenMode}
        trainerLabel={trainerLabel}
        onPrevScramble={handlePrevScramble}
        onNextScramble={() => handleNextScramble()}
        onPointerDown={timer.handlePointerDown}
        onPointerUp={timer.handlePointerUp}
        onPointerCancel={timer.handlePointerCancel}
        onCancelInspection={timer.cancelInspection}
        onSubmitManualSolve={(ms, pen) => handleSolveComplete(ms, pen)}
        onClearTrainerLabel={() => setTrainerLabel(null)}
      />

      {!state.settings.zenMode && (
        <BottomSheet
          solves={activeSession.solves}
          stats={stats}
          expanded={state.settings.sheetExpanded}
          accentColor={state.settings.accentColor}
          goalTimeMs={state.settings.goalTimeMs}
          onToggleExpand={() =>
            updateSettings({ sheetExpanded: !state.settings.sheetExpanded })
          }
          onTogglePenalty={togglePenalty}
          onDeleteSolve={deleteSolve}
          onLoadScramble={(s) => handleLoadScramble(s)}
        />
      )}

      <TrainerModal
        open={trainerOpen}
        accentColor={state.settings.accentColor}
        customAlgorithms={customAlgorithms}
        onSaveCustomAlgorithm={setCustomAlgorithm}
        onClose={() => setTrainerOpen(false)}
        onLoadIntoTimer={(setup, label) => handleLoadScramble(setup, label)}
      />

      <DuelMode
        open={duelOpen}
        event={state.selectedEvent}
        accentColor={state.settings.accentColor}
        hapticsEnabled={state.settings.hapticsEnabled}
        onClose={() => setDuelOpen(false)}
      />
    </div>
  );
}
