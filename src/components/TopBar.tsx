import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  GraduationCap,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  Swords,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_EVENTS,
  CubeEvent,
  EVENT_LABELS,
  EXTRA_EVENTS,
  PRIMARY_EVENTS,
  SHORT_EVENT_LABELS,
} from '../core/scramble';
import { TrainerPoolMode } from '../core/trainer';
import {
  AccentColor,
  AppearanceSettings,
  SessionData,
  THEME_PRESETS,
  ThemeId,
} from '../storage/useStore';

const ACCENT_PALETTE: { color: AccentColor; label: string }[] = [
  { color: '#c4b5fd', label: 'Lavanda Tagda' },
  { color: '#2dd4bf', label: 'Turquesa' },
  { color: '#38bdf8', label: 'Azul' },
  { color: '#34d399', label: 'Esmeralda' },
  { color: '#f472b6', label: 'Rosa' },
  { color: '#fb923c', label: 'Laranja' },
  { color: '#fbbf24', label: 'Âmbar' },
];

const GOAL_PRESETS: { label: string; ms: number | null }[] = [
  { label: 'Off', ms: null },
  { label: 'Sub-10', ms: 10000 },
  { label: 'Sub-12', ms: 12000 },
  { label: 'Sub-15', ms: 15000 },
  { label: 'Sub-20', ms: 20000 },
  { label: 'Sub-30', ms: 30000 },
];

interface TopBarProps {
  selectedEvent: CubeEvent;
  sessions: SessionData[];
  activeSession: SessionData;
  settings: AppearanceSettings;
  activeDrillMode: TrainerPoolMode | null;
  selectedTrainerCount: number;
  onSelectEvent: (event: CubeEvent) => void;
  onSelectSession: (sessionId: string) => void;
  onCreateSession: (name: string, chosenEvent: CubeEvent) => void;
  onRenameSession: (sessionId: string, newName: string) => void;
  onClearSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onUpdateSettings: (partial: Partial<AppearanceSettings>) => void;
  onOpenTrainer: () => void;
  onOpenDuel: () => void;
  onStartRandomDrill: (mode: TrainerPoolMode) => void;
  onStopDrill: () => void;
}

