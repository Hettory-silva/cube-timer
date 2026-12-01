import { useState, useEffect, useCallback, useMemo } from 'react';
import { Preferences } from '@capacitor/preferences';
import { ALL_EVENTS, CubeEvent } from '../core/scramble';
import { Penalty, SolveRecord } from '../core/stats';

export const STORAGE_KEY = 'cubetimer_v2_state';

export type AccentColor =
  | '#c4b5fd'
  | '#2dd4bf'
  | '#00f0ff'
  | '#38bdf8'
  | '#34d399'
  | '#a78bfa'
  | '#f472b6'
  | '#fb923c'
  | '#fbbf24'
  | '#fb7185'
  | '#2563eb';

export type ThemeId =
  | 'obsidian'
  | 'cyber'
  | 'amethyst'
  | 'sunset'
  | 'emerald'
  | 'frost';

export interface ThemePreset {
  id: ThemeId;
  name: string;
  bg: string;
  bgGradient: string;
  surface: string;
  menuBg: string;
  textPrimary: string;
  textMuted: string;
  defaultAccent: AccentColor;
  isLight?: boolean;
}

export const THEME_PRESETS: Record<ThemeId, ThemePreset> = {
  obsidian: {
    id: 'obsidian',
    name: 'Tagda Aurora',
    bg: '#110e24',
    bgGradient:
      'radial-gradient(ellipse 72% 54% at 58% 36%, rgba(45, 178, 158, 0.44) 0%, rgba(36, 138, 136, 0.18) 45%, transparent 74%), radial-gradient(ellipse 65% 50% at 36% 62%, rgba(88, 62, 196, 0.32) 0%, transparent 70%), radial-gradient(ellipse 80% 60% at 50% 50%, rgba(17, 14, 36, 0.4) 0%, rgba(11, 9, 24, 0.88) 100%)',
    surface: 'rgba(14, 15, 32, 0.58)',
    menuBg: 'rgba(18, 19, 40, 0.96)',
    textPrimary: '#eef2ff',
    textMuted: '#94a3b8',
    defaultAccent: '#c4b5fd',
  },
  cyber: {
    id: 'cyber',
    name: 'Cyber Neon',
    bg: '#050b14',
    bgGradient:
      'radial-gradient(ellipse 70% 52% at 55% 32%, rgba(0, 240, 255, 0.18) 0%, rgba(14, 116, 144, 0.1) 48%, transparent 75%), radial-gradient(ellipse 60% 48% at 32% 68%, rgba(56, 189, 248, 0.14) 0%, transparent 72%)',
    surface: 'rgba(6, 18, 32, 0.72)',
    menuBg: 'rgba(7, 18, 34, 0.96)',
    textPrimary: '#ecfeff',
    textMuted: '#7aa2b8',
    defaultAccent: '#00f0ff',
  },
  amethyst: {
    id: 'amethyst',
    name: 'Ametista',
    bg: '#0c0617',
    bgGradient:
      'radial-gradient(ellipse 70% 54% at 55% 34%, rgba(167, 139, 250, 0.24) 0%, rgba(109, 40, 217, 0.12) 48%, transparent 75%), radial-gradient(ellipse 62% 50% at 30% 68%, rgba(244, 114, 182, 0.14) 0%, transparent 72%)',
    surface: 'rgba(20, 10, 38, 0.72)',
    menuBg: 'rgba(22, 11, 42, 0.96)',
    textPrimary: '#f5f3ff',
    textMuted: '#9f8ec4',
    defaultAccent: '#a78bfa',
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    bg: '#13080e',
    bgGradient:
      'radial-gradient(ellipse 72% 52% at 56% 34%, rgba(251, 146, 60, 0.22) 0%, rgba(194, 65, 12, 0.11) 48%, transparent 75%), radial-gradient(ellipse 62% 48% at 34% 66%, rgba(244, 63, 94, 0.16) 0%, transparent 72%)',
    surface: 'rgba(30, 12, 22, 0.72)',
    menuBg: 'rgba(32, 13, 24, 0.96)',
    textPrimary: '#fff7ed',
    textMuted: '#b89485',
    defaultAccent: '#fb923c',
  },
  emerald: {
    id: 'emerald',
    name: 'Matrix',
    bg: '#040e09',
    bgGradient:
      'radial-gradient(ellipse 72% 52% at 55% 34%, rgba(52, 211, 153, 0.2) 0%, rgba(5, 150, 105, 0.1) 48%, transparent 75%), radial-gradient(ellipse 60% 48% at 32% 66%, rgba(45, 212, 191, 0.14) 0%, transparent 72%)',
    surface: 'rgba(6, 24, 16, 0.72)',
    menuBg: 'rgba(7, 26, 18, 0.96)',
    textPrimary: '#ecfdf5',
    textMuted: '#74a890',
    defaultAccent: '#34d399',
  },
  frost: {
    id: 'frost',
    name: 'Claro Frost',
    bg: '#f1f5f9',
    bgGradient:
      'radial-gradient(ellipse 75% 55% at 55% 28%, rgba(37, 99, 235, 0.08) 0%, transparent 70%), radial-gradient(ellipse 65% 50% at 30% 70%, rgba(14, 165, 233, 0.07) 0%, transparent 70%)',
    surface: 'rgba(255, 255, 255, 0.85)',
    menuBg: 'rgba(255, 255, 255, 0.96)',
    textPrimary: '#0f172a',
    textMuted: '#475569',
    defaultAccent: '#2563eb',
    isLight: true,
  },
};

