import React, { useState, useRef, useEffect } from 'react';
import { SlidersHorizontal, Swords, GraduationCap } from 'lucide-react';
import {
  ALL_EVENTS,
  CubeEvent,
  EVENT_LABELS,
  EXTRA_EVENTS,
  PRIMARY_EVENTS,
  SHORT_EVENT_LABELS,
} from '../core/scramble';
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
  onSelectEvent: (event: CubeEvent) => void;
  onSelectSession: (sessionId: string) => void;
  onCreateSession: (name: string, chosenEvent: CubeEvent) => void;
  onUpdateSettings: (partial: Partial<AppearanceSettings>) => void;
  onOpenTrainer: () => void;
  onOpenDuel: () => void;
}

export function TopBar({
  selectedEvent,
  sessions,
  activeSession,
  settings,
  onSelectEvent,
  onSelectSession,
  onCreateSession,
  onUpdateSettings,
  onOpenTrainer,
  onOpenDuel,
}: TopBarProps) {
  const [showAppearance, setShowAppearance] = useState(false);
  const [showTrainingDrawer, setShowTrainingDrawer] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);
  const [sessionDropdownOpen, setSessionDropdownOpen] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [newSessionEvent, setNewSessionEvent] =
    useState<CubeEvent>(selectedEvent);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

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
    setCreatingSession((v) => !v);
  };

  const handleToggleAppearance = () => {
    setCreatingSession(false);
    setShowTrainingDrawer(false);
    setShowAppearance((v) => !v);
  };

  const handleToggleTraining = () => {
    setCreatingSession(false);
    setShowAppearance(false);
    setShowTrainingDrawer((v) => !v);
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

  const hasActiveTrainingMode =
    settings.twoHandMode ||
    settings.manualEntry ||
    settings.splitsEnabled ||
    settings.goalTimeMs !== null;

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
            className="relative grid grid-cols-4 w-[144px] p-0.5 rounded-full bg-slate-950/45 border border-white/[0.08] backdrop-blur-md overflow-hidden shrink-0"
          >
            <div
              style={{
                transform: `translateX(${activeEventIndex * 100}%)`,
              }}
              className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc((100%-4px)/4)] rounded-full bg-white/[0.11] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {displayedQuickEvents.map((ev) => {
              const active = selectedEvent === ev;
              return (
                <button
                  key={ev}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className={`tap-press relative z-10 py-1 rounded-full text-[11px] font-medium tracking-tight transition-colors duration-200 ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-white/45 hover:text-white/80'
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
              className="tap-press inline-flex items-center gap-1 bg-slate-950/45 hover:bg-slate-950/65 border border-white/[0.08] backdrop-blur-md rounded-full px-2.5 py-1 text-[11px] text-white/80 font-medium active:scale-95 transition-all duration-200 max-w-[96px]"
            >
              <span className="truncate">{activeSession.name}</span>
              <span
                className={`inline-block text-[9px] text-white/45 transition-transform duration-300 ${
                  sessionDropdownOpen ? 'rotate-180 text-white' : 'rotate-0'
                }`}
              >
                ▾
              </span>
            </button>

            {/* Floating Glass Dropdown with Staggered Reveal */}
            <div
              data-testid="session-dropdown-menu"
              data-open={sessionDropdownOpen ? 'true' : 'false'}
              className={`absolute left-0 top-full mt-1.5 w-52 p-1.5 rounded-2xl bg-[#121328]/95 border border-white/[0.1] backdrop-blur-xl shadow-2xl origin-top-left transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] z-50 ${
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
                          ? 'bg-white/[0.12] text-white font-semibold'
                          : 'text-white/70 hover:bg-white/[0.06] hover:translate-x-0.5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          style={{
                            backgroundColor: isCurrent
                              ? settings.accentColor
                              : 'transparent',
                          }}
                          className={`w-1.5 h-1.5 rounded-full shrink-0 transition-transform duration-200 ${
                            isCurrent ? 'scale-100' : 'scale-0'
                          }`}
                        />
                        <span className="truncate">{s.name}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] text-white/45">
                        <span>{SHORT_EVENT_LABELS[s.event]}</span>
                        <span>· {s.solves.length}</span>
                        {isCurrent && (
                          <span style={{ color: settings.accentColor }}>✓</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 pt-1 border-t border-white/[0.07]">
                <button
                  type="button"
                  aria-label="Nova sessão"
                  onClick={handleOpenCreateSession}
                  className="tap-row w-full px-2.5 py-1.5 rounded-xl text-left text-[11px] font-medium text-white/55 hover:text-white hover:bg-white/[0.06] transition"
                >
                  + Nova sessão...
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
            className={`tap-press px-2 py-1 rounded-full border text-[11px] font-mono font-medium transition-all duration-200 active:scale-95 ${
              settings.inspectionEnabled
                ? 'bg-white/[0.1] border-white/[0.16] text-white'
                : 'bg-slate-950/40 border-white/[0.07] text-white/40 hover:text-white/70'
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
            className={`tap-press relative p-1.5 rounded-full border active:scale-95 transition-all duration-200 flex items-center justify-center ${
              showTrainingDrawer
                ? 'bg-white/[0.15] border-white/[0.22] text-white'
                : 'bg-slate-950/45 border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.1]'
            }`}
          >
            <SlidersHorizontal size={13} strokeWidth={1.75} />
            {hasActiveTrainingMode && (
              <span
                style={{ backgroundColor: settings.accentColor }}
                className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-[#110e24]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleAppearance}
            aria-label="Aparência"
            title="Temas e Cores"
            className="tap-press p-1.5 rounded-full bg-slate-950/45 border border-white/[0.08] hover:bg-white/[0.1] active:scale-95 transition-all duration-200 flex items-center justify-center"
          >
            <span
              style={{ backgroundColor: settings.accentColor }}
              className="w-3 h-3 rounded-full block"
            />
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ zenMode: !settings.zenMode })}
            aria-label={settings.zenMode ? 'Sair do Modo Zen' : 'Modo Zen'}
            className={`tap-press px-2 py-1 rounded-full border text-[11px] font-medium transition-all duration-200 active:scale-95 ${
              settings.zenMode
                ? 'bg-white/[0.14] border-white/[0.2] text-white'
                : 'bg-slate-950/45 border-white/[0.08] text-white/60 hover:text-white'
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
          <div className="p-3 rounded-2xl bg-[#121328]/95 border border-white/[0.12] backdrop-blur-xl space-y-3 text-xs shadow-2xl">
            {/* Quick Special Modes: OLL/PLL Trainer & 1v1 Split-Screen Duel */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="open-trainer-btn"
                onClick={() => {
                  setShowTrainingDrawer(false);
                  onOpenTrainer();
                }}
                style={{
                  borderColor: `${settings.accentColor}44`,
                  backgroundColor: `${settings.accentColor}16`,
                }}
                className="tap-press flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-white font-semibold text-[11px]"
              >
                <GraduationCap size={14} style={{ color: settings.accentColor }} />
                <span>Treinar OLL / PLL</span>
              </button>

              <button
                type="button"
                data-testid="open-duel-btn"
                onClick={() => {
                  setShowTrainingDrawer(false);
                  onOpenDuel();
                }}
                className="tap-press flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-100 font-semibold text-[11px]"
              >
                <Swords size={14} className="text-emerald-300" />
                <span>Duelo 1v1 Local</span>
              </button>
            </div>

            {/* Extra WCA Puzzles */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/40 mb-1.5">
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
                      className={`tap-press py-1.5 rounded-xl border text-[10px] font-mono font-semibold transition ${
                        active
                          ? 'bg-white/[0.16] border-white/30 text-white'
                          : 'bg-white/[0.03] border-white/[0.06] text-white/60 hover:text-white'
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
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/40 mb-1.5">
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
                    className={`tap-press py-1.5 px-2 rounded-xl border text-[11px] font-medium transition ${
                      item.val
                        ? 'bg-white/[0.14] border-white/25 text-white'
                        : 'bg-white/[0.03] border-white/[0.06] text-white/45 hover:text-white/80'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Session Goal Selector */}
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/40 mb-1.5">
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
                      style={
                        active && preset.ms !== null
                          ? {
                              borderColor: `${settings.accentColor}66`,
                              backgroundColor: `${settings.accentColor}22`,
                              color: settings.accentColor,
                            }
                          : undefined
                      }
                      className={`tap-press py-1 rounded-lg border text-[10px] font-mono font-semibold transition ${
                        active
                          ? 'bg-white/[0.12] border-white/25 text-white'
                          : 'bg-white/[0.03] border-white/[0.06] text-white/50 hover:text-white'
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
            className="p-2.5 rounded-2xl bg-[#121328]/95 border border-white/[0.1] backdrop-blur-xl space-y-2 shadow-xl"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                placeholder="Nome da nova sessão..."
                className="flex-1 bg-white/[0.06] border border-white/[0.08] rounded-full px-3 py-1 text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                className="tap-press px-3.5 py-1 rounded-full bg-white text-xs font-bold text-slate-950 active:scale-95 transition"
              >
                Criar
              </button>
            </div>

            <div className="space-y-1 text-[11px]">
              <span className="text-white/50 pl-1">Cubo da sessão:</span>
              <div className="grid grid-cols-5 gap-1">
                {ALL_EVENTS.map((ev) => (
                  <button
                    key={ev}
                    type="button"
                    onClick={() => setNewSessionEvent(ev)}
                    className={`tap-press py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                      newSessionEvent === ev
                        ? 'bg-white/[0.16] text-white'
                        : 'bg-white/[0.04] text-white/45 hover:text-white'
                    }`}
                  >
                    {SHORT_EVENT_LABELS[ev]}
                  </button>
                ))}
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
          <div className="p-3 rounded-2xl bg-[#121328]/95 border border-white/[0.1] backdrop-blur-xl space-y-3 text-xs shadow-2xl">
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(THEME_PRESETS) as ThemeId[]).map((tId) => {
                const preset = THEME_PRESETS[tId];
                const isSelected = settings.themeId === tId;
                return (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => handleSelectTheme(tId)}
                    className={`tap-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition-all duration-200 active:scale-95 ${
                      isSelected
                        ? 'border-white/30 bg-white/[0.12] text-white'
                        : 'border-white/[0.06] bg-white/[0.03] text-white/55 hover:text-white'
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

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.07]">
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
                        ? 'scale-125 ring-2 ring-white'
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
                className={`tap-press px-2.5 py-1 rounded-full border text-[11px] font-medium transition-all ${
                  settings.glowEnabled
                    ? 'bg-white/[0.12] border-white/[0.2] text-white'
                    : 'bg-white/[0.03] border-white/[0.06] text-white/45'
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
