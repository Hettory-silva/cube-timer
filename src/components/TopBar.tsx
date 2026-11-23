import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, Eye, EyeOff, Plus, SlidersHorizontal } from 'lucide-react';
import { CubeEvent, EVENT_LABELS } from '../core/scramble';
import {
  AccentColor,
  AppearanceSettings,
  SessionData,
  THEME_PRESETS,
  ThemeId,
} from '../storage/useStore';

const ACCENT_PALETTE: { color: AccentColor; label: string }[] = [
  { color: '#fbbf24', label: 'Âmbar' },
  { color: '#fb923c', label: 'Coral' },
  { color: '#34d399', label: 'Sálvia' },
  { color: '#38bdf8', label: 'Cobalto' },
  { color: '#2dd4bf', label: 'Turquesa' },
];

const EVENT_ORDER: CubeEvent[] = ['3x3', '2x2', '4x4', 'pyra'];

const SHORT_EVENT_NAMES: Record<CubeEvent, string> = {
  '3x3': '3×3',
  '2x2': '2×2',
  '4x4': '4×4',
  pyra: 'Pyra',
};

interface TopBarProps {
  selectedEvent: CubeEvent;
  sessions: SessionData[];
  activeSession: SessionData;
  settings: AppearanceSettings;
  onSelectEvent: (event: CubeEvent) => void;
  onSelectSession: (sessionId: string) => void;
  onCreateSession: (name: string, chosenEvent: CubeEvent) => void;
  onUpdateSettings: (partial: Partial<AppearanceSettings>) => void;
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
}: TopBarProps) {
  const [showAppearance, setShowAppearance] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);
  const [sessionDropdownOpen, setSessionDropdownOpen] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [newSessionEvent, setNewSessionEvent] =
    useState<CubeEvent>(selectedEvent);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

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
    setCreatingSession((v) => !v);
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

  return (
    <header className="relative z-30 px-5 pt-3 pb-2 border-b border-white/[0.06]">
      {/* Minimalist Typographic Top Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <select
            aria-label="Modalidade do cubo"
            value={selectedEvent}
            onChange={(e) => onSelectEvent(e.target.value as CubeEvent)}
            className="sr-only"
          >
            {(Object.keys(EVENT_LABELS) as CubeEvent[]).map((ev) => (
              <option key={ev} value={ev}>
                {EVENT_LABELS[ev]}
              </option>
            ))}
          </select>

          {/* Minimalist Event Switcher */}
          <div
            title="Cubo da sessão"
            className="flex items-center gap-0.5 shrink-0"
          >
            {EVENT_ORDER.map((ev) => {
              const active = selectedEvent === ev;
              return (
                <button
                  key={ev}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className={`tap-press relative h-7 px-2 rounded-[5px] text-xs font-medium ${
                    active
                      ? 'text-[#ededed] bg-white/[0.08]'
                      : 'text-[#686870] hover:text-[#9e9ea6]'
                  }`}
                >
                  {SHORT_EVENT_NAMES[ev]}
                </button>
              );
            })}
          </div>

          <span className="text-white/[0.12] text-xs select-none">/</span>

          {/* Minimalist Session Trigger & Animated Dropbox */}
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
              className={`tap-press inline-flex items-center gap-1 h-7 px-2 rounded-[5px] text-xs font-medium max-w-[120px] ${
                sessionDropdownOpen
                  ? 'bg-white/[0.08] text-[#ededed]'
                  : 'hover:bg-white/[0.05] text-[#9e9ea6] hover:text-[#ededed]'
              }`}
            >
              <span className="truncate">{activeSession.name}</span>
              <ChevronDown
                size={12}
                strokeWidth={1.5}
                className={`text-[#686870] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  sessionDropdownOpen ? 'rotate-180 text-[#ededed]' : 'rotate-0'
                }`}
              />
            </button>

            {/* Animated Dropbox Menu with staggered item cascade */}
            <div
              data-testid="session-dropdown-menu"
              data-open={sessionDropdownOpen ? 'true' : 'false'}
              className={`absolute left-0 top-full mt-1.5 w-56 p-1.5 rounded-[10px] bg-[#141417]/95 backdrop-blur-md border border-white/[0.1] shadow-[0_16px_36px_rgba(0,0,0,0.75)] origin-top-left transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] z-50 ${
                sessionDropdownOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-[0.94] -translate-y-2 pointer-events-none'
              }`}
            >
              <div className="max-h-44 overflow-y-auto space-y-0.5">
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
                      className={`tap-row w-full flex items-center justify-between h-8 px-2.5 rounded-[6px] text-left text-xs transition-[transform,opacity,background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        sessionDropdownOpen
                          ? 'opacity-100 translate-x-0'
                          : 'opacity-0 -translate-x-1.5'
                      } ${
                        isCurrent
                          ? 'bg-white/[0.08] text-[#ededed] font-medium'
                          : 'text-[#9e9ea6] hover:bg-white/[0.05] hover:translate-x-0.5 hover:text-[#ededed]'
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
                      <span className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] text-[#686870] tabular-nums">
                        <span>{SHORT_EVENT_NAMES[s.event]}</span>
                        <span>·{s.solves.length}</span>
                        {isCurrent && (
                          <Check
                            size={12}
                            strokeWidth={1.75}
                            style={{ color: settings.accentColor }}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 pt-1 border-t border-white/[0.06]">
                <button
                  type="button"
                  aria-label="Nova sessão"
                  onClick={handleOpenCreateSession}
                  className="tap-row w-full flex items-center gap-1.5 h-7 px-2.5 rounded-[6px] text-left text-xs text-[#9e9ea6] hover:text-[#ededed] hover:bg-white/[0.05]"
                >
                  <Plus size={13} strokeWidth={1.5} className="text-[#686870]" />
                  <span>Nova sessão</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Minimalist Right Controls */}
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
            className={`tap-press h-7 px-2 rounded-[5px] text-xs font-mono ${
              settings.inspectionEnabled
                ? 'bg-white/[0.07] text-[#ededed]'
                : 'text-[#686870] hover:text-[#9e9ea6]'
            }`}
          >
            15s
          </button>

          <button
            type="button"
            onClick={() => setShowAppearance((v) => !v)}
            aria-label="Aparência"
            title="Superfície e cor de destaque"
            className={`tap-press h-7 w-7 rounded-[5px] flex items-center justify-center ${
              showAppearance
                ? 'bg-white/[0.07] text-[#ededed]'
                : 'text-[#686870] hover:text-[#ededed]'
            }`}
          >
            <SlidersHorizontal size={13} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ zenMode: !settings.zenMode })}
            aria-label={settings.zenMode ? 'Sair do Modo Zen' : 'Modo Zen'}
            className={`tap-press inline-flex items-center gap-1 h-7 px-2 rounded-[5px] text-xs font-medium ${
              settings.zenMode
                ? 'bg-white/[0.07] text-[#ededed]'
                : 'text-[#686870] hover:text-[#ededed]'
            }`}
          >
            {settings.zenMode ? (
              <EyeOff size={13} strokeWidth={1.5} />
            ) : (
              <Eye size={13} strokeWidth={1.5} />
            )}
            <span>{settings.zenMode ? 'Sair' : 'Zen'}</span>
          </button>
        </div>
      </div>

      {/* Animated Create Session Popover */}
      <div
        data-testid="create-session-drawer"
        data-open={creatingSession ? 'true' : 'false'}
        className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          creatingSession
            ? 'grid-rows-[1fr] opacity-100 mt-2'
            : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <form
            onSubmit={handleCreateSubmit}
            className="p-2.5 rounded-[10px] bg-[#141417] border border-white/[0.08] space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                placeholder="Nome da sessão"
                className="flex-1 h-7 bg-[#0e0e10] border border-white/[0.08] rounded-[6px] px-2.5 text-xs text-[#ededed] placeholder:text-[#686870] focus:outline-none focus:border-white/[0.2]"
              />
              <button
                type="submit"
                className="tap-press h-7 px-3 rounded-[6px] bg-[#ededed] text-xs font-medium text-[#0e0e10]"
              >
                Criar
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#9e9ea6]">Cubo da sessão</span>
              <div className="flex items-center gap-1">
                {EVENT_ORDER.map((ev) => (
                  <button
                    key={ev}
                    type="button"
                    onClick={() => setNewSessionEvent(ev)}
                    className={`tap-press h-6 px-2 rounded-[4px] text-xs font-medium ${
                      newSessionEvent === ev
                        ? 'bg-white/[0.08] text-[#ededed]'
                        : 'text-[#686870]'
                    }`}
                  >
                    {SHORT_EVENT_NAMES[ev]}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Animated Appearance Popover */}
      <div
        data-testid="theme-drawer"
        data-open={showAppearance ? 'true' : 'false'}
        className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showAppearance
            ? 'grid-rows-[1fr] opacity-100 mt-2'
            : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="p-2.5 rounded-[10px] bg-[#141417] border border-white/[0.08] space-y-2.5 text-xs">
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(THEME_PRESETS) as ThemeId[]).map((tId) => {
                const preset = THEME_PRESETS[tId];
                const isSelected = settings.themeId === tId;
                return (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => handleSelectTheme(tId)}
                    className={`tap-press flex items-center gap-1.5 h-7 px-2 rounded-[6px] border text-xs ${
                      isSelected
                        ? 'border-white/[0.18] bg-white/[0.06] text-[#ededed]'
                        : 'border-white/[0.06] bg-transparent text-[#9e9ea6] hover:text-[#ededed]'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: preset.bg }}
                      className="w-2.5 h-2.5 rounded-full border border-white/20 shrink-0"
                    />
                    <span className="truncate">{preset.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
              <span className="text-xs text-[#9e9ea6]">Destaque</span>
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
                    className={`tap-press w-3.5 h-3.5 rounded-full ${
                      settings.accentColor === item.color
                        ? 'scale-110 ring-1 ring-[#ededed] ring-offset-2 ring-offset-[#141417]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
