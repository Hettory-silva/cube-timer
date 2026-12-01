import { describe, it, expect } from 'vitest';
import { getCasesByCategory, pickRandomTrainerCase } from '../trainer';

describe('OLL / PLL / F2L Algorithm Trainer', () => {
  it('provides curated cases for OLL, PLL, and F2L with non-empty setup and algorithm', () => {
    for (const cat of ['OLL', 'PLL', 'F2L'] as const) {
      const cases = getCasesByCategory(cat);
      expect(cases.length).toBeGreaterThanOrEqual(6);
      for (const c of cases) {
        expect(c.category).toBe(cat);
        expect(c.setup.trim().length).toBeGreaterThan(2);
        expect(c.algorithm.trim().length).toBeGreaterThan(2);
      }
    }
  });

  it('picks a random case different from the excluded id when multiple exist', () => {
    const first = getCasesByCategory('PLL')[0];
    const picked = pickRandomTrainerCase('PLL', first.id);
    expect(picked.category).toBe('PLL');
    expect(picked.id).not.toBe(first.id);
  });
});
