import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Eye, EyeOff, Plus, SlidersHorizontal } from 'lucide-react';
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

          {/* Minimalist Event Switcher: Clean inline tabs with accent underline */}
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
                  className={`relative h-7 px-2 rounded-[5px] text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'text-[#ededed] bg-white/[0.06]'
                      : 'text-[#686870] hover:text-[#9e9ea6]'
                  }`}
                >
                  {SHORT_EVENT_NAMES[ev]}
                </button>
              );
            })}
          </div>

          <span className="text-white/[0.12] text-xs select-none">/</span>

          {/* Minimalist Session Trigger */}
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
              className="inline-flex items-center gap-1 h-7 px-2 rounded-[5px] hover:bg-white/[0.05] text-xs font-medium text-[#9e9ea6] hover:text-[#ededed] transition-colors duration-150 max-w-[120px]"
            >
              <span className="truncate">{activeSession.name}</span>
              <ChevronDown
                size={12}
                strokeWidth={1.5}
                className={`text-[#686870] shrink-0 transition-transform duration-150 ${
                  sessionDropdownOpen ? 'rotate-180' : 'rotate-0'
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            <div
              data-testid="session-dropdown-menu"
              data-open={sessionDropdownOpen ? 'true' : 'false'}
              className={`absolute left-0 top-full mt-1.5 w-52 p-1 rounded-[10px] bg-[#141417] border border-white/[0.08] shadow-[0_12px_28px_rgba(0,0,0,0.65)] origin-top-left transition-[transform,opacity] duration-150 z-50 ${
                sessionDropdownOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-[0.97] -translate-y-1 pointer-events-none'
              }`}
            >
              <div className="max-h-44 overflow-y-auto space-y-0.5">
                {sessions.map((s) => {
                  const isCurrent = s.id === activeSession.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      data-testid={`session-option-${s.id}`}
                      onClick={() => {
                        onSelectSession(s.id);
                        setSessionDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between h-7 px-2.5 rounded-[6px] text-left text-xs transition-colors duration-150 ${
                        isCurrent
                          ? 'bg-white/[0.07] text-[#ededed] font-medium'
                          : 'text-[#9e9ea6] hover:bg-white/[0.04] hover:text-[#ededed]'
                      }`}
                    >
                      <span className="truncate">{s.name}</span>
                      <span className="flex items-center gap-1 shrink-0 font-mono text-[11px] text-[#686870] tabular-nums">
                        <span>{SHORT_EVENT_NAMES[s.event]}</span>
                        <span>·{s.solves.length}</span>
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
                  className="w-full flex items-center gap-1.5 h-7 px-2.5 rounded-[6px] text-left text-xs text-[#9e9ea6] hover:text-[#ededed] hover:bg-white/[0.04] transition-colors duration-150"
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
            className={`h-7 px-2 rounded-[5px] text-xs font-mono transition-colors duration-150 ${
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
            className={`h-7 w-7 rounded-[5px] flex items-center justify-center transition-colors duration-150 ${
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
            className={`inline-flex items-center gap-1 h-7 px-2 rounded-[5px] text-xs font-medium transition-colors duration-150 ${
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

      {/* Create Session Popover */}
      {creatingSession && (
        <form
          data-testid="create-session-drawer"
          data-open="true"
          onSubmit={handleCreateSubmit}
          className="mt-2 p-2.5 rounded-[10px] bg-[#141417] border border-white/[0.08] space-y-2"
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
              className="h-7 px-3 rounded-[6px] bg-[#ededed] text-xs font-medium text-[#0e0e10]"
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
                  className={`h-6 px-2 rounded-[4px] text-xs font-medium transition-colors ${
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
      )}

      {/* Appearance Popover */}
      <div
        data-testid="theme-drawer"
        data-open={showAppearance ? 'true' : 'false'}
        className={
          showAppearance
            ? 'mt-2 p-2.5 rounded-[10px] bg-[#141417] border border-white/[0.08] space-y-2.5 text-xs'
            : 'hidden'
        }
      >
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(THEME_PRESETS) as ThemeId[]).map((tId) => {
            const preset = THEME_PRESETS[tId];
            const isSelected = settings.themeId === tId;
            return (
              <button
                key={tId}
                type="button"
                onClick={() => handleSelectTheme(tId)}
                className={`flex items-center gap-1.5 h-7 px-2 rounded-[6px] border text-xs transition-colors duration-150 ${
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
                onClick={() => onUpdateSettings({ accentColor: item.color })}
                style={{ backgroundColor: item.color }}
                className={`w-3.5 h-3.5 rounded-full transition-transform duration-150 ${
                  settings.accentColor === item.color
                    ? 'scale-110 ring-1 ring-[#ededed] ring-offset-2 ring-offset-[#141417]'
                    : 'opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
