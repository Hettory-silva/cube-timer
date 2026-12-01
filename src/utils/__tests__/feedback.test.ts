import { describe, it, expect, vi, beforeEach } from 'vitest';
import { triggerHaptic, playWcaAudioCue } from '../feedback';

describe('feedback utilities (haptics & WCA audio)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('calls navigator.vibrate when haptics are enabled and skips when disabled', () => {
    const vibrateMock = vi.fn();
    Object.defineProperty(navigator, 'vibrate', {
      value: vibrateMock,
      configurable: true,
    });

    triggerHaptic('ready', true);
    expect(vibrateMock).toHaveBeenCalledWith(30);

    triggerHaptic('warn', true);
    expect(vibrateMock).toHaveBeenCalledWith([35, 45, 35]);

    vibrateMock.mockClear();
    triggerHaptic('ready', false);
    expect(vibrateMock).not.toHaveBeenCalled();
  });

  it('does not throw when audio cues are triggered in jsdom', () => {
    expect(() => playWcaAudioCue('ready', true)).not.toThrow();
    expect(() => playWcaAudioCue('8s', true)).not.toThrow();
    expect(() => playWcaAudioCue('12s', true)).not.toThrow();
    expect(() => playWcaAudioCue('plus2', false)).not.toThrow();
  });
});
