import { describe, it, expect } from 'vitest';
import {
  getCasesByCategory,
  getYellowTopSetup,
  invertAlgorithm,
  pickRandomTrainerCase,
} from '../trainer';

describe('OLL / PLL / F2L Algorithm Trainer', () => {
  it('provides curated cases for OLL, PLL, and F2L with exact inverse setup and algorithm', () => {
    for (const cat of ['OLL', 'PLL', 'F2L'] as const) {
      const cases = getCasesByCategory(cat);
      expect(cases.length).toBeGreaterThanOrEqual(6);
      for (const c of cases) {
        expect(c.category).toBe(cat);
        expect(c.setup).toBe(invertAlgorithm(c.algorithm));
      }
    }
  });

  it('inverts algorithms accurately and prepends z2 for Yellow-on-top CFOP orientation', () => {
    expect(invertAlgorithm("R U R' U R U2 R'")).toBe("R U2 R' U' R U' R'");
    expect(invertAlgorithm("U R U' R'")).toBe("R U R' U'");
    expect(getYellowTopSetup("R U2 R' U' R U' R'")).toBe(
      "z2 R U2 R' U' R U' R'"
    );
    expect(getYellowTopSetup("z2 R U R'")).toBe("z2 R U R'");
  });

  it('picks a random case different from the excluded id when multiple exist', () => {
    const first = getCasesByCategory('PLL')[0];
    const picked = pickRandomTrainerCase('PLL', first.id);
    expect(picked.category).toBe('PLL');
    expect(picked.id).not.toBe(first.id);
  });
});
