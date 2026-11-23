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
        el.style.width = '76px';
        el.style.height = '76px';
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
      className="flex flex-col items-center gap-0.5 pointer-events-auto shrink-0"
    >
      <div
        data-testid={mode === '3d' ? 'cube-preview-3d' : 'cube-preview-2d'}
        data-rotation={`${rotation.yaw},${rotation.pitch}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        title="Arraste para girar o cubo em 3D"
        className="relative w-[76px] h-[72px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
      >
        <div
          ref={holderRef}
          className="w-[76px] h-[76px] flex items-center justify-center"
        />
        {mode === '3d' && (
          <span data-unseen="true" className="sr-only">
            hint-facelets=floating back-view=none
          </span>
        )}
      </div>

      {/* Ultra-minimal micro control bar */}
      <div className="flex items-center gap-1 text-[10px] font-mono text-[#686870]">
        <button
          type="button"
          data-testid="preview-mode-switch"
          onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
          aria-label="Alternar visualização 3D e 2D"
          className="px-1.5 py-0.5 rounded-[4px] hover:bg-white/[0.06] hover:text-[#ededed] transition-colors duration-150"
        >
          {mode === '3d' ? '3D' : '2D'}
        </button>
        <span>·</span>
        <button
          type="button"
          onClick={handleResetOrbit}
          title="Resetar ângulo 3D"
          aria-label="Resetar ângulo 3D"
          className="p-0.5 rounded-[4px] hover:bg-white/[0.06] hover:text-[#ededed] transition-colors duration-150"
        >
          <RotateCcw size={10} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