export interface AppearanceSettings {
  themeId: ThemeId;
  accentColor: AccentColor;
  glowEnabled: boolean;
  inspectionEnabled: boolean;
  zenMode: boolean;
  sheetExpanded: boolean;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  keepAwake: boolean;
  twoHandMode: boolean;
  manualEntry: boolean;
  splitsEnabled: boolean;
  goalTimeMs: number | null;
}

export interface SessionData {
  id: string;
  name: string;
  event: CubeEvent;
  solves: SolveRecord[];
}

export interface StoreState {
  selectedEvent: CubeEvent;
  activeSessionId: string;
  activeSessionByEvent: Record<CubeEvent, string>;
  sessions: SessionData[];
  settings: AppearanceSettings;
  customAlgorithms?: Record<string, string>;
  selectedTrainerIds?: string[];
}

const DEFAULT_SESSIONS: SessionData[] = [
  { id: '3x3-default', name: 'Principal', event: '3x3', solves: [] },
  { id: '2x2-default', name: 'Principal 2x2', event: '2x2', solves: [] },
  { id: '4x4-default', name: 'Principal 4x4', event: '4x4', solves: [] },
  { id: 'pyra-default', name: 'Principal Pyra', event: 'pyra', solves: [] },
];

const DEFAULT_STATE: StoreState = {
  selectedEvent: '3x3',
  activeSessionId: '3x3-default',
  activeSessionByEvent: {
    '3x3': '3x3-default',
    '2x2': '2x2-default',
    '4x4': '4x4-default',
    pyra: 'pyra-default',
    '3x3oh': '3x3-default',
    '5x5': '3x3-default',
    skewb: '3x3-default',
    mega: '3x3-default',
    sq1: '3x3-default',
  },
  sessions: DEFAULT_SESSIONS,
  settings: {
    themeId: 'obsidian',
    accentColor: '#c4b5fd',
    glowEnabled: true,
    inspectionEnabled: true,
    zenMode: false,
    sheetExpanded: false,
    hapticsEnabled: true,
    soundEnabled: true,
    keepAwake: true,
    twoHandMode: false,
    manualEntry: false,
    splitsEnabled: false,
    goalTimeMs: null,
  },
  customAlgorithms: {},
  selectedTrainerIds: [],
};

