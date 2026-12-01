import React, { useEffect, useRef, useState } from 'react';
import {
  getCasesByCategory,
  getYellowTopSetup,
  pickRandomTrainerCase,
  TrainerCase,
  TrainerCategory,
} from '../core/trainer';

interface TrainerModalProps {
  open: boolean;
  accentColor: string;
  onClose: () => void;
  onLoadIntoTimer: (setupScramble: string, label: string) => void;
}

const CATEGORIES: TrainerCategory[] = ['OLL', 'PLL', 'F2L'];

export function TrainerModal({
  open,
  accentColor,
  onClose,
  onLoadIntoTimer,
}: TrainerModalProps) {
  const [category, setCategory] = useState<TrainerCategory>('PLL');
  const [currentCase, setCurrentCase] = useState<TrainerCase>(() =>
    getCasesByCategory('PLL')[0]
  );
  const [showAlgorithm, setShowAlgorithm] = useState(true);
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
        // z2 puts Yellow on top (U) and White on bottom (D) for standard CFOP OLL/PLL/F2L
        el.setAttribute(
          'experimental-setup-alg',
          getYellowTopSetup(currentCase.setup)
        );
        el.style.width = '144px';
        el.style.height = '144px';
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

  const casesInCat = getCasesByCategory(category);

  const handleSelectCategory = (cat: TrainerCategory) => {
    setCategory(cat);
    setCurrentCase(getCasesByCategory(cat)[0]);
  };

  const handleNextRandom = () => {
    setCurrentCase((prev) => pickRandomTrainerCase(category, prev.id));
  };

  return (
    <div
      data-testid="trainer-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-popover-spring"
    >
      <div className="w-full max-w-sm tagda-bento-card rounded-3xl p-4 space-y-3 border border-white/[0.14] text-white max-h-[88dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45">
              TREINADOR 3×3
            </div>
            <h2 className="text-sm font-semibold text-white">
              OLL · PLL · F2L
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

        {/* Category Switch */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-slate-950/50 border border-white/[0.08]">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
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
                className={`tap-press py-1 rounded-full text-xs font-mono font-bold border transition ${
                  active
                    ? ''
                    : 'border-transparent text-white/50 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Active Case Card */}
        <div className="tagda-scramble-box rounded-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-white truncate">
              {currentCase.name}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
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
              className="w-[144px] h-[144px] flex items-center justify-center"
            />
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="bg-black/25 rounded-xl px-2.5 py-2 border border-white/[0.06]">
              <div className="text-[9px] font-mono uppercase tracking-wider text-white/40 mb-0.5">
                Setup (Embaralhar)
              </div>
              <div
                data-testid="trainer-setup-alg"
                className="font-mono text-white/90 leading-snug select-text"
              >
                {currentCase.setup}
              </div>
            </div>

            <div className="bg-black/25 rounded-xl px-2.5 py-2 border border-white/[0.06]">
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[9px] font-mono uppercase tracking-wider text-white/40">
                  Algoritmo Sugerido
                </span>
                <button
                  type="button"
                  onClick={() => setShowAlgorithm((v) => !v)}
                  className="text-[10px] font-mono text-white/55 hover:text-white"
                >
                  {showAlgorithm ? 'ocultar' : 'revelar'}
                </button>
              </div>
              <div
                style={{ color: showAlgorithm ? accentColor : undefined }}
                className={`font-mono font-semibold leading-snug ${
                  showAlgorithm ? '' : 'text-white/25 italic'
                }`}
              >
                {showAlgorithm
                  ? currentCase.algorithm
                  : 'Toque em revelar para ver'}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleNextRandom}
              className="tap-press py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-white"
            >
              Próximo aleatório
            </button>
            <button
              type="button"
              onClick={() => {
                onLoadIntoTimer(currentCase.setup, currentCase.name);
                onClose();
              }}
              style={{
                backgroundColor: `${accentColor}28`,
                borderColor: `${accentColor}66`,
                color: accentColor,
              }}
              className="tap-press py-2 rounded-xl border text-xs font-bold"
            >
              Treinar no Timer
            </button>
          </div>
        </div>

        {/* Compact Case Selector List */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-1 pr-0.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-white/35 px-1">
            Todos os casos ({casesInCat.length})
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {casesInCat.map((item) => {
              const selected = item.id === currentCase.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentCase(item)}
                  className={`tap-row px-2.5 py-1.5 rounded-xl text-left text-[11px] font-medium border transition ${
                    selected
                      ? 'bg-white/[0.12] border-white/25 text-white'
                      : 'bg-white/[0.03] border-white/[0.06] text-white/65 hover:text-white'
                  }`}
                >
                  <div className="truncate">{item.name}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
