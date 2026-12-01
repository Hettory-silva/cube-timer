import { describe, it, expect } from 'vitest';
import { cube3x3x3 } from 'cubing/puzzles';
import {
  getCasesByCategory,
  getYellowTopSetup,
  invertAlgorithm,
  pickRandomTrainerCase,
} from '../trainer';

describe('OLL / PLL / F2L Complete SpeedCubeDB / J Perm Trainer (119 cases)', () => {
  it('contains all 21 PLLs, 57 OLLs, and 41 F2Ls with exact inverse setups', () => {
    expect(getCasesByCategory('PLL')).toHaveLength(21);
    expect(getCasesByCategory('OLL')).toHaveLength(57);
    expect(getCasesByCategory('F2L')).toHaveLength(41);

    for (const cat of ['PLL', 'OLL', 'F2L'] as const) {
      for (const c of getCasesByCategory(cat)) {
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

  it('mathematically verifies ALL 21 PLLs, 57 OLLs, and 41 F2Ls on a 3x3x3 group model (zero typos, zero duplicates)', async () => {
    const kpuzzle = await cube3x3x3.kpuzzle();
    const solved = kpuzzle.defaultPattern();
    const solvedData = solved.patternData;

    // Helper: check that specific piece indices in EDGES / CORNERS are unchanged
    const checkPiecesSolved = (
      pattern: typeof solved,
      edgeIndices: number[],
      cornerIndices: number[]
    ) => {
      const e = pattern.patternData.EDGES;
      const c = pattern.patternData.CORNERS;
      for (const i of edgeIndices) {
        if (
          e.pieces[i] !== solvedData.EDGES.pieces[i] ||
          e.orientation[i] !== 0
        ) {
          return false;
        }
      }
      for (const i of cornerIndices) {
        if (
          c.pieces[i] !== solvedData.CORNERS.pieces[i] ||
          c.orientation[i] !== 0
        ) {
          return false;
        }
      }
      return true;
    };

    // In cubing.js 3x3x3 kpuzzle:
    // EDGES 0..3 = U layer (UF, UR, UB, UL), 4..7 = D layer (DF, DR, DB, DL), 8..11 = E slice (FR, FL, BR, BL)
    // CORNERS 0..3 = U layer (UFR, UBR, UBL, UFL), 4..7 = D layer (DFR, DFL, DBL, DBR)
    const ALL_F2L_EDGES = [4, 5, 6, 7, 8, 9, 10, 11];
    const ALL_F2L_CORNERS = [4, 5, 6, 7];

    // 1. Verify ALL 21 PLLs
    const pllSignatures = new Set<string>();
    const brokenPlls: string[] = [];
    for (const c of getCasesByCategory('PLL')) {
      const afterSetup = solved.applyAlg(c.setup);
      const afterSolve = afterSetup.applyAlg(c.algorithm);

      const returnsToSolved = afterSolve.isIdentical(solved);
      const f2lIntact = checkPiecesSolved(
        afterSetup,
        ALL_F2L_EDGES,
        ALL_F2L_CORNERS
      );
      const uOriented =
        afterSetup.patternData.EDGES.orientation.slice(0, 4).every((o) => o === 0) &&
        afterSetup.patternData.CORNERS.orientation.slice(0, 4).every((o) => o === 0);

      if (!returnsToSolved || !f2lIntact || !uOriented || afterSetup.isIdentical(solved)) {
        brokenPlls.push(
          `${c.name} (solved:${returnsToSolved}, f2l:${f2lIntact}, uOri:${uOriented})`
        );
      }

      // Canonical PLL signature up to U-AUF and y-rotations
      const variants: string[] = [];
      for (const yRot of ['', 'y', 'y2', "y'"]) {
        for (const uPre of ['', 'U', 'U2', "U'"]) {
          for (const uPost of ['', 'U', 'U2', "U'"]) {
            const p = solved
              .applyAlg(`${yRot} ${uPre} ${c.setup} ${uPost} ${invertAlgorithm(yRot)}`)
              .patternData;
            variants.push(
              `${p.CORNERS.pieces.slice(0, 4).join(',')}|${p.EDGES.pieces.slice(0, 4).join(',')}`
            );
          }
        }
      }
      variants.sort();
      pllSignatures.add(variants[0]);
    }
    expect(brokenPlls).toEqual([]);
    expect(pllSignatures.size).toBe(21);

    // 2. Verify ALL 57 OLLs
    const ollSignatures = new Set<string>();
    const brokenOlls: string[] = [];
    const duplicateOlls: string[] = [];
    const ollSigOwner = new Map<string, string>();
    for (const c of getCasesByCategory('OLL')) {
      const afterSetup = solved.applyAlg(c.setup);
      const afterSolve = afterSetup.applyAlg(c.algorithm);

      const returnsToSolved = afterSolve.isIdentical(solved);
      const f2lIntact = checkPiecesSolved(
        afterSetup,
        ALL_F2L_EDGES,
        ALL_F2L_CORNERS
      );
      const uOri = [
        ...afterSetup.patternData.CORNERS.orientation.slice(0, 4),
        ...afterSetup.patternData.EDGES.orientation.slice(0, 4),
      ];
      const hasMisoriented = uOri.some((o) => o !== 0);

      if (!returnsToSolved || !f2lIntact || !hasMisoriented) {
        brokenOlls.push(
          `${c.name} (solved:${returnsToSolved}, f2l:${f2lIntact}, misOri:${hasMisoriented})`
        );
      }

      // Canonical OLL orientation signature up to U rotations
      const variants: string[] = [];
      for (const uRot of ['', 'U', 'U2', "U'"]) {
        const p = afterSetup.applyAlg(uRot).patternData;
        variants.push(
          `${p.CORNERS.orientation.slice(0, 4).join(',')}|${p.EDGES.orientation.slice(0, 4).join(',')}`
        );
      }
      variants.sort();
      const canonical = variants[0];
      if (ollSigOwner.has(canonical)) {
        duplicateOlls.push(`${c.name} == ${ollSigOwner.get(canonical)}`);
      } else {
        ollSigOwner.set(canonical, c.name);
      }
      ollSignatures.add(canonical);
    }
    expect(brokenOlls).toEqual([]);
    expect(duplicateOlls).toEqual([]);
    expect(ollSignatures.size).toBe(57);

    // 3. Verify ALL 41 F2Ls (D cross + 3 other slots intact, 41 distinct FR-pair states up to U-AUF)
    const NON_FR_EDGES = [4, 5, 6, 7, 9, 10, 11]; // D-cross (4..7) + FL(9), BR(10), BL(11)
    const NON_FR_CORNERS = [5, 6, 7]; // DFL(5), DBL(6), DBR(7)
    const f2lSignatures = new Set<string>();
    const brokenF2ls: string[] = [];
    const duplicateF2ls: string[] = [];
    const f2lSigOwner = new Map<string, string>();
    for (const c of getCasesByCategory('F2L')) {
      const afterSetup = solved.applyAlg(c.setup);
      const afterSolve = afterSetup.applyAlg(c.algorithm);

      const returnsToSolved = afterSolve.isIdentical(solved);
      const otherSlotsIntact = checkPiecesSolved(
        afterSetup,
        NON_FR_EDGES,
        NON_FR_CORNERS
      );
      const frChanged = !checkPiecesSolved(afterSetup, [8], [4]);

      if (!returnsToSolved || !otherSlotsIntact || !frChanged) {
        brokenF2ls.push(
          `${c.name} (solved:${returnsToSolved}, intact:${otherSlotsIntact}, frChanged:${frChanged})`
        );
      }

      // Canonical F2L state up to U-layer AUF: find where corner 4 (DFR) and edge 8 (FR) sit
      const variants: string[] = [];
      for (const uAuf of ['', 'U', 'U2', "U'"]) {
        const p = afterSetup.applyAlg(uAuf).patternData;
        const cPos = p.CORNERS.pieces.indexOf(4);
        const cOri = p.CORNERS.orientation[cPos];
        const ePos = p.EDGES.pieces.indexOf(8);
        const eOri = p.EDGES.orientation[ePos];
        variants.push(`C${cPos}:${cOri}|E${ePos}:${eOri}`);
      }
      variants.sort();
      const canonical = variants[0];
      if (f2lSigOwner.has(canonical)) {
        duplicateF2ls.push(`${c.name} == ${f2lSigOwner.get(canonical)}`);
      } else {
        f2lSigOwner.set(canonical, c.name);
      }
      f2lSignatures.add(canonical);
    }
    expect(brokenF2ls).toEqual([]);
    expect(duplicateF2ls).toEqual([]);
    expect(f2lSignatures.size).toBe(41);
  });

  it('picks a random case different from the excluded id when multiple exist', () => {
    const first = getCasesByCategory('PLL')[0];
    const picked = pickRandomTrainerCase('PLL', first.id);
    expect(picked.category).toBe('PLL');
    expect(picked.id).not.toBe(first.id);
  });
});