const VALID_EVENTS: CubeEvent[] = ALL_EVENTS;
const VALID_THEMES: ThemeId[] = [
  'obsidian',
  'cyber',
  'amethyst',
  'sunset',
  'emerald',
  'frost',
];
const VALID_ACCENTS: AccentColor[] = [
  '#c4b5fd',
  '#2dd4bf',
  '#00f0ff',
  '#38bdf8',
  '#34d399',
  '#a78bfa',
  '#f472b6',
  '#fb923c',
  '#fbbf24',
  '#fb7185',
  '#2563eb',
];

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function parseAndSanitizeState(raw: string | null): StoreState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed)) return null;

    const rawSessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
    const validSessions: SessionData[] = [];

    for (const item of rawSessions) {
      if (!isPlainObject(item)) continue;
      if (
        typeof item.id !== 'string' ||
        typeof item.name !== 'string' ||
        !VALID_EVENTS.includes(item.event as CubeEvent) ||
        !Array.isArray(item.solves)
      ) {
        continue;
      }
      const validSolves: SolveRecord[] = item.solves.filter(
        (s): s is SolveRecord =>
          isPlainObject(s) &&
          typeof s.id === 'string' &&
          typeof s.timeMs === 'number' &&
          (s.penalty === null || s.penalty === '+2' || s.penalty === 'DNF') &&
          typeof s.scramble === 'string'
      );
      validSessions.push({
        id: item.id,
        name: item.name,
        event: item.event as CubeEvent,
        solves: validSolves,
      });
    }

    if (validSessions.length === 0) {
      validSessions.push(
        ...DEFAULT_SESSIONS.map((d) => ({ ...d, solves: [] }))
      );
    }

    const candidateActiveId =
      typeof parsed.activeSessionId === 'string' &&
      validSessions.some((s) => s.id === parsed.activeSessionId)
        ? parsed.activeSessionId
        : validSessions[0].id;

    const activeSess =
      validSessions.find((s) => s.id === candidateActiveId) || validSessions[0];
    const selectedEvent: CubeEvent = activeSess.event;

    const rawActiveMap = isPlainObject(parsed.activeSessionByEvent)
      ? parsed.activeSessionByEvent
      : {};
    const activeSessionByEvent = { ...DEFAULT_STATE.activeSessionByEvent };

    for (const ev of VALID_EVENTS) {
      const candidateId = rawActiveMap[ev];
      const exists =
        typeof candidateId === 'string' &&
        validSessions.some((s) => s.id === candidateId);
      activeSessionByEvent[ev] = exists
        ? candidateId
        : (validSessions.find((s) => s.event === ev) || activeSess).id;
    }

    const rawSettings = isPlainObject(parsed.settings) ? parsed.settings : {};
    const themeId: ThemeId = VALID_THEMES.includes(
      rawSettings.themeId as ThemeId
    )
      ? (rawSettings.themeId as ThemeId)
      : DEFAULT_STATE.settings.themeId;

    const settings: AppearanceSettings = {
      themeId,
      accentColor: VALID_ACCENTS.includes(
        rawSettings.accentColor as AccentColor
      )
        ? (rawSettings.accentColor as AccentColor)
        : DEFAULT_STATE.settings.accentColor,
      glowEnabled:
        typeof rawSettings.glowEnabled === 'boolean'
          ? rawSettings.glowEnabled
          : DEFAULT_STATE.settings.glowEnabled,
      inspectionEnabled:
        typeof rawSettings.inspectionEnabled === 'boolean'
          ? rawSettings.inspectionEnabled
          : DEFAULT_STATE.settings.inspectionEnabled,
      zenMode:
        typeof rawSettings.zenMode === 'boolean'
          ? rawSettings.zenMode
          : DEFAULT_STATE.settings.zenMode,
      sheetExpanded:
        typeof rawSettings.sheetExpanded === 'boolean'
          ? rawSettings.sheetExpanded
          : DEFAULT_STATE.settings.sheetExpanded,
      hapticsEnabled:
        typeof rawSettings.hapticsEnabled === 'boolean'
          ? rawSettings.hapticsEnabled
          : DEFAULT_STATE.settings.hapticsEnabled,
      soundEnabled:
        typeof rawSettings.soundEnabled === 'boolean'
          ? rawSettings.soundEnabled
          : DEFAULT_STATE.settings.soundEnabled,
      keepAwake:
        typeof rawSettings.keepAwake === 'boolean'
          ? rawSettings.keepAwake
          : DEFAULT_STATE.settings.keepAwake,
      twoHandMode:
        typeof rawSettings.twoHandMode === 'boolean'
          ? rawSettings.twoHandMode
          : DEFAULT_STATE.settings.twoHandMode,
      manualEntry:
        typeof rawSettings.manualEntry === 'boolean'
          ? rawSettings.manualEntry
          : DEFAULT_STATE.settings.manualEntry,
      splitsEnabled:
        typeof rawSettings.splitsEnabled === 'boolean'
          ? rawSettings.splitsEnabled
          : DEFAULT_STATE.settings.splitsEnabled,
      goalTimeMs:
        typeof rawSettings.goalTimeMs === 'number' && rawSettings.goalTimeMs > 0
          ? rawSettings.goalTimeMs
          : null,
    };

    const rawCustomAlgs = isPlainObject(parsed.customAlgorithms)
      ? parsed.customAlgorithms
      : {};
    const customAlgorithms: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawCustomAlgs)) {
      if (typeof v === 'string' && v.trim()) {
        customAlgorithms[k] = v.trim();
      }
    }

    const selectedTrainerIds = Array.isArray(parsed.selectedTrainerIds)
      ? parsed.selectedTrainerIds.filter(
          (id): id is string => typeof id === 'string' && id.trim().length > 0
        )
      : [];

    return {
      selectedEvent,
      activeSessionId: activeSess.id,
      activeSessionByEvent,
      sessions: validSessions,
      settings,
      customAlgorithms,
      selectedTrainerIds,
    };
  } catch {
    return null;
  }
}

