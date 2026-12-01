import React, { useEffect, useRef, useState } from 'react';
import {
  getCasesByCategory,
  getGroupsByCategory,
  getYellowTopSetup,
  pickRandomTrainerCase,
  TrainerCase,
  TrainerCategory,
  TrainerPoolMode,
} from '../core/trainer';

interface TrainerModalProps {
  open: boolean;
  accentColor: string;
  customAlgorithms: Record<string, string>;
  selectedTrainerIds: string[];
  onSaveCustomAlgorithm: (caseId: string, algorithm: string | null) => void;
  onToggleSelectCase: (caseId: string) => void;
  onClearSelection: () => void;
  onClose: () => void;
  onLoadSingleCase: (trainerCase: TrainerCase) => void;
  onStartRandomDrill: (mode: TrainerPoolMode, group?: string | null) => void;
}

const CATEGORIES: TrainerCategory[] = ['OLL', 'PLL', 'F2L'];

export function TrainerModal({
  open,
  accentColor,
  customAlgorithms,
  selectedTrainerIds,
  onSaveCustomAlgorithm,
  onToggleSelectCase,
  onClearSelection,
  onClose,
  onLoadSingleCase,
  onStartRandomDrill,
}: TrainerModalProps) {
  const [category, setCategory] = useState<TrainerCategory>('PLL');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [currentCase, setCurrentCase] = useState<TrainerCase>(() =>
    getCasesByCategory('PLL')[0]
  );
  const [showAlgorithm, setShowAlgorithm] = useState(true);
  const [editingAlg, setEditingAlg] = useState(false);
  const [algDraft, setAlgDraft] = useState('');
  const cubeHolderRef = useRef<HTMLDivElement | null>(null);

  const isJsdom =
    typeof navigator !== 'undefined' &&
    /jsdom/i.test(navigator.userAgent || '');

  useEffect(() => {
    if (!open || isJsdom) return;
    let cancelled = false;

    import('cubing/twisty')
      .then(() => {
        if (cancelled || !cubeHolderRef.current) return;
        cubeHolderRef.current.innerHTML = '';
        const el = document.createElement('twisty-player');
        el.setAttribute('puzzle', '3x3x3');
        el.setAttribute('visualization', '3D');
        el.setAttribute('hint-facelets', 'floating');
        el.setAttribute('back-view', 'none');
        el.setAttribute('control-panel', 'none');
        el.setAttribute('background', 'none');
        el.setAttribute('camera-latitude', '38');
        el.setAttribute('tempo-scale', '0');
        el.setAttribute('alg', '');
        el.setAttribute(
          'experimental-setup-alg',
          getYellowTopSetup(currentCase.setup)
        );
        el.style.width = '128px';
        el.style.height = '128px';
        el.style.background = 'transparent';
        cubeHolderRef.current.appendChild(el);
      })
      .catch(() => {
        // Ignore in non-WebGL environments
      });

    return () => {
      cancelled = true;
    };
  }, [open, currentCase, isJsdom]);

  if (!open) return null;

  const groups = getGroupsByCategory(category);
  const allCasesInCat = getCasesByCategory(category);
  const visibleCases = selectedGroup
    ? allCasesInCat.filter((c) => c.group === selectedGroup)
    : allCasesInCat;

  const selectedSet = new Set(selectedTrainerIds);
  const customAlg = customAlgorithms[currentCase.id];
  const displayedAlgorithm = customAlg || currentCase.algorithm;

  const handleSelectCategory = (cat: TrainerCategory) => {
    setCategory(cat);
    setSelectedGroup(null);
    setEditingAlg(false);
    setCurrentCase(getCasesByCategory(cat)[0]);
  };

  const handleSelectGroup = (grp: string | null) => {
    setSelectedGroup(grp);
    setEditingAlg(false);
    const list = grp
      ? allCasesInCat.filter((c) => c.group === grp)
      : allCasesInCat;
    if (list.length > 0 && !list.some((c) => c.id === currentCase.id)) {
      setCurrentCase(list[0]);
    }
  };

  const handleNextRandom = () => {
    setEditingAlg(false);
    setCurrentCase((prev) =>
      pickRandomTrainerCase(category, prev.id, selectedGroup)
    );
  };

  const handleStartEditAlg = () => {
    setAlgDraft(displayedAlgorithm);
    setEditingAlg(true);
  };

  const handleSaveAlg = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = algDraft.trim();
    if (!trimmed || trimmed === currentCase.algorithm) {
      onSaveCustomAlgorithm(currentCase.id, null);
    } else {
      onSaveCustomAlgorithm(currentCase.id, trimmed);
    }
    setEditingAlg(false);
  };

  const randomDrillMode: TrainerPoolMode =
    selectedTrainerIds.length > 0 ? 'CUSTOM' : category;
  const randomDrillLabel =
    selectedTrainerIds.length > 0
      ? `Aleatório (${selectedTrainerIds.length} escolhidos)`
      : selectedGroup
      ? `Aleatório · ${selectedGroup}`
      : `Aleatório · Todos ${category}`;

  return (
    <div
      data-testid="trainer-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-3.5 animate-popover-spring"
    >
      <div className="w-full max-w-sm theme-menu-panel rounded-3xl p-4 space-y-2.5 max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45">
              SPEEDCUBEDB · J PERM
            </div>
            <h2 className="text-sm font-semibold text-white">
              Treinador CFOP Completo (119 casos)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar treinador"
            className="tap-press w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/[0.14] flex items-center justify-center text-white/70 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Direct Continuous Random Training Bar (All 119 OR Active Category / Custom Selection) */}
        <div className="grid grid-cols-12 gap-1.5">
          <button
            type="button"
            data-testid="trainer-start-random-btn"
            onClick={() => {
              onStartRandomDrill(
                randomDrillMode,
                selectedTrainerIds.length > 0 ? null : selectedGroup
              );
              onClose();
            }}
            style={{
              backgroundColor: `${accentColor}28`,
              borderColor: `${accentColor}70`,
              color: accentColor,
            }}
            className="col-span-8 tap-press py-2 px-2.5 rounded-xl border text-[11px] font-bold truncate"
          >
            ⚡ {randomDrillLabel}
          </button>
          <button
            type="button"
            data-testid="trainer-start-all-119-btn"
            onClick={() => {
              onStartRandomDrill('ALL', null);
              onClose();
            }}
            className="col-span-4 tap-press py-2 px-2 rounded-xl border border-amber-300/40 bg-amber-300/15 text-amber-200 text-[10px] font-mono font-bold truncate"
          >
            Todos (119)
          </button>
        </div>

        {/* Category Switch with Counts */}
        <div className="theme-pill grid grid-cols-3 gap-1 p-1 rounded-full">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            const count = getCasesByCategory(cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                style={
                  active
                    ? {
                        backgroundColor: `${accentColor}26`,
                        color: accentColor,
                        borderColor: `${accentColor}55`,
                      }
                    : undefined
                }
                className={`tap-press py-1 rounded-full text-[11px] font-mono font-bold border transition ${
                  active
                    ? ''
                    : 'border-transparent text-white/50 hover:text-white'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Horizontal Scrollable Group Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => handleSelectGroup(null)}
            style={
              selectedGroup === null
                ? {
                    backgroundColor: `${accentColor}24`,
                    borderColor: `${accentColor}66`,
                    color: accentColor,
                  }
                : undefined
            }
            className={`tap-press shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-mono border transition ${
              selectedGroup === null
                ? 'font-bold'
                : 'bg-white/[0.04] border-white/[0.08] text-white/55 hover:text-white'
            }`}
          >
            Todos
          </button>
          {groups.map((grp) => {
            const active = selectedGroup === grp;
            return (
              <button
                key={grp}
                type="button"
                onClick={() => handleSelectGroup(grp)}
                style={
                  active
                    ? {
                        backgroundColor: `${accentColor}24`,
                        borderColor: `${accentColor}66`,
                        color: accentColor,
                      }
                    : undefined
                }
                className={`tap-press shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-mono border transition ${
                  active
                    ? 'font-bold'
                    : 'bg-white/[0.04] border-white/[0.08] text-white/55 hover:text-white'
                }`}
              >
                {grp}
              </button>
            );
          })}
        </div>

        {/* Active Case Card */}
        <div className="tagda-scramble-box rounded-2xl p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-white truncate">
              {currentCase.name}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <span
                data-testid="yellow-top-badge"
                className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-300/15 border border-amber-300/35 text-amber-200"
              >
                Amarelo ↑
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.08] text-white/65">
                {currentCase.group}
              </span>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              ref={cubeHolderRef}
              data-testid="trainer-cube-preview"
              className="w-[128px] h-[128px] flex items-center justify-center"
            />
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="bg-black/25 rounded-xl px-2.5 py-1.5 border border-white/[0.06]">
              <div className="text-[9px] font-mono uppercase tracking-wider text-white/40 mb-0.5">
                Setup (Amarelo em cima)
              </div>
              <div
                data-testid="trainer-setup-alg"
                className="font-mono text-[11px] text-white/90 leading-snug select-text"
              >
                {currentCase.setup}
              </div>
            </div>

            <div className="bg-black/25 rounded-xl px-2.5 py-1.5 border border-white/[0.06]">
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[9px] font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
                  <span>Algoritmo</span>
                  {customAlg && (
                    <span className="px-1.5 rounded bg-emerald-400/15 text-emerald-200 normal-case">
                      Personalizado
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  {!editingAlg && (
                    <button
                      type="button"
                      data-testid="edit-alg-btn"
                      onClick={handleStartEditAlg}
                      className="text-white/55 hover:text-white"
                    >
                      editar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowAlgorithm((v) => !v)}
                    className="text-white/55 hover:text-white"
                  >
                    {showAlgorithm ? 'ocultar' : 'revelar'}
                  </button>
                </div>
              </div>

              {editingAlg ? (
                <form onSubmit={handleSaveAlg} className="space-y-1.5 mt-1">
                  <input
                    type="text"
                    data-testid="custom-alg-input"
                    value={algDraft}
                    onChange={(e) => setAlgDraft(e.target.value)}
                    placeholder="Digite seu algoritmo..."
                    className="w-full bg-white/[0.08] border border-white/20 rounded-lg px-2 py-1 font-mono text-[11px] text-white focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-1.5 text-[10px]">
                    {customAlg ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSaveCustomAlgorithm(currentCase.id, null);
                          setEditingAlg(false);
                        }}
                        className="text-amber-200/80 hover:text-amber-200 font-mono"
                      >
                        restaurar padrão
                      </button>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingAlg(false)}
                        className="px-2 py-0.5 rounded bg-white/[0.07] text-white/70"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        data-testid="save-custom-alg-btn"
                        className="px-2.5 py-0.5 rounded bg-white text-slate-950 font-bold"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div
                  data-testid="trainer-active-alg"
                  style={{ color: showAlgorithm ? accentColor : undefined }}
                  className={`font-mono text-[11px] font-semibold leading-snug ${
                    showAlgorithm ? '' : 'text-white/25 italic'
                  }`}
                >
                  {showAlgorithm
                    ? displayedAlgorithm
                    : 'Toque em revelar para ver'}
                </div>
              )}
            </div>
          </div>

          {/* Single-Case Quick Actions */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleNextRandom}
              className="tap-press py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-[11px] font-semibold text-white"
            >
              Ver outro caso
            </button>
            <button
              type="button"
              onClick={() => {
                onLoadSingleCase(currentCase);
                onClose();
              }}
              className="tap-press py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-[11px] font-semibold text-white"
            >
              Treinar no Timer
            </button>
          </div>
        </div>

        {/* Compact Case Selector List with Optional + Selection */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-1 pr-0.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-white/40 px-1">
            <span>
              {selectedTrainerIds.length > 0
                ? `${selectedTrainerIds.length} selecionado(s) para sorteio`
                : `Sem seleção = todos aleatórios (${visibleCases.length})`}
            </span>
            {selectedTrainerIds.length > 0 && (
              <button
                type="button"
                data-testid="clear-trainer-selection-btn"
                onClick={onClearSelection}
                className="text-red-300 hover:text-red-200"
              >
                limpar
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {visibleCases.map((item) => {
              const viewing = item.id === currentCase.id;
              const isPicked = selectedSet.has(item.id);
              return (
                <div
                  key={item.id}
                  style={
                    viewing
                      ? {
                          backgroundColor: `${accentColor}22`,
                          borderColor: `${accentColor}66`,
                        }
                      : undefined
                  }
                  className={`rounded-xl border flex items-center justify-between overflow-hidden transition ${
                    viewing
                      ? ''
                      : 'bg-white/[0.04] border-white/[0.08]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAlg(false);
                      setCurrentCase(item);
                    }}
                    style={viewing ? { color: accentColor } : undefined}
                    className={`flex-1 min-w-0 px-1.5 py-1.5 text-left text-[10px] font-mono truncate ${
                      viewing
                        ? 'font-bold'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {item.name}
                  </button>
                  <button
                    type="button"
                    data-testid={`pick-case-${item.id}`}
                    title={
                      isPicked
                        ? 'Remover da seleção'
                        : 'Adicionar à seleção para treinar'
                    }
                    aria-label={
                      isPicked
                        ? `Remover ${item.name} da seleção`
                        : `Adicionar ${item.name} à seleção`
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSelectCase(item.id);
                    }}
                    style={
                      isPicked
                        ? { backgroundColor: accentColor, color: '#0f172a' }
                        : undefined
                    }
                    className={`tap-press w-5 h-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      isPicked
                        ? ''
                        : 'bg-white/[0.05] text-white/45 hover:text-white'
                    }`}
                  >
                    {isPicked ? '✓' : '+'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
