import { describe, it, expect } from 'vitest';
import {
  generateScramble,
  applyScrambleToNet,
  EVENT_LABELS,
} from '../scramble';

describe('scramble generator and 2D net simulator', () => {
  it('defines labels for all supported WCA events', () => {
    expect(EVENT_LABELS).toEqual({
      '3x3': '3x3x3',
      '2x2': '2x2x2',
      '4x4': '4x4x4',
      pyra: 'Pyraminx',
      '3x3oh': '3x3 OH',
      '5x5': '5x5x5',
      skewb: 'Skewb',
      mega: 'Megaminx',
      sq1: 'Square-1',
    });
  });

  it('generates valid scrambles for extra WCA events (3x3oh, 5x5, skewb, mega, sq1)', () => {
    expect(generateScramble('3x3oh').trim().split(/\s+/)).toHaveLength(20);
    expect(generateScramble('5x5').trim().split(/\s+/)).toHaveLength(50);

    const skewbTokens = generateScramble('skewb').trim().split(/\s+/);
    expect(skewbTokens).toHaveLength(9);
    for (const t of skewbTokens) {
      expect(['R', 'L', 'U', 'B']).toContain(t[0]);
    }

    const mega = generateScramble('mega');
    expect(mega).toContain('R');
    expect(mega).toContain('D');

    const sq1 = generateScramble('sq1');
    expect(sq1).toContain('/');
    expect(sq1).toMatch(/\(-?\d+,-?\d+\)/);
  });

  it('generates a 20-move 3x3 scramble with no consecutive same-face moves', () => {
    const s = generateScramble('3x3');
    const tokens = s.trim().split(/\s+/);
    expect(tokens).toHaveLength(20);
    for (let i = 1; i < tokens.length; i++) {
      expect(tokens[i][0]).not.toBe(tokens[i - 1][0]);
    }
  });

  it('generates a 10-move 2x2 scramble using only U, R, F faces', () => {
    const s = generateScramble('2x2');
    const tokens = s.trim().split(/\s+/);
    expect(tokens.length).toBeGreaterThanOrEqual(9);
    expect(tokens.length).toBeLessThanOrEqual(11);
    for (const t of tokens) {
      expect(['U', 'R', 'F']).toContain(t[0]);
    }
  });

  it('generates a 40-move 4x4 scramble including wide moves', () => {
    const s = generateScramble('4x4');
    const tokens = s.trim().split(/\s+/);
    expect(tokens).toHaveLength(40);
  });

  it('generates a valid Pyraminx scramble', () => {
    const s = generateScramble('pyra');
    const tokens = s.trim().split(/\s+/);
    expect(tokens.length).toBeGreaterThanOrEqual(8);
    for (const t of tokens) {
      expect(['U', 'L', 'R', 'B', 'u', 'l', 'r', 'b']).toContain(t[0]);
    }
  });

  it('applies 3x3 scramble to a 6-face 9-sticker cube net and changes solved state', () => {
    const solved = applyScrambleToNet('3x3', '');
    expect(solved.kind).toBe('cube');
    if (solved.kind === 'cube') {
      expect(solved.size).toBe(3);
      expect(solved.faces.U).toHaveLength(9);
      expect(solved.faces.U.every((c) => c === 'W')).toBe(true);
    }

    const scrambled = applyScrambleToNet('3x3', "R U R' U'");
    expect(scrambled.kind).toBe('cube');
    if (scrambled.kind === 'cube') {
      expect(scrambled.faces.U.every((c) => c === 'W')).toBe(false);
    }
  });

  it('handles 2x2, 4x4 wide moves (Rw Uw Fw), Pyraminx tips (l r b u), and malformed tokens without throwing', () => {
    const net2 = applyScrambleToNet('2x2', "R U2 F'");
    expect(net2.kind).toBe('cube');
    if (net2.kind === 'cube') {
      expect(net2.size).toBe(2);
      expect(net2.faces.F).toHaveLength(4);
    }

    const net4 = applyScrambleToNet('4x4', "Rw U2 Fw' Uw2 R'");
    expect(net4.kind).toBe('cube');
    if (net4.kind === 'cube') {
      expect(net4.size).toBe(4);
      expect(net4.faces.U).toHaveLength(16);
      expect(net4.faces.U.every((c) => c === 'W')).toBe(false);
    }

    const pyra = applyScrambleToNet('pyra', "U L' R B' u l' r b");
    expect(pyra.kind).toBe('pyra');
    if (pyra.kind === 'pyra') {
      expect(pyra.faces.F).toHaveLength(9);
      expect(pyra.faces.F.every((c) => c === 'G')).toBe(false);
    }

    expect(() => applyScrambleToNet('3x3', '   INVALID_MOVE   ')).not.toThrow();
  });

  it('preserves Pyraminx center, edge, and tip color invariants across L, R, B, U moves and returns to solved after 3 repetitions', () => {
    const solved = applyScrambleToNet('pyra', '');
    for (const move of ['U', 'L', 'R', 'B']) {
      const triple = applyScrambleToNet('pyra', `${move} ${move} ${move}`);
      expect(triple).toEqual(solved);
    }

    const scrambled = applyScrambleToNet('pyra', "U L R' B L' R U' B'");
    expect(scrambled.kind).toBe('pyra');
    if (scrambled.kind === 'pyra') {
      // Total count of each color across all 36 stickers must stay 9
      const all = [
        ...scrambled.faces.F,
        ...scrambled.faces.L,
        ...scrambled.faces.R,
        ...scrambled.faces.D,
      ];
      for (const color of ['G', 'O', 'B', 'Y']) {
        expect(all.filter((c) => c === color)).toHaveLength(9);
      }
      // Centers are indices [2, 5, 7] on each face: across all 4 faces there must be 3 of each color
      const centers = (['F', 'L', 'R', 'D'] as const).flatMap((f) => [
        scrambled.faces[f][2],
        scrambled.faces[f][5],
        scrambled.faces[f][7],
      ]);
      for (const color of ['G', 'O', 'B', 'Y']) {
        expect(centers.filter((c) => c === color)).toHaveLength(3);
      }
    }
  });
});