export function TopBar({
  selectedEvent,
  sessions,
  activeSession,
  settings,
  activeDrillMode,
  selectedTrainerCount,
  onSelectEvent,
  onSelectSession,
  onCreateSession,
  onRenameSession,
  onClearSession,
  onDeleteSession,
  onUpdateSettings,
  onOpenTrainer,
  onOpenDuel,
  onStartRandomDrill,
  onStopDrill,
}: TopBarProps) {
  const [showAppearance, setShowAppearance] = useState(false);
  const [showTrainingDrawer, setShowTrainingDrawer] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);
  const [managingSessions, setManagingSessions] = useState(false);
  const [sessionDropdownOpen, setSessionDropdownOpen] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [newSessionEvent, setNewSessionEvent] =
    useState<CubeEvent>(selectedEvent);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    type: 'clear' | 'delete';
  } | null>(null);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const accent = settings.accentColor;

  const isExtraEventActive = EXTRA_EVENTS.includes(selectedEvent);
  const displayedQuickEvents: CubeEvent[] = isExtraEventActive
    ? ['3x3', '2x2', '4x4', selectedEvent]
    : PRIMARY_EVENTS;
  const activeEventIndex = Math.max(
    0,
    displayedQuickEvents.indexOf(selectedEvent)
  );

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setSessionDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleOpenCreateSession = () => {
    setNewSessionEvent(selectedEvent);
    setSessionDropdownOpen(false);
    setShowAppearance(false);
    setShowTrainingDrawer(false);
    setManagingSessions(false);
    setCreatingSession((v) => !v);
  };

  const handleOpenManageSessions = () => {
    setSessionDropdownOpen(false);
    setShowAppearance(false);
    setShowTrainingDrawer(false);
    setCreatingSession(false);
    setRenamingId(null);
    setConfirmAction(null);
    setManagingSessions((v) => !v);
  };

  const handleToggleAppearance = () => {
    setCreatingSession(false);
    setManagingSessions(false);
    setShowTrainingDrawer(false);
    setShowAppearance((v) => !v);
  };

  const handleToggleTraining = () => {
    setCreatingSession(false);
    setManagingSessions(false);
    setShowAppearance(false);
    setShowTrainingDrawer((v) => !v);
  };

  const handleRenameSubmit = (e: React.FormEvent, sessionId: string) => {
    e.preventDefault();
    if (renameDraft.trim()) {
      onRenameSession(sessionId, renameDraft.trim());
    }
    setRenamingId(null);
    setRenameDraft('');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSessionName.trim()) {
      onCreateSession(newSessionName.trim(), newSessionEvent);
      setNewSessionName('');
      setCreatingSession(false);
    }
  };

  const handleSelectTheme = (themeId: ThemeId) => {
    const preset = THEME_PRESETS[themeId];
    onUpdateSettings({
      themeId,
      accentColor: preset.defaultAccent,
    });
  };

  const activeChipStyle = (isActive: boolean): React.CSSProperties | undefined =>
    isActive
      ? {
          backgroundColor: `${accent}24`,
          borderColor: `${accent}70`,
          color: accent,
        }
      : undefined;

  const hasActiveTrainingMode =
    settings.twoHandMode ||
    settings.manualEntry ||
    settings.splitsEnabled ||
    settings.goalTimeMs !== null ||
    activeDrillMode !== null;

  return (
    <header className="relative z-30 px-4 pt-3 pb-1">
      {/* Unified Tagda Single-Row Toolbar */}
      <div className="flex items-center justify-between gap-1.5">
        {/* Left: Cube Switcher + Session Pill */}
        <div className="flex items-center gap-1.5 min-w-0">
          <select
            aria-label="Modalidade do cubo"
            value={selectedEvent}
            onChange={(e) => onSelectEvent(e.target.value as CubeEvent)}
            className="sr-only"
          >
            {ALL_EVENTS.map((ev) => (
              <option key={ev} value={ev}>
                {EVENT_LABELS[ev]}
              </option>
            ))}
          </select>

          {/* Compact Sliding Event Selector */}
          <div
            title="Cubo da sessão"
            className="theme-pill relative grid grid-cols-4 w-[144px] p-0.5 rounded-full overflow-hidden shrink-0"
          >
            <div
              style={{
                transform: `translateX(${activeEventIndex * 100}%)`,
                backgroundColor: `${accent}2c`,
                borderColor: `${accent}55`,
              }}
              className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc((100%-4px)/4)] rounded-full border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {displayedQuickEvents.map((ev) => {
              const active = selectedEvent === ev;
              return (
                <button
                  key={ev}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  style={active ? { color: accent } : undefined}
                  className={`tap-press relative z-10 py-1 rounded-full text-[11px] tracking-tight transition-colors duration-200 ${
                    active
                      ? 'font-bold'
                      : 'font-medium text-white/50 hover:text-white/85'
                  }`}
                >
                  {SHORT_EVENT_LABELS[ev]}
                </button>
              );
            })}
          </div>

          {/* Session Dropdown Pill */}
          <div className="relative min-w-0" ref={dropdownRef}>
            <select
              aria-label="Sessão ativa"
              value={activeSession.id}
              onChange={(e) => onSelectSession(e.target.value)}
              className="sr-only"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              data-testid="session-dropdown-trigger"
              onClick={() => setSessionDropdownOpen((o) => !o)}
              style={
                sessionDropdownOpen
                  ? { borderColor: `${accent}70`, color: accent }
                  : undefined
              }
              className="theme-pill tap-press inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] text-white/85 font-medium active:scale-95 transition-all duration-200 max-w-[96px]"
            >
              <span className="truncate">{activeSession.name}</span>
              <span
                className={`inline-block text-[9px] text-white/45 transition-transform duration-300 ${
                  sessionDropdownOpen ? 'rotate-180' : 'rotate-0'
                }`}
              >
                ▾
              </span>
            </button>

            {/* Floating Glass Dropdown matching Selected Theme & Accent */}
            <div
              data-testid="session-dropdown-menu"
              data-open={sessionDropdownOpen ? 'true' : 'false'}
              className={`theme-menu-panel absolute left-0 top-full mt-1.5 w-52 p-1.5 rounded-2xl origin-top-left transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] z-50 ${
                sessionDropdownOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
              }`}
            >
              <div className="max-h-48 overflow-y-auto space-y-0.5">
                {sessions.map((s, idx) => {
                  const isCurrent = s.id === activeSession.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      data-testid={`session-option-${s.id}`}
                      style={{
                        transitionDelay: sessionDropdownOpen
                          ? `${idx * 25}ms`
                          : '0ms',
                        ...(isCurrent
                          ? {
                              backgroundColor: `${accent}22`,
                              color: accent,
                            }
                          : {}),
                      }}
                      onClick={() => {
                        onSelectSession(s.id);
                        setSessionDropdownOpen(false);
                      }}
                      className={`tap-row w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        sessionDropdownOpen
                          ? 'opacity-100 translate-x-0'
                          : 'opacity-0 -translate-x-1.5'
                      } ${
                        isCurrent
                          ? 'font-semibold'
                          : 'text-white/70 hover:bg-white/[0.06] hover:translate-x-0.5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          style={{
                            backgroundColor: isCurrent ? accent : 'transparent',
                          }}
                          className={`w-1.5 h-1.5 rounded-full shrink-0 transition-transform duration-200 ${
                            isCurrent ? 'scale-100' : 'scale-0'
                          }`}
                        />
                        <span className="truncate">{s.name}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] opacity-70">
                        <span>{SHORT_EVENT_LABELS[s.event]}</span>
                        <span>· {s.solves.length}</span>
                        {isCurrent && <span style={{ color: accent }}>✓</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 pt-1 border-t border-white/[0.07] grid grid-cols-2 gap-1">
                <button
                  type="button"
                  aria-label="Nova sessão"
                  onClick={handleOpenCreateSession}
                  className="tap-row px-2 py-1.5 rounded-xl text-left text-[11px] font-medium text-white/65 hover:text-white hover:bg-white/[0.06] transition"
                >
                  + Nova
                </button>
                <button
                  type="button"
                  data-testid="open-manage-sessions-btn"
                  aria-label="Gerenciar sessões"
                  onClick={handleOpenManageSessions}
                  style={{ color: accent }}
                  className="tap-row px-2 py-1.5 rounded-xl text-right text-[11px] font-semibold hover:bg-white/[0.06] transition"
                >
                  Gerenciar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: 15s, Unified Training/Modes Gear, Theme Dot, Zen */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="inspection-toggle"
            title="Alternar inspeção WCA de 15 segundos"
            onClick={() =>
              onUpdateSettings({
                inspectionEnabled: !settings.inspectionEnabled,
              })
            }
            style={activeChipStyle(settings.inspectionEnabled)}
            className={`theme-pill tap-press px-2 py-1 rounded-full text-[11px] font-mono font-semibold transition-all duration-200 active:scale-95 ${
              settings.inspectionEnabled
                ? ''
                : 'text-white/45 hover:text-white/80'
            }`}
          >
            15s
          </button>

          <button
            type="button"
            data-testid="training-drawer-trigger"
            onClick={handleToggleTraining}
            aria-label="Treino e Modos"
            title="Treino, Modos, Cubos Extras e Sensação"
            style={activeChipStyle(showTrainingDrawer)}
            className={`theme-pill tap-press relative p-1.5 rounded-full active:scale-95 transition-all duration-200 flex items-center justify-center ${
              showTrainingDrawer ? '' : 'text-white/70 hover:text-white'
            }`}
          >
            <SlidersHorizontal size={13} strokeWidth={1.75} />
            {hasActiveTrainingMode && (
              <span
                style={{ backgroundColor: accent }}
                className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-[var(--theme-bg)]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleAppearance}
            aria-label="Aparência"
            title="Temas e Cores"
            style={activeChipStyle(showAppearance)}
            className="theme-pill tap-press p-1.5 rounded-full active:scale-95 transition-all duration-200 flex items-center justify-center"
          >
            <span
              style={{ backgroundColor: accent }}
              className="w-3 h-3 rounded-full block"
            />
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ zenMode: !settings.zenMode })}
            aria-label={settings.zenMode ? 'Sair do Modo Zen' : 'Modo Zen'}
            style={activeChipStyle(settings.zenMode)}
            className={`theme-pill tap-press px-2 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 active:scale-95 ${
              settings.zenMode ? '' : 'text-white/60 hover:text-white'
            }`}
          >
            {settings.zenMode ? 'Sair' : 'Zen'}
          </button>
        </div>
      </div>

      {/* Unified Training, Modes, Extra WCA Puzzles & Mobile Feel Drawer */}
      <div
        data-testid="training-drawer"
        data-open={showTrainingDrawer ? 'true' : 'false'}
        className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showTrainingDrawer
            ? 'grid-rows-[1fr] opacity-100 translate-y-0 scale-100 mt-2 pointer-events-auto'
            : 'grid-rows-[0fr] opacity-0 -translate-y-2 scale-[0.98] mt-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="theme-menu-panel p-3 rounded-2xl space-y-3 text-xs">
            {/* Quick Special Modes: OLL/PLL Trainer (Amber/Gold) & 1v1 Split-Screen Duel (Coral/Rose) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="open-trainer-btn"
                onClick={() => {
                  setShowTrainingDrawer(false);
                  onOpenTrainer();
                }}
                style={
                  THEME_PRESETS[settings.themeId]?.isLight
                    ? {
                        borderColor: 'rgba(217, 119, 6, 0.45)',
                        backgroundColor: 'rgba(251, 191, 36, 0.22)',
                        color: '#92400e',
                      }
                    : {
                        borderColor: 'rgba(251, 191, 36, 0.5)',
                        backgroundColor: 'rgba(251, 191, 36, 0.16)',
                        color: '#fbbf24',
                      }
                }
                className="tap-press flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border font-bold text-[11px] shadow-[0_4px_14px_-4px_rgba(251,191,36,0.28)]"
              >
                <GraduationCap size={14} />
                <span>Treinar OLL / PLL</span>
              </button>

              <button
                type="button"
                data-testid="open-duel-btn"
                onClick={() => {
                  setShowTrainingDrawer(false);
                  onOpenDuel();
                }}
                style={
                  THEME_PRESETS[settings.themeId]?.isLight
                    ? {
                        borderColor: 'rgba(225, 29, 72, 0.4)',
                        backgroundColor: 'rgba(251, 113, 133, 0.2)',
                        color: '#9f1239',
                      }
                    : {
                        borderColor: 'rgba(251, 113, 133, 0.5)',
                        backgroundColor: 'rgba(251, 113, 133, 0.16)',
                        color: '#fb7185',
                      }
                }
                className="tap-press flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border font-bold text-[11px] shadow-[0_4px_14px_-4px_rgba(251,113,133,0.28)]"
              >
                <Swords size={14} />
                <span>Duelo 1v1 Local</span>
              </button>
            </div>

            {/* 1-Tap Continuous Random CFOP Drill on Main Timer */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] text-white/45 mb-1.5">
                <span>Treino Aleatório no Timer</span>
                {activeDrillMode && (
                  <button
                    type="button"
                    onClick={() => {
                      onStopDrill();
                      setShowTrainingDrawer(false);
                    }}
                    className="text-red-300 hover:text-red-200 normal-case tracking-normal"
                  >
                    parar
                  </button>
                )}
              </div>
              <div
                className={`grid gap-1 ${
                  selectedTrainerCount > 0 ? 'grid-cols-5' : 'grid-cols-4'
                }`}
              >
                {(
                  [
                    { mode: 'OLL', label: 'OLL' },
                    { mode: 'PLL', label: 'PLL' },
                    { mode: 'F2L', label: 'F2L' },
                    { mode: 'ALL', label: 'Todos' },
                  ] as const
                ).map((item) => {
                  const active = activeDrillMode === item.mode;
                  return (
                    <button
                      key={item.mode}
                      type="button"
                      data-testid={`quick-drill-${item.mode}`}
                      onClick={() => {
                        if (active) {
                          onStopDrill();
                        } else {
                          onStartRandomDrill(item.mode);
                        }
                        setShowTrainingDrawer(false);
                      }}
                      style={activeChipStyle(active)}
                      className={`tap-press py-1.5 rounded-xl border text-[10px] font-mono font-semibold transition ${
                        active
                          ? ''
                          : 'bg-white/[0.04] border-white/[0.08] text-white/65 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                {selectedTrainerCount > 0 && (
                  <button
                    type="button"
                    data-testid="quick-drill-CUSTOM"
                    onClick={() => {
                      if (activeDrillMode === 'CUSTOM') {
                        onStopDrill();
                      } else {
                        onStartRandomDrill('CUSTOM');
                      }
                      setShowTrainingDrawer(false);
                    }}
                    style={activeChipStyle(activeDrillMode === 'CUSTOM')}
                    className={`tap-press py-1.5 rounded-xl border text-[10px] font-mono font-semibold transition ${
                      activeDrillMode === 'CUSTOM'
                        ? ''
                        : 'bg-white/[0.04] border-white/[0.08] text-white/65 hover:text-white'
                    }`}
                  >
                    Meus ({selectedTrainerCount})
                  </button>
                )}
              </div>
            </div>

            {/* Extra WCA Puzzles */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/45 mb-1.5">
                Mais Cubos WCA (3D)
              </div>
              <div className="grid grid-cols-5 gap-1">
                {EXTRA_EVENTS.map((ev) => {
                  const active = selectedEvent === ev;
                  return (
                    <button
                      key={ev}
                      type="button"
                      data-testid={`extra-event-${ev}`}
                      onClick={() => {
                        onSelectEvent(ev);
                        setShowTrainingDrawer(false);
                      }}
                      style={activeChipStyle(active)}
                      className={`tap-press py-1.5 rounded-xl border text-[10px] font-mono font-semibold transition ${
                        active
                          ? ''
                          : 'bg-white/[0.04] border-white/[0.08] text-white/60 hover:text-white'
                      }`}
                    >
                      {SHORT_EVENT_LABELS[ev]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Experience & Timer Modes */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/45 mb-1.5">
                Cronômetro & Celular
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    {
                      key: 'hapticsEnabled',
                      label: 'Vibração',
                      val: settings.hapticsEnabled,
                    },
                    {
                      key: 'soundEnabled',
                      label: 'Áudio WCA',
                      val: settings.soundEnabled,
                    },
                    {
                      key: 'keepAwake',
                      label: 'Tela Ligada',
                      val: settings.keepAwake,
                    },
                    {
                      key: 'twoHandMode',
                      label: '2 Mãos',
                      val: settings.twoHandMode,
                    },
                    {
                      key: 'splitsEnabled',
                      label: 'Splits 4x',
                      val: settings.splitsEnabled,
                    },
                    {
                      key: 'manualEntry',
                      label: 'Digitar',
                      val: settings.manualEntry,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    data-testid={`toggle-${item.key}`}
                    onClick={() =>
                      onUpdateSettings({ [item.key]: !item.val })
                    }
                    style={activeChipStyle(item.val)}
                    className={`tap-press py-1.5 px-2 rounded-xl border text-[11px] font-semibold transition ${
                      item.val
                        ? ''
                        : 'bg-white/[0.04] border-white/[0.08] text-white/50 hover:text-white/85'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Session Goal Selector */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/45 mb-1.5">
                Meta da Sessão
              </div>
              <div className="grid grid-cols-6 gap-1">
                {GOAL_PRESETS.map((preset) => {
                  const active = settings.goalTimeMs === preset.ms;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      data-testid={`goal-preset-${preset.label}`}
                      onClick={() =>
                        onUpdateSettings({ goalTimeMs: preset.ms })
                      }
                      style={activeChipStyle(active)}
                      className={`tap-press py-1 rounded-lg border text-[10px] font-mono font-semibold transition ${
                        active
                          ? ''
                          : 'bg-white/[0.04] border-white/[0.08] text-white/55 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Smooth Accordion Manage Sessions Drawer (Rename, Clear Solves, Delete) */}
      <div
        data-testid="manage-sessions-drawer"
        data-open={managingSessions ? 'true' : 'false'}
        className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          managingSessions
            ? 'grid-rows-[1fr] opacity-100 translate-y-0 mt-2 pointer-events-auto'
            : 'grid-rows-[0fr] opacity-0 -translate-y-1.5 mt-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="theme-menu-panel p-3 rounded-2xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/45">
                Gerenciar Sessões ({sessions.length})
              </span>
              <button
                type="button"
                aria-label="Fechar gestão de sessões"
                onClick={() => setManagingSessions(false)}
                className="tap-press p-1 rounded-full text-white/50 hover:text-white"
              >
                <X size={13} />
              </button>
            </div>

            <div className="max-h-52 overflow-y-auto no-scrollbar space-y-1.5">
              {sessions.map((s) => {
                const isCurrent = s.id === activeSession.id;
                const isRenaming = renamingId === s.id;
                const isConfirming = confirmAction?.id === s.id;
                const canDelete = sessions.length > 1;

                return (
                  <div
                    key={s.id}
                    data-testid={`manage-session-row-${s.id}`}
                    style={
                      isCurrent
                        ? {
                            borderColor: `${accent}55`,
                            backgroundColor: `${accent}14`,
                          }
                        : undefined
                    }
                    className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 space-y-1.5"
                  >
                    {isRenaming ? (
                      <form
                        onSubmit={(e) => handleRenameSubmit(e, s.id)}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          data-testid={`rename-input-${s.id}`}
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          autoFocus
                          className="flex-1 bg-white/[0.08] border border-white/20 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          data-testid={`rename-save-${s.id}`}
                          aria-label="Salvar novo nome"
                          style={{ backgroundColor: accent }}
                          className="tap-press p-1.5 rounded-lg text-slate-950"
                        >
                          <Check size={12} strokeWidth={2.5} />
                        </button>
                        <button
                          type="button"
                          aria-label="Cancelar renomeação"
                          onClick={() => setRenamingId(null)}
                          className="tap-press p-1.5 rounded-lg bg-white/[0.08] text-white/70"
                        >
                          <X size={12} />
                        </button>
                      </form>
                    ) : isConfirming ? (
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-amber-200 font-medium truncate">
                          {confirmAction.type === 'clear'
                            ? `Zerar ${s.solves.length} tempos?`
                            : `Excluir "${s.name}"?`}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            data-testid={`confirm-${confirmAction.type}-${s.id}`}
                            onClick={() => {
                              if (confirmAction.type === 'clear') {
                                onClearSession(s.id);
                              } else {
                                onDeleteSession(s.id);
                              }
                              setConfirmAction(null);
                            }}
                            className="tap-press px-2.5 py-1 rounded-lg bg-red-500/80 text-white font-bold"
                          >
                            Sim
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction(null)}
                            className="tap-press px-2 py-1 rounded-lg bg-white/[0.08] text-white/75"
                          >
                            Não
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectSession(s.id)}
                          className="flex items-center gap-2 min-w-0 text-left flex-1"
                        >
                          <span
                            style={{
                              backgroundColor: isCurrent
                                ? accent
                                : 'transparent',
                            }}
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              isCurrent ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                          <span className="truncate font-semibold text-white/90">
                            {s.name}
                          </span>
                          <span className="font-mono text-[10px] text-white/45 shrink-0">
                            {SHORT_EVENT_LABELS[s.event]} · {s.solves.length}
                          </span>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            data-testid={`rename-btn-${s.id}`}
                            title="Renomear sessão"
                            aria-label={`Renomear ${s.name}`}
                            onClick={() => {
                              setConfirmAction(null);
                              setRenamingId(s.id);
                              setRenameDraft(s.name);
                            }}
                            className="tap-press p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] text-white/70 hover:text-white"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            data-testid={`clear-btn-${s.id}`}
                            disabled={s.solves.length === 0}
                            title="Zerar tempos da sessão"
                            aria-label={`Zerar tempos de ${s.name}`}
                            onClick={() => {
                              setRenamingId(null);
                              setConfirmAction({ id: s.id, type: 'clear' });
                            }}
                            className="tap-press p-1.5 rounded-lg bg-white/[0.05] hover:bg-amber-400/20 text-white/70 hover:text-amber-200 disabled:opacity-25 disabled:pointer-events-none"
                          >
                            <RotateCcw size={12} />
                          </button>
                          <button
                            type="button"
                            data-testid={`delete-session-btn-${s.id}`}
                            disabled={!canDelete}
                            title="Excluir sessão"
                            aria-label={`Excluir ${s.name}`}
                            onClick={() => {
                              setRenamingId(null);
                              setConfirmAction({ id: s.id, type: 'delete' });
                            }}
                            className="tap-press p-1.5 rounded-lg bg-white/[0.05] hover:bg-red-400/20 text-white/70 hover:text-red-300 disabled:opacity-25 disabled:pointer-events-none"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Smooth Accordion Create Session Drawer */}
      <div
        data-testid="create-session-drawer"
        data-open={creatingSession ? 'true' : 'false'}
        className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          creatingSession
            ? 'grid-rows-[1fr] opacity-100 translate-y-0 mt-2 pointer-events-auto'
            : 'grid-rows-[0fr] opacity-0 -translate-y-1.5 mt-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <form
            onSubmit={handleCreateSubmit}
            className="theme-menu-panel p-2.5 rounded-2xl space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                placeholder="Nome da nova sessão..."
                className="flex-1 bg-white/[0.06] border border-white/[0.1] rounded-full px-3 py-1 text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                style={{ backgroundColor: accent }}
                className="tap-press px-3.5 py-1 rounded-full text-xs font-bold text-slate-950 active:scale-95 transition"
              >
                Criar
              </button>
            </div>

            <div className="space-y-1 text-[11px]">
              <span className="text-white/55 pl-1">Cubo da sessão:</span>
              <div className="grid grid-cols-5 gap-1">
                {ALL_EVENTS.map((ev) => {
                  const active = newSessionEvent === ev;
                  return (
                    <button
                      key={ev}
                      type="button"
                      onClick={() => setNewSessionEvent(ev)}
                      style={activeChipStyle(active)}
                      className={`tap-press py-1 rounded-lg border text-[10px] font-semibold transition-colors ${
                        active
                          ? ''
                          : 'bg-white/[0.04] border-white/[0.08] text-white/50 hover:text-white'
                      }`}
                    >
                      {SHORT_EVENT_LABELS[ev]}
                    </button>
                  );
                })}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Smooth Accordion Theme Drawer */}
      <div
        data-testid="theme-drawer"
        data-open={showAppearance ? 'true' : 'false'}
        className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showAppearance
            ? 'grid-rows-[1fr] opacity-100 translate-y-0 scale-100 mt-2 pointer-events-auto'
            : 'grid-rows-[0fr] opacity-0 -translate-y-2 scale-[0.98] mt-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="theme-menu-panel p-3 rounded-2xl space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(THEME_PRESETS) as ThemeId[]).map((tId) => {
                const preset = THEME_PRESETS[tId];
                const isSelected = settings.themeId === tId;
                return (
                  <button
                    key={tId}
                    type="button"
                    data-testid={`theme-option-${tId}`}
                    onClick={() => handleSelectTheme(tId)}
                    style={activeChipStyle(isSelected)}
                    className={`tap-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all duration-200 active:scale-95 ${
                      isSelected
                        ? ''
                        : 'border-white/[0.08] bg-white/[0.04] text-white/60 hover:text-white'
                    }`}
                  >
                    <span
                      style={{
                        backgroundColor: preset.bg,
                        borderColor: preset.defaultAccent,
                      }}
                      className="w-3 h-3 rounded-full border-2 shrink-0"
                    />
                    <span className="truncate">{preset.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
              <div className="flex items-center gap-2">
                {ACCENT_PALETTE.map((item) => (
                  <button
                    key={item.color}
                    type="button"
                    title={item.label}
                    aria-label={`Cor ${item.label}`}
                    onClick={() =>
                      onUpdateSettings({ accentColor: item.color })
                    }
                    style={{ backgroundColor: item.color }}
                    className={`tap-press w-4 h-4 rounded-full transition-all duration-200 ${
                      settings.accentColor === item.color
                        ? 'scale-125 ring-2 ring-[var(--theme-text)]'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ glowEnabled: !settings.glowEnabled })
                }
                style={activeChipStyle(settings.glowEnabled)}
                className={`tap-press px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all ${
                  settings.glowEnabled
                    ? ''
                    : 'bg-white/[0.04] border-white/[0.08] text-white/50'
                }`}
              >
                Glow {settings.glowEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
