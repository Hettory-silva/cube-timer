import { useEffect } from 'react';

export type HapticKind = 'tap' | 'ready' | 'warn' | 'stop' | 'split';
export type AudioCueKind = 'ready' | '8s' | '12s' | 'plus2' | 'stop' | 'split';

const HAPTIC_PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 12,
  ready: 30,
  split: 18,
  warn: [35, 45, 35],
  stop: 22,
};

export function triggerHaptic(kind: HapticKind, enabled = true): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(HAPTIC_PATTERNS[kind]);
    }
  } catch {
    // Ignore in unsupported environments
  }
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playTone(freq: number, durationMs: number, volume = 0.12): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + durationMs / 1000
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
  } catch {
    // Ignore audio errors
  }
}

function speakPtBr(text: string): void {
  try {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.15;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore if speech synthesis unavailable
  }
}

export function playWcaAudioCue(
  cue: AudioCueKind,
  enabled = true
): void {
  if (!enabled) return;
  if (cue === 'ready') {
    playTone(880, 90, 0.11);
  } else if (cue === 'split') {
    playTone(660, 65, 0.09);
  } else if (cue === 'stop') {
    playTone(520, 110, 0.1);
  } else if (cue === '8s') {
    playTone(740, 120, 0.13);
    speakPtBr('8 segundos');
  } else if (cue === '12s') {
    playTone(980, 160, 0.15);
    speakPtBr('12 segundos');
  } else if (cue === 'plus2') {
    playTone(320, 220, 0.16);
    speakPtBr('mais dois');
  }
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export function useWakeLock(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    let sentinel: WakeLockSentinelLike | null = null;
    let cancelled = false;

    const requestLock = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: {
            request: (type: 'screen') => Promise<WakeLockSentinelLike>;
          };
        };
        if (nav.wakeLock && typeof nav.wakeLock.request === 'function') {
          const lock = await nav.wakeLock.request('screen');
          if (cancelled) {
            lock.release().catch(() => {});
          } else {
            sentinel = lock;
          }
        }
      } catch {
        // Ignore if blocked or unsupported
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        requestLock();
      }
    };

    requestLock();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      sentinel?.release().catch(() => {});
    };
  }, [enabled]);
}
