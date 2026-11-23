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

  const activeEventIndex = Math.max(0, EVENT_ORDER.indexOf(selectedEvent));
  const newSessionEventIndex = Math.max(
    0,
    EVENT_ORDER.indexOf(newSessionEvent)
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
    <header className="relative z-30 px-4 pt-3 pb-2">
      {/* Quiet Graphite Navigation Row (h-8 / 32px controls, 8px radius, 4px grid) */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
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

          {/* Segmented Control: 10px outer radius, 4px padding -> 6px inner radius */}
          <div
            title="Cubo da sessão"
            className="relative grid grid-cols-4 w-[132px] h-8 p-1 rounded-[10px] bg-[#18181a] border border-white/[0.08] shrink-0"
          >
            <div
              style={{
                transform: `translateX(${activeEventIndex * 100}%)`,
              }}
              className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/4)] rounded-[6px] bg-[#222225] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {EVENT_ORDER.map((ev) => {
              const active = selectedEvent === ev;
              return (
                <button
                  key={ev}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className={`relative z-10 rounded-[6px] text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'text-[#ededed]'
                      : 'text-[#7e7e85] hover:text-[#a1a1a6]'
                  }`}
                >
                  {SHORT_EVENT_NAMES[ev]}
                </button>
              );
            })}
          </div>

          {/* Session Dropdown Control (8px radius, 32px tall) */}
          <div className="relative min-w-0 flex-1 max-w-[124px]" ref={dropdownRef}>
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
              className="w-full inline-flex items-center justify-between gap-1 h-8 px-2.5 rounded-[8px] bg-[#18181a] hover:bg-[#222225] border border-white/[0.08] text-xs font-medium text-[#ededed] active:scale-[0.98] transition-[background-color,transform] duration-150 min-w-0"
            >
              <span className="truncate">{activeSession.name}</span>
              <ChevronDown
                size={13}
                strokeWidth={1.5}
                className={`text-[#7e7e85] shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  sessionDropdownOpen ? 'rotate-180' : 'rotate-0'
                }`}
              />
            </button>

            {/* Dropdown Menu: 14px outer radius, 6px padding -> 8px inner row radius */}
            <div
              data-testid="session-dropdown-menu"
              data-open={sessionDropdownOpen ? 'true' : 'false'}
              className={`absolute left-0 top-full mt-2 w-56 p-1.5 rounded-[14px] bg-[#19191b] border border-white/[0.08] shadow-[0_12px_24px_rgba(0,0,0,0.5)] origin-top-left transition-[transform,opacity] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] z-50 ${
                sessionDropdownOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-[0.97] -translate-y-1.5 pointer-events-none'
              }`}
            >
              <div className="max-h-48 overflow-y-auto space-y-0.5">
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
                      className={`w-full flex items-center justify-between h-8 px-2.5 rounded-[8px] text-left text-xs transition-colors duration-150 ${
                        isCurrent
                          ? 'bg-[#232325] text-[#ededed] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                          : 'text-[#a1a1a6] hover:bg-[#232325]/60 hover:text-[#ededed]'
                      }`}
                    >
                      <span className="truncate">{s.name}</span>
                      <span className="flex items-center gap-1.5 shrink-0 font-mono text-xs text-[#85858b] tabular-nums">
                        <span>{SHORT_EVENT_NAMES[s.event]}</span>
                        <span>· {s.solves.length}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 pt-1 border-t border-white/[0.08]">
                <button
                  type="button"
                  aria-label="Nova sessão"
                  onClick={handleOpenCreateSession}
                  className="w-full flex items-center gap-2 h-8 px-2.5 rounded-[8px] text-left text-xs text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325]/60 transition-colors duration-150"
                >
                  <Plus size={14} strokeWidth={1.5} className="text-[#85858b]" />
                  <span>Nova sessão</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Controls: Tactile Keycap 15s, Appearance, Zen */}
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
            className={`h-8 px-2 rounded-[8px] border text-xs font-mono font-medium transition-colors duration-150 active:scale-[0.98] ${
              settings.inspectionEnabled
                ? 'bg-[#222225] border-white/[0.14] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                : 'bg-[#18181a] border-white/[0.08] text-[#7e7e85] hover:text-[#a1a1a6]'
            }`}
          >
            15s
          </button>

          <button
            type="button"
            onClick={() => setShowAppearance((v) => !v)}
            aria-label="Aparência"
            title="Superfície e cor de destaque"
            className={`h-8 w-8 rounded-[8px] border flex items-center justify-center transition-colors duration-150 active:scale-[0.98] ${
              showAppearance
                ? 'bg-[#222225] border-white/[0.14] text-[#ededed]'
                : 'bg-[#18181a] border-white/[0.08] text-[#7e7e85] hover:text-[#ededed]'
            }`}
          >
            <SlidersHorizontal size={14} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ zenMode: !settings.zenMode })}
            aria-label={settings.zenMode ? 'Sair do Modo Zen' : 'Modo Zen'}
            className={`inline-flex items-center gap-1 h-8 px-2 rounded-[8px] border text-xs font-medium transition-colors duration-150 active:scale-[0.98] ${
              settings.zenMode
                ? 'bg-[#222225] border-white/[0.14] text-[#ededed]'
                : 'bg-[#18181a] border-white/[0.08] text-[#a1a1a6] hover:text-[#ededed]'
            }`}
          >
            {settings.zenMode ? (
              <EyeOff size={13} strokeWidth={1.5} className="text-[#7e7e85]" />
            ) : (
              <Eye size={13} strokeWidth={1.5} className="text-[#7e7e85]" />
            )}
            <span>{settings.zenMode ? 'Sair' : 'Zen'}</span>
          </button>
        </div>
      </div>

      {/* Create Session Panel (14px outer radius, 12px padding -> 8px inner controls) */}
      {creatingSession && (
        <form
          data-testid="create-session-drawer"
          data-open="true"
          onSubmit={handleCreateSubmit}
          className="mt-2 p-3 rounded-[14px] bg-[#19191b] border border-white/[0.08] space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newSessionName}
              onChange={(e) => setNewSessionName(e.target.value)}
              placeholder="Nome da sessão"
              className="flex-1 h-8 bg-[#232325] border border-white/[0.08] rounded-[8px] px-3 text-xs text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-white/[0.2]"
            />
            <button
              type="submit"
              className="h-8 px-3.5 rounded-[8px] bg-[#ededed] text-xs font-medium text-[#141415] active:scale-[0.98] transition-transform duration-150"
            >
              Criar
            </button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#a1a1a6]">Cubo da sessão</span>
            <div className="relative grid grid-cols-4 w-[160px] h-7 p-0.5 rounded-[8px] bg-[#141415] border border-white/[0.08]">
              <div
                style={{
                  transform: `translateX(${newSessionEventIndex * 100}%)`,
                }}
                className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc((100%-4px)/4)] rounded-[6px] bg-[#232325] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              {EVENT_ORDER.map((ev) => (
                <button
                  key={ev}
                  type="button"
                  onClick={() => setNewSessionEvent(ev)}
                  className={`relative z-10 text-xs font-medium transition-colors ${
                    newSessionEvent === ev
                      ? 'text-[#ededed]'
                      : 'text-[#85858b]'
                  }`}
                >
                  {SHORT_EVENT_NAMES[ev]}
                </button>
              ))}
            </div>
          </div>
        </form>
      )}

      {/* Appearance Panel (Neutral Ramps + Single Accent Choice) */}
      <div
        data-testid="theme-drawer"
        data-open={showAppearance ? 'true' : 'false'}
        className={
          showAppearance
            ? 'mt-2 p-3 rounded-[14px] bg-[#19191b] border border-white/[0.08] space-y-3 text-xs'
            : 'hidden'
        }
      >
        <div>
          <div className="text-xs text-[#a1a1a6] mb-2">Superfície</div>
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(THEME_PRESETS) as ThemeId[]).map((tId) => {
              const preset = THEME_PRESETS[tId];
              const isSelected = settings.themeId === tId;
              return (
                <button
                  key={tId}
                  type="button"
                  onClick={() => handleSelectTheme(tId)}
                  className={`flex items-center gap-2 h-8 px-2.5 rounded-[8px] border text-xs font-medium transition-colors duration-150 ${
                    isSelected
                      ? 'border-white/[0.18] bg-[#232325] text-[#ededed]'
                      : 'border-white/[0.08] bg-[#141415] text-[#a1a1a6] hover:text-[#ededed]'
                  }`}
                >
                  <span
                    style={{ backgroundColor: preset.bg }}
                    className="w-3 h-3 rounded-[4px] border border-white/20 shrink-0"
                  />
                  <span className="truncate">{preset.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.08]">
          <span className="text-xs text-[#a1a1a6]">Cor de destaque</span>
          <div className="flex items-center gap-2">
            {ACCENT_PALETTE.map((item) => (
              <button
                key={item.color}
                type="button"
                title={item.label}
                aria-label={`Cor ${item.label}`}
                onClick={() => onUpdateSettings({ accentColor: item.color })}
                style={{ backgroundColor: item.color }}
                className={`w-4 h-4 rounded-[4px] transition-transform duration-150 ${
                  settings.accentColor === item.color
                    ? 'scale-110 ring-1 ring-[#ededed] ring-offset-2 ring-offset-[#19191b]'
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