function loadInitialState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return parseAndSanitizeState(raw) || DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}

export function useStore() {
  const [state, setState] = useState<StoreState>(() => loadInitialState());

  useEffect(() => {
    try {
      navigator.storage?.persist?.();
    } catch {
      // ignore if unsupported
    }
    let cancelled = false;
    Preferences.get({ key: STORAGE_KEY })
      .then(({ value }) => {
        if (cancelled || !value) return;
        const localRaw = localStorage.getItem(STORAGE_KEY);
        if (!localRaw) {
          const restored = parseAndSanitizeState(value);
          if (restored) {
            setState(restored);
          }
        }
      })
      .catch(() => {
        // ignore in test/browser fallback
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, serialized);
      Preferences.set({ key: STORAGE_KEY, value: serialized }).catch(() => {
        // ignore in test environment
      });
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const activeSession = useMemo(() => {
    return (
      state.sessions.find((s) => s.id === state.activeSessionId) ||
      state.sessions[0]
    );
  }, [state.activeSessionId, state.sessions]);

  const currentEventSessions = useMemo(
    () => state.sessions.filter((s) => s.event === state.selectedEvent),
    [state.sessions, state.selectedEvent]
  );

  const setEvent = useCallback((event: CubeEvent) => {
    setState((prev) => {
      const activeId = prev.activeSessionId;
      return {
        ...prev,
        selectedEvent: event,
        sessions: prev.sessions.map((s) =>
          s.id === activeId ? { ...s, event } : s
        ),
        activeSessionByEvent: {
          ...prev.activeSessionByEvent,
          [event]: activeId,
        },
      };
    });
  }, []);

  const selectSession = useCallback((sessionId: string) => {
    setState((prev) => {
      const target = prev.sessions.find((s) => s.id === sessionId);
      if (!target) return prev;
      return {
        ...prev,
        activeSessionId: target.id,
        selectedEvent: target.event,
        activeSessionByEvent: {
          ...prev.activeSessionByEvent,
          [target.event]: target.id,
        },
      };
    });
  }, []);

  const createSession = useCallback((name: string, chosenEvent?: CubeEvent) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => {
      const targetEvent = chosenEvent ?? prev.selectedEvent;
      const id = `${targetEvent}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const newSession: SessionData = {
        id,
        name: trimmed,
        event: targetEvent,
        solves: [],
      };
      return {
        ...prev,
        selectedEvent: targetEvent,
        activeSessionId: id,
        sessions: [...prev.sessions, newSession],
        activeSessionByEvent: {
          ...prev.activeSessionByEvent,
          [targetEvent]: id,
        },
      };
    });
  }, []);

  const renameSession = useCallback((sessionId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, name: trimmed } : s
      ),
    }));
  }, []);

  const clearSessionSolves = useCallback((sessionId: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, solves: [] } : s
      ),
    }));
  }, []);

  const deleteSession = useCallback((sessionId: string) => {
    setState((prev) => {
      if (prev.sessions.length <= 1) return prev;
      const remaining = prev.sessions.filter((s) => s.id !== sessionId);
      if (remaining.length === prev.sessions.length) return prev;

      const nextActive =
        prev.activeSessionId === sessionId
          ? remaining[0]
          : remaining.find((s) => s.id === prev.activeSessionId) || remaining[0];

      const nextActiveByEvent = { ...prev.activeSessionByEvent };
      for (const ev of VALID_EVENTS) {
        if (nextActiveByEvent[ev] === sessionId) {
          nextActiveByEvent[ev] = (
            remaining.find((s) => s.event === ev) || nextActive
          ).id;
        }
      }

      return {
        ...prev,
        sessions: remaining,
        activeSessionId: nextActive.id,
        selectedEvent: nextActive.event,
        activeSessionByEvent: nextActiveByEvent,
      };
    });
  }, []);

  const addSolve = useCallback(
    (
      timeMs: number,
      penalty: Penalty,
      scramble: string,
      splitsMs?: number[]
    ) => {
      setState((prev) => {
        const activeId = prev.activeSessionId;
        const newSolve: SolveRecord = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          event: prev.selectedEvent,
          timeMs,
          penalty,
          scramble,
          createdAt: Date.now(),
          ...(splitsMs && splitsMs.length > 1 ? { splitsMs } : {}),
        };
        return {
          ...prev,
          sessions: prev.sessions.map((s) =>
            s.id === activeId ? { ...s, solves: [newSolve, ...s.solves] } : s
          ),
        };
      });
    },
    []
  );

  const togglePenalty = useCallback(
    (solveId: string, penalty: Exclude<Penalty, null>) => {
      setState((prev) => {
        const activeId = prev.activeSessionId;
        return {
          ...prev,
          sessions: prev.sessions.map((s) =>
            s.id === activeId
              ? {
                  ...s,
                  solves: s.solves.map((solve) =>
                    solve.id === solveId
                      ? {
                          ...solve,
                          penalty: solve.penalty === penalty ? null : penalty,
                        }
                      : solve
                  ),
                }
              : s
          ),
        };
      });
    },
    []
  );

  const deleteSolve = useCallback((solveId: string) => {
    setState((prev) => {
      const activeId = prev.activeSessionId;
      return {
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === activeId
            ? {
                ...s,
                solves: s.solves.filter((solve) => solve.id !== solveId),
              }
            : s
        ),
      };
    });
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<AppearanceSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
        },
      }));
    },
    []
  );

  const setCustomAlgorithm = useCallback(
    (caseId: string, algorithm: string | null) => {
      setState((prev) => {
        const nextMap = { ...(prev.customAlgorithms || {}) };
        if (algorithm && algorithm.trim()) {
          nextMap[caseId] = algorithm.trim();
        } else {
          delete nextMap[caseId];
        }
        return {
          ...prev,
          customAlgorithms: nextMap,
        };
      });
    },
    []
  );

  const toggleTrainerSelection = useCallback((caseId: string) => {
    setState((prev) => {
      const current = prev.selectedTrainerIds || [];
      const exists = current.includes(caseId);
      const next = exists
        ? current.filter((id) => id !== caseId)
        : [...current, caseId];
      return {
        ...prev,
        selectedTrainerIds: next,
      };
    });
  }, []);

  const clearTrainerSelection = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedTrainerIds: [],
    }));
  }, []);

  return {
    state,
    activeSession,
    allSessions: state.sessions,
    currentEventSessions,
    customAlgorithms: state.customAlgorithms || {},
    selectedTrainerIds: state.selectedTrainerIds || [],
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
    toggleTrainerSelection,
    clearTrainerSelection,
  };
}
