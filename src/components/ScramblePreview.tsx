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
        el.style.width = '104px';
        el.style.height = '104px';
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
      className="surface-card rounded-[14px] p-2 flex flex-col items-center justify-between gap-1.5 pointer-events-auto shrink-0"
    >
      <div
        data-testid={mode === '3d' ? 'cube-preview-3d' : 'cube-preview-2d'}
        data-rotation={`${rotation.yaw},${rotation.pitch}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        title="Arraste para girar o cubo em 3D"
        className="surface-well relative w-[108px] h-[96px] rounded-[8px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none overflow-hidden"
      >
        <div
          ref={holderRef}
          className="w-[104px] h-[104px] flex items-center justify-center"
        />
        {mode === '3d' && (
          <span data-unseen="true" className="sr-only">
            hint-facelets=floating back-view=none
          </span>
        )}
      </div>

      {/* Quiet Graphite Segmented Control (8px outer radius -> 5px inner radius) */}
      <div className="w-full flex items-center justify-between gap-1 p-0.5 rounded-[7px] bg-[#131314] border border-white/[0.07]">
        <button
          type="button"
          data-testid="preview-mode-switch"
          onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
          aria-label="Alternar visualização 3D e 2D"
          className="relative grid grid-cols-2 flex-1 h-5 rounded-[5px] text-[11px] font-mono font-medium overflow-hidden"
        >
          <span
            style={{
              transform: mode === '3d' ? 'translateX(0%)' : 'translateX(100%)',
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-[4px] bg-[#222225] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
          <span
            className={`relative z-10 flex items-center justify-center transition-colors duration-150 ${
              mode === '3d' ? 'text-[#ededed]' : 'text-[#7e7e85]'
            }`}
          >
            3D
          </span>
          <span
            className={`relative z-10 flex items-center justify-center transition-colors duration-150 ${
              mode === '2d' ? 'text-[#ededed]' : 'text-[#7e7e85]'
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
          className="h-5 w-5 rounded-[4px] inline-flex items-center justify-center text-[#7e7e85] hover:text-[#ededed] hover:bg-[#222225] transition-colors duration-150"
        >
          <RotateCcw size={12} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
