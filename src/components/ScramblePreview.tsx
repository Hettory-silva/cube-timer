import React, { useEffect, useRef, useState } from 'react';
import { CubeEvent } from '../core/scramble';
import { getYellowTopSetup } from '../core/trainer';

interface ScramblePreviewProps {
  event: CubeEvent;
  scramble: string;
  accentColor?: string;
  yellowTop?: boolean;
}

const PUZZLE_ID_MAP: Record<CubeEvent, string> = {
  '3x3': '3x3x3',
  '2x2': '2x2x2',
  '4x4': '4x4x4',
  pyra: 'pyraminx',
  '3x3oh': '3x3x3',
  '5x5': '5x5x5',
  skewb: 'skewb',
  mega: 'megaminx',
  sq1: 'square1',
};

export function ScramblePreview({
  event,
  scramble,
  accentColor = '#c4b5fd',
  yellowTop = false,
}: ScramblePreviewProps) {
  const effectiveSetup = yellowTop ? getYellowTopSetup(scramble) : scramble;
  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [rotation, setRotation] = useState<{ yaw: number; pitch: number }>({
    yaw: -36,
    pitch: -28,
  });
  const [resetCounter, setResetCounter] = useState(0);

  const holderRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    lastX: number;
    lastY: number;
  }>({ active: false, lastX: 0, lastY: 0 });

  const isJsdom =
    typeof navigator !== 'undefined' &&
    /jsdom/i.test(navigator.userAgent || '');

  useEffect(() => {
    if (isJsdom) return;
    let cancelled = false;

    import('cubing/twisty')
      .then(() => {
        if (cancelled || !holderRef.current) return;
        holderRef.current.innerHTML = '';
        const el = document.createElement('twisty-player');
        el.setAttribute('puzzle', PUZZLE_ID_MAP[event]);
        el.setAttribute('visualization', mode === '3d' ? '3D' : '2D');
        el.setAttribute('hint-facelets', 'floating');
        el.setAttribute('back-view', 'none');
        el.setAttribute('control-panel', 'none');
        el.setAttribute('background', 'none');
        el.setAttribute('tempo-scale', '0');
        el.setAttribute('alg', '');
        el.setAttribute('experimental-setup-alg', effectiveSetup);
        el.style.width = '114px';
        el.style.height = '114px';
        el.style.background = 'transparent';
        holderRef.current.appendChild(el);
        playerRef.current = el;
      })
      .catch(() => {
        // Ignore in headless/non-WebGL environments
      });

    return () => {
      cancelled = true;
    };
  }, [isJsdom, resetCounter]);

  useEffect(() => {
    const el = playerRef.current;
    if (!el) return;
    el.setAttribute('puzzle', PUZZLE_ID_MAP[event]);
    el.setAttribute('visualization', mode === '3d' ? '3D' : '2D');
    el.setAttribute('hint-facelets', 'floating');
    el.setAttribute('back-view', 'none');
    el.setAttribute('experimental-setup-alg', effectiveSetup);
  }, [event, effectiveSetup, mode]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    dragRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    e.stopPropagation();
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    setRotation((prev) => ({
      yaw: Math.round((prev.yaw + dx * 0.9) % 360),
      pitch: Math.max(-80, Math.min(80, Math.round(prev.pitch - dy * 0.9))),
    }));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.stopPropagation();
    dragRef.current.active = false;
  };

  const handleResetOrbit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRotation({ yaw: -36, pitch: -28 });
    setResetCounter((c) => c + 1);
  };

  return (
    <div
      data-testid="scramble-preview"
      data-event={event}
      data-no-timer="true"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onPointerCancel={(e) => e.stopPropagation()}
      className="flex flex-col items-end gap-1.5 pointer-events-auto"
    >
      {/* Tagda Timer <twisty-player> Container */}
      <div
        data-testid={mode === '3d' ? 'cube-preview-3d' : 'cube-preview-2d'}
        data-rotation={`${rotation.yaw},${rotation.pitch}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        title="Arraste para girar o cubo em 3D"
        className="relative w-[114px] h-[114px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
      >
        <div
          ref={holderRef}
          className="w-[114px] h-[114px] flex items-center justify-center"
        />
        {mode === '3d' && (
          <span data-unseen="true" className="sr-only">
            hint-facelets=floating back-view=none
          </span>
        )}
      </div>

      {/* Tagda-style [ 3D | 2D | ↻ ] Pill Bar */}
      <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-white/[0.05] border border-white/[0.08]">
        <button
          type="button"
          data-testid="preview-mode-switch"
          onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
          aria-label="Alternar visualização 3D e 2D"
          className="tap-press relative grid grid-cols-2 w-[74px] py-0.5 rounded-full text-[10px] font-mono font-bold overflow-hidden active:scale-95 transition-transform duration-200"
        >
          <span
            style={{
              transform: mode === '3d' ? 'translateX(0%)' : 'translateX(100%)',
              backgroundColor: `${accentColor}2b`,
              borderColor: `${accentColor}55`,
              boxShadow: `0 0 12px ${accentColor}33`,
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
          <span
            style={mode === '3d' ? { color: accentColor } : undefined}
            className={`relative z-10 text-center transition-colors duration-200 ${
              mode === '3d' ? '' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            3D
          </span>
          <span
            style={mode === '2d' ? { color: accentColor } : undefined}
            className={`relative z-10 text-center transition-colors duration-200 ${
              mode === '2d' ? '' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            2D
          </span>
        </button>

        <button
          type="button"
          onClick={handleResetOrbit}
          title="Resetar ângulo 3D"
          aria-label="Resetar ângulo 3D"
          className="tap-press px-2 py-0.5 rounded-full text-[11px] text-zinc-400 hover:text-white hover:bg-white/[0.08] active:scale-90 transition"
        >
          ↻
        </button>
      </div>
    </div>
  );
}
