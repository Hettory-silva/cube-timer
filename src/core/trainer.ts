export type TrainerCategory = 'OLL' | 'PLL' | 'F2L';

export interface TrainerCase {
  id: string;
  category: TrainerCategory;
  name: string;
  group: string;
  setup: string;
  algorithm: string;
}

/**
 * Computes the exact mathematical inverse of a cube algorithm
 * so applying `setup` and then `algorithm` always returns to solved.
 */
export function invertAlgorithm(alg: string): string {
  const tokens = alg.trim().split(/\s+/).filter(Boolean);
  return tokens
    .reverse()
    .map((token) => {
      if (token.endsWith('2')) return token;
      if (token.endsWith("'")) return token.slice(0, -1);
      return `${token}'`;
    })
    .join(' ');
}

/**
 * Returns the <twisty-player> experimental-setup-alg with `z2` prepended
 * so Yellow is on top (U face) and White is on bottom (D face) — standard CFOP orientation.
 */
export function getYellowTopSetup(setup: string): string {
  const trimmed = setup.trim();
  if (!trimmed) return 'z2';
  if (/^z2(\s|$)/i.test(trimmed)) return trimmed;
  return `z2 ${trimmed}`;
}

function makeCase(
  id: string,
  category: TrainerCategory,
  name: string,
  group: string,
  algorithm: string
): TrainerCase {
  return {
    id,
    category,
    name,
    group,
    setup: invertAlgorithm(algorithm),
    algorithm,
  };
}

export const TRAINER_CASES: TrainerCase[] = [
  // --- PLL (Yellow on Top - CFOP) ---
  makeCase('pll-t', 'PLL', 'T-Perm', 'Adjacente', "R U R' U' R' F R2 U' R' U' R U R' F'"),
  makeCase('pll-jb', 'PLL', 'Jb-Perm', 'Adjacente', "R U R' F' R U R' U' R' F R2 U' R' U'"),
  makeCase('pll-ja', 'PLL', 'Ja-Perm', 'Adjacente', "R' U L' U2 R U' R' U2 R L"),
  makeCase('pll-ua', 'PLL', 'Ua-Perm', 'Arestas', "R2 U' R' U' R U R U R U' R"),
  makeCase('pll-ub', 'PLL', 'Ub-Perm', 'Arestas', "R' U R' U' R' U' R' U R U R2"),
  makeCase('pll-h', 'PLL', 'H-Perm', 'Arestas', "M2 U M2 U2 M2 U M2"),
  makeCase('pll-z', 'PLL', 'Z-Perm', 'Arestas', "M' U M2 U M2 U M' U2 M2"),
  makeCase('pll-y', 'PLL', 'Y-Perm', 'Diagonal', "F R U' R' U' R U R' F' R U R' U' R' F R F'"),
  makeCase('pll-aa', 'PLL', 'Aa-Perm', 'Cantos', "x R' U R' D2 R U' R' D2 R2 x'"),
  makeCase('pll-ab', 'PLL', 'Ab-Perm', 'Cantos', "x R2 D2 R U R' D2 R U' R x'"),
  makeCase('pll-f', 'PLL', 'F-Perm', 'Adjacente', "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"),
  makeCase('pll-ra', 'PLL', 'Ra-Perm', 'Adjacente', "R U' R' U' R U R D R' U' R D' R' U2 R'"),
  makeCase('pll-rb', 'PLL', 'Rb-Perm', 'Adjacente', "R' U2 R U2 R' F R U R' U' R' F' R2"),
  makeCase('pll-v', 'PLL', 'V-Perm', 'Diagonal', "R' U R' U' y R' F' R2 U' R' U R' F R F"),
  makeCase('pll-e', 'PLL', 'E-Perm', 'Cantos', "x' R U' R' D R U R' D' R U R' D R U' R' D' x"),

  // --- OLL (Yellow on Top - 2-Look OCLL + Full OLL) ---
  makeCase('oll-27', 'OLL', 'OLL 27 (Sune)', '2-Look OCLL', "R U R' U R U2 R'"),
  makeCase('oll-26', 'OLL', 'OLL 26 (Antisune)', '2-Look OCLL', "R U2 R' U' R U' R'"),
  makeCase('oll-21', 'OLL', 'OLL 21 (H / Cruz)', '2-Look OCLL', "R U2 R' U' R U R' U' R U' R'"),
  makeCase('oll-22', 'OLL', 'OLL 22 (Pi)', '2-Look OCLL', "R U2 R2 U' R2 U' R2 U2 R"),
  makeCase('oll-23', 'OLL', 'OLL 23 (Headlights)', '2-Look OCLL', "R2 D R' U2 R D' R' U2 R'"),
  makeCase('oll-24', 'OLL', 'OLL 24 (Chameleon)', '2-Look OCLL', "r U R' U' r' F R F'"),
  makeCase('oll-25', 'OLL', 'OLL 25 (Bowtie)', '2-Look OCLL', "F' r U R' U' r' F R"),
  makeCase('oll-45', 'OLL', 'OLL 45 (T-Shape)', 'Linha', "F R U R' U' F'"),
  makeCase('oll-33', 'OLL', 'OLL 33 (T-Key)', 'T-Shape', "R U R' U' R' F R F'"),
  makeCase('oll-37', 'OLL', 'OLL 37 (Peixe)', 'Peixe', "F R U' R' U' R U R' F'"),
  makeCase('oll-1', 'OLL', 'OLL 1 (Ponto)', 'Ponto', "R U2 R2 F R F' U2 R' F R F'"),

  // --- F2L (Yellow on Top, White Cross on Bottom) ---
  makeCase('f2l-1', 'F2L', 'F2L 1 (Inserção Básica)', 'Básico', "U R U' R'"),
  makeCase('f2l-2', 'F2L', 'F2L 2 (Sexy Insert)', 'Básico', "U' F' U F"),
  makeCase('f2l-3', 'F2L', 'F2L 3 (Branco no Topo)', 'Topo', "R U2 R' U' R U R'"),
  makeCase('f2l-4', 'F2L', 'F2L 4 (Par Separado)', 'Separado', "U' R U R' U2 R U' R'"),
  makeCase('f2l-5', 'F2L', 'F2L 5 (Preso no Slot)', 'Slot', "R U R' U' R U2 R' U' R U R'"),
  makeCase('f2l-6', 'F2L', 'F2L 6 (Aresta Invertida)', 'Slot', "R U' R' U' F' U F"),
];

export function getCasesByCategory(category: TrainerCategory): TrainerCase[] {
  return TRAINER_CASES.filter((c) => c.category === category);
}

export function pickRandomTrainerCase(
  category: TrainerCategory,
  excludeId?: string
): TrainerCase {
  const pool = getCasesByCategory(category);
  const filtered = pool.filter((c) => c.id !== excludeId);
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)];
}
