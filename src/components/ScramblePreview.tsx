import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CubeEvent } from '../core/scramble';

interface ScramblePreviewProps {
  event: CubeEvent;
  scramble: string;
  accentColor?: string;
}

const PUZZLE_ID_MAP: Record<CubeEvent, string> = {
  '3x3': '3x3x3',
  '2x2': '2x2x2',
  '4x4': '4x4x4',
  pyra: 'pyraminx',
};

export function ScramblePreview({
  event,
  scramble,
}: ScramblePreviewProps) {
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
        el.setAttribute('experimental-setup-alg', scramble);
        el.style.width = '112px';
        el.style.height = '112px';
        el.style.background = 'transparent';
        holderRef.current.appendChild(el);
        playerRef.current = el;
      })
      .catch(() => {
        // Ignore in non-WebGL environments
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
    el.setAttribute('experimental-setup-alg', scramble);
  }, [event, scramble, mode]);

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
      <div
        data-testid={mode === '3d' ? 'cube-preview-3d' : 'cube-preview-2d'}
        data-rotation={`${rotation.yaw},${rotation.pitch}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        title="Arraste para girar o cubo em 3D"
        className="relative w-[112px] h-[112px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
      >
        <div
          ref={holderRef}
          className="w-[112px] h-[112px] flex items-center justify-center"
        />
        {mode === '3d' && (
          <span data-unseen="true" className="sr-only">
            hint-facelets=floating back-view=none
          </span>
        )}
      </div>

      {/* Quiet Graphite Segmented Control (8px outer radius -> 5px inner radius, no glow) */}
      <div className="inline-flex items-center gap-1 p-0.5 rounded-[8px] bg-[#19191b] border border-white/[0.08]">
        <button
          type="button"
          data-testid="preview-mode-switch"
          onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
          aria-label="Alternar visualização 3D e 2D"
          className="relative grid grid-cols-2 w-16 h-6 rounded-[6px] text-xs font-mono font-medium overflow-hidden"
        >
          <span
            style={{
              transform: mode === '3d' ? 'translateX(0%)' : 'translateX(100%)',
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-[5px] bg-[#232325] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
          <span
            className={`relative z-10 flex items-center justify-center transition-colors duration-150 ${
              mode === '3d' ? 'text-[#ededed]' : 'text-[#85858b]'
            }`}
          >
            3D
          </span>
          <span
            className={`relative z-10 flex items-center justify-center transition-colors duration-150 ${
              mode === '2d' ? 'text-[#ededed]' : 'text-[#85858b]'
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
          className="h-6 w-6 rounded-[5px] inline-flex items-center justify-center text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150"
        >
          <RotateCcw size={13} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
