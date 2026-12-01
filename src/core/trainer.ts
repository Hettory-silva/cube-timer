export type TrainerCategory = 'OLL' | 'PLL' | 'F2L';
export type TrainerPoolMode = 'ALL' | TrainerCategory | 'CUSTOM';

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
      if (token.endsWith("2'")) return token.slice(0, -1);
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
  // =========================================================================
  // ALL 21 PLLs (SpeedCubeDB / J Perm Standard)
  // =========================================================================
  // EPLL (Arestas)
  makeCase('pll-ua', 'PLL', 'Ua-Perm', 'Arestas', "R U' R U R U R U' R' U' R2"),
  makeCase('pll-ub', 'PLL', 'Ub-Perm', 'Arestas', "R2 U R U R' U' R' U' R' U R'"),
  makeCase('pll-h', 'PLL', 'H-Perm', 'Arestas', 'M2 U M2 U2 M2 U M2'),
  makeCase('pll-z', 'PLL', 'Z-Perm', 'Arestas', "M' U M2 U M2 U M' U2 M2"),

  // CPLL (Cantos)
  makeCase('pll-aa', 'PLL', 'Aa-Perm', 'Cantos', "x R' U R' D2 R U' R' D2 R2 x'"),
  makeCase('pll-ab', 'PLL', 'Ab-Perm', 'Cantos', "x R2 D2 R U R' D2 R U' R x'"),
  makeCase('pll-e', 'PLL', 'E-Perm', 'Cantos', "x' R U' R' D R U R' D' R U R' D R U' R' D' x"),

  // Adjacentes
  makeCase('pll-t', 'PLL', 'T-Perm', 'Adjacente', "R U R' U' R' F R2 U' R' U' R U R' F'"),
  makeCase('pll-jb', 'PLL', 'Jb-Perm', 'Adjacente', "R U R' F' R U R' U' R' F R2 U' R'"),
  makeCase('pll-ja', 'PLL', 'Ja-Perm', 'Adjacente', "x R2 F R F' R U2 r' U r U2 x'"),
  makeCase('pll-f', 'PLL', 'F-Perm', 'Adjacente', "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"),
  makeCase('pll-ra', 'PLL', 'Ra-Perm', 'Adjacente', "R U' R' U' R U R D R' U' R D' R' U2 R'"),
  makeCase('pll-rb', 'PLL', 'Rb-Perm', 'Adjacente', "R' U2 R U2 R' F R U R' U' R' F' R2"),

  // G-Perms
  makeCase('pll-ga', 'PLL', 'Ga-Perm', 'G-Perms', "R2 U R' U R' U' R U' R2 D U' R' U R D'"),
  makeCase('pll-gb', 'PLL', 'Gb-Perm', 'G-Perms', "R' U' R U D' R2 U R' U R U' R U' R2 D"),
  makeCase('pll-gc', 'PLL', 'Gc-Perm', 'G-Perms', "R2 U' R U' R U R' U R2 D' U R U' R' D"),
  makeCase('pll-gd', 'PLL', 'Gd-Perm', 'G-Perms', "R U R' U' D R2 U' R U' R' U R' U R2 D'"),

  // Diagonais
  makeCase('pll-y', 'PLL', 'Y-Perm', 'Diagonal', "F R U' R' U' R U R' F' R U R' U' R' F R F'"),
  makeCase('pll-v', 'PLL', 'V-Perm', 'Diagonal', "R' U R' U' y R' F' R2 U' R' U R' F R F y'"),
  makeCase('pll-na', 'PLL', 'Na-Perm', 'Diagonal', "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'"),
  makeCase('pll-nb', 'PLL', 'Nb-Perm', 'Diagonal', "R' U R U' R' F' U' F R U R' F R' F' R U' R"),

  // =========================================================================
  // ALL 57 OLLs (OLL 1 – OLL 57, SpeedCubeDB / J Perm Standard)
  // =========================================================================
  // Dot Cases (Ponto)
  makeCase('oll-1', 'OLL', 'OLL 1', 'Ponto', "R U2 R2 F R F' U2 R' F R F'"),
  makeCase('oll-2', 'OLL', 'OLL 2', 'Ponto', "r U r' U2 r U2 R' U2 R U' r'"),
  makeCase('oll-3', 'OLL', 'OLL 3', 'Ponto', "r' R2 U R' U r U2 r' U M'"),
  makeCase('oll-4', 'OLL', 'OLL 4', 'Ponto', "M U' r U2 r' U' R U' R' M'"),
  makeCase('oll-17', 'OLL', 'OLL 17', 'Ponto', "F R' F' R2 r' U R U' R' U' M'"),
  makeCase('oll-18', 'OLL', 'OLL 18', 'Ponto', "r U R' U R U2 r2 U' R U' R' U2 r"),
  makeCase('oll-19', 'OLL', 'OLL 19', 'Ponto', "r' R U R U R' U' M' R' F R F'"),
  makeCase('oll-20', 'OLL', 'OLL 20', 'Ponto', "r U R' U' M2 U R U' R' U' M'"),

  // 2-Look OCLL (Cruz)
  makeCase('oll-21', 'OLL', 'OLL 21 (H)', 'Cruz (2-Look)', "R U2 R' U' R U R' U' R U' R'"),
  makeCase('oll-22', 'OLL', 'OLL 22 (Pi)', 'Cruz (2-Look)', "R U2 R2 U' R2 U' R2 U2 R"),
  makeCase('oll-23', 'OLL', 'OLL 23 (U)', 'Cruz (2-Look)', "R2 D' R U2 R' D R U2 R"),
  makeCase('oll-24', 'OLL', 'OLL 24 (T)', 'Cruz (2-Look)', "r U R' U' r' F R F'"),
  makeCase('oll-25', 'OLL', 'OLL 25 (L)', 'Cruz (2-Look)', "F' r U R' U' r' F R"),
  makeCase('oll-26', 'OLL', 'OLL 26 (Antisune)', 'Cruz (2-Look)', "R U2 R' U' R U' R'"),
  makeCase('oll-27', 'OLL', 'OLL 27 (Sune)', 'Cruz (2-Look)', "R U R' U R U2 R'"),

  // All Corners Oriented
  makeCase('oll-28', 'OLL', 'OLL 28', 'Cantos OK', "r U R' U' M U R U' R'"),
  makeCase('oll-57', 'OLL', 'OLL 57', 'Cantos OK', "R U R' U' M' U R U' r'"),

  // Square Shapes (Quadrado)
  makeCase('oll-5', 'OLL', 'OLL 5', 'Quadrado', "r' U2 R U R' U r"),
  makeCase('oll-6', 'OLL', 'OLL 6', 'Quadrado', "r U2 R' U' R U' r'"),

  // Small Lightning (Raio)
  makeCase('oll-7', 'OLL', 'OLL 7', 'Raio', "r U R' U R U2 r'"),
  makeCase('oll-8', 'OLL', 'OLL 8', 'Raio', "r' U' R U' R' U2 r"),
  makeCase('oll-11', 'OLL', 'OLL 11', 'Raio', "r' R2 U R' U R U2 R' U M'"),
  makeCase('oll-12', 'OLL', 'OLL 12', 'Raio', "M' R' U' R U' R' U2 R U' M"),
  makeCase('oll-39', 'OLL', 'OLL 39', 'Raio', "L F' L' U' L U F U' L'"),
  makeCase('oll-40', 'OLL', 'OLL 40', 'Raio', "R' F R U R' U' F' U R"),

  // Fish Shapes (Peixe)
  makeCase('oll-9', 'OLL', 'OLL 9', 'Peixe', "R U R' U' R' F R2 U R' U' F'"),
  makeCase('oll-10', 'OLL', 'OLL 10', 'Peixe', "R U R' U R' F R F' R U2 R'"),
  makeCase('oll-35', 'OLL', 'OLL 35', 'Peixe', "R U2 R2 F R F' R U2 R'"),
  makeCase('oll-37', 'OLL', 'OLL 37', 'Peixe', "F R' F' R U R U' R'"),

  // Knight Move (Cavalo)
  makeCase('oll-13', 'OLL', 'OLL 13', 'Cavalo', "F U R U' R2 F' R U R U' R'"),
  makeCase('oll-14', 'OLL', 'OLL 14', 'Cavalo', "R' F R U R' F' R F U' F'"),
  makeCase('oll-15', 'OLL', 'OLL 15', 'Cavalo', "l' U' l L' U' L U l' U l"),
  makeCase('oll-16', 'OLL', 'OLL 16', 'Cavalo', "r U r' R U R' U' r U' r'"),

  // Awkward Shapes (Irregular)
  makeCase('oll-29', 'OLL', 'OLL 29', 'Irregular', "R U R' U' R U' R' F' U' F R U R'"),
  makeCase('oll-30', 'OLL', 'OLL 30', 'Irregular', "F R' F R2 U' R' U' R U R' F2"),
  makeCase('oll-41', 'OLL', 'OLL 41', 'Irregular', "R U R' U R U2 R' F R U R' U' F'"),
  makeCase('oll-42', 'OLL', 'OLL 42', 'Irregular', "R' U' R U' R' U2 R F R U R' U' F'"),

  // P-Shapes
  makeCase('oll-31', 'OLL', 'OLL 31', 'P-Shape', "R' U' F U R U' R' F' R"),
  makeCase('oll-32', 'OLL', 'OLL 32', 'P-Shape', "L U F' U' L' U L F L'"),
  makeCase('oll-43', 'OLL', 'OLL 43', 'P-Shape', "f' L' U' L U f"),
  makeCase('oll-44', 'OLL', 'OLL 44', 'P-Shape', "f R U R' U' f'"),

  // T-Shapes
  makeCase('oll-33', 'OLL', 'OLL 33', 'T-Shape', "R U R' U' R' F R F'"),
  makeCase('oll-45', 'OLL', 'OLL 45', 'T-Shape', "F R U R' U' F'"),

  // C-Shapes
  makeCase('oll-34', 'OLL', 'OLL 34', 'C-Shape', "R U R2 U' R' F R U R U' F'"),
  makeCase('oll-46', 'OLL', 'OLL 46', 'C-Shape', "R' U' R' F R F' U R"),

  // W-Shapes
  makeCase('oll-36', 'OLL', 'OLL 36', 'W-Shape', "L' U' L U' L' U L U L F' L' F"),
  makeCase('oll-38', 'OLL', 'OLL 38', 'W-Shape', "R U R' U R U' R' U' R' F R F'"),

  // Small L-Shapes (L-Shape)
  makeCase('oll-47', 'OLL', 'OLL 47', 'L-Shape', "R' U' R' F R F' R' F R F' U R"),
  makeCase('oll-48', 'OLL', 'OLL 48', 'L-Shape', "F R U R' U' R U R' U' F'"),
  makeCase('oll-49', 'OLL', 'OLL 49', 'L-Shape', "r U' r2 U r2 U r2 U' r"),
  makeCase('oll-50', 'OLL', 'OLL 50', 'L-Shape', "r' U r2 U' r2 U' r2 U r'"),
  makeCase('oll-53', 'OLL', 'OLL 53', 'L-Shape', "r' U' R U' R' U R U' R' U2 r"),
  makeCase('oll-54', 'OLL', 'OLL 54', 'L-Shape', "r U R' U R U' R' U R U2 r'"),

  // Line Shapes (Linha)
  makeCase('oll-51', 'OLL', 'OLL 51', 'Linha', "f R U R' U' R U R' U' f'"),
  makeCase('oll-52', 'OLL', 'OLL 52', 'Linha', "R U R' U R U' B U' B' R'"),
  makeCase('oll-55', 'OLL', 'OLL 55', 'Linha', "R U2 R2 U' R U' R' U2 F R F'"),
  makeCase('oll-56', 'OLL', 'OLL 56', 'Linha', "r' U' r U' R' U R U' R' U R r' U r"),

  // =========================================================================
  // ALL 41 F2Ls (F2L 1 – F2L 41, Front-Right Slot, SpeedCubeDB Standard)
  // =========================================================================
  // Basic Inserts (1–4)
  makeCase('f2l-1', 'F2L', 'F2L 1', 'Inserção', "U R U' R'"),
  makeCase('f2l-2', 'F2L', 'F2L 2', 'Inserção', "U' F' U F"),
  makeCase('f2l-3', 'F2L', 'F2L 3', 'Inserção', "F' U' F"),
  makeCase('f2l-4', 'F2L', 'F2L 4', 'Inserção', "R U R'"),

  // Corner & Edge in Top Layer — Separated (5–10)
  makeCase('f2l-5', 'F2L', 'F2L 5', 'Topo Separado', "U' R U R' U2 R U' R'"),
  makeCase('f2l-6', 'F2L', 'F2L 6', 'Topo Separado', "U F' U' F U2 F' U F"),
  makeCase('f2l-7', 'F2L', 'F2L 7', 'Topo Separado', "U' R U2 R' U2 R U' R'"),
  makeCase('f2l-8', 'F2L', 'F2L 8', 'Topo Separado', "U F' U2 F U2 F' U F"),
  makeCase('f2l-9', 'F2L', 'F2L 9', 'Topo Separado', "U' R U' R' U F' U' F"),
  makeCase('f2l-10', 'F2L', 'F2L 10', 'Topo Separado', "U' R U R' U R U R'"),

  // Corner & Edge in Top Layer — Connected (11–18)
  makeCase('f2l-11', 'F2L', 'F2L 11', 'Topo Junto', "U' R U2 R' U F' U' F"),
  makeCase('f2l-12', 'F2L', 'F2L 12', 'Topo Junto', "R U' R' U R U' R' U2 R U' R'"),
  makeCase('f2l-13', 'F2L', 'F2L 13', 'Topo Junto', "U F' U F U' F' U' F"),
  makeCase('f2l-14', 'F2L', 'F2L 14', 'Topo Junto', "U' R U' R' U R U R'"),
  makeCase('f2l-15', 'F2L', 'F2L 15', 'Topo Junto', "R U R' U2 R U' R' U R U' R'"),
  makeCase('f2l-16', 'F2L', 'F2L 16', 'Topo Junto', "R U' R' U2 F' U' F"),
  makeCase('f2l-17', 'F2L', 'F2L 17', 'Branco no Topo', "R U2 R' U' R U R'"),
  makeCase('f2l-18', 'F2L', 'F2L 18', 'Branco no Topo', "F' U2 F U F' U' F"),

  // White Facing Up (19–24)
  makeCase('f2l-19', 'F2L', 'F2L 19', 'Branco no Topo', "U R U2 R' U R U' R'"),
  makeCase('f2l-20', 'F2L', 'F2L 20', 'Branco no Topo', "U' F' U2 F U' F' U F"),
  makeCase('f2l-21', 'F2L', 'F2L 21', 'Branco no Topo', "R U' R' U2 R U R'"),
  makeCase('f2l-22', 'F2L', 'F2L 22', 'Branco no Topo', "F' U F U2 F' U' F"),
  makeCase('f2l-23', 'F2L', 'F2L 23', 'Branco no Topo', "U R U' R' U' R U' R' U R U' R'"),
  makeCase('f2l-24', 'F2L', 'F2L 24', 'Branco no Topo', "F U R U' R' F' R U' R'"),

  // Corner in Slot, Edge on Top (25–30)
  makeCase('f2l-25', 'F2L', 'F2L 25', 'Canto no Slot', "U' F' U F U R U' R'"),
  makeCase('f2l-26', 'F2L', 'F2L 26', 'Canto no Slot', "U R U' R' U' F' U F"),
  makeCase('f2l-27', 'F2L', 'F2L 27', 'Canto no Slot', "R U' R' U R U' R'"),
  makeCase('f2l-28', 'F2L', 'F2L 28', 'Canto no Slot', "R U R' U' F R' F' R"),
  makeCase('f2l-29', 'F2L', 'F2L 29', 'Canto no Slot', "R' F R F' R' F R F'"),
  makeCase('f2l-30', 'F2L', 'F2L 30', 'Canto no Slot', "R U R' U' R U R'"),

  // Corner on Top, Edge in Slot (31–36)
  makeCase('f2l-31', 'F2L', 'F2L 31', 'Aresta no Slot', "U' R' F R F' R U' R'"),
  makeCase('f2l-32', 'F2L', 'F2L 32', 'Aresta no Slot', "R U R' U' R U R' U' R U R'"),
  makeCase('f2l-33', 'F2L', 'F2L 33', 'Aresta no Slot', "U' R U' R' U2 R U' R'"),
  makeCase('f2l-34', 'F2L', 'F2L 34', 'Aresta no Slot', "U R U R' U2 R U R'"),
  makeCase('f2l-35', 'F2L', 'F2L 35', 'Aresta no Slot', "U' R U R' U F' U' F"),
  makeCase('f2l-36', 'F2L', 'F2L 36', 'Aresta no Slot', "U F' U' F U' R U R'"),

  // Both Pieces in Slot (37–41)
  makeCase('f2l-37', 'F2L', 'F2L 37', 'Ambos no Slot', "R2 U2 F R2 F' U2 R' U R'"),
  makeCase('f2l-38', 'F2L', 'F2L 38', 'Ambos no Slot', "R U' R' U' R U R' U2 R U' R'"),
  makeCase('f2l-39', 'F2L', 'F2L 39', 'Ambos no Slot', "R U' R' U R U2 R' U R U' R'"),
  makeCase('f2l-40', 'F2L', 'F2L 40', 'Ambos no Slot', "R U' R' F R U R' U' F' R U' R'"),
  makeCase('f2l-41', 'F2L', 'F2L 41', 'Ambos no Slot', "R U' R' r U' r' U2 r U r'"),
];

export function getCasesByCategory(category: TrainerCategory): TrainerCase[] {
  return TRAINER_CASES.filter((c) => c.category === category);
}

export function getGroupsByCategory(category: TrainerCategory): string[] {
  const seen = new Set<string>();
  const groups: string[] = [];
  for (const c of TRAINER_CASES) {
    if (c.category === category && !seen.has(c.group)) {
      seen.add(c.group);
      groups.push(c.group);
    }
  }
  return groups;
}

export function pickRandomTrainerCase(
  category: TrainerCategory,
  excludeId?: string,
  group?: string | null
): TrainerCase {
  const pool = getCasesByCategory(category).filter(
    (c) => !group || c.group === group
  );
  const filtered = pool.filter((c) => c.id !== excludeId);
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function getPoolCases(
  mode: TrainerPoolMode,
  selectedIds: string[] = [],
  group?: string | null
): TrainerCase[] {
  if (mode === 'CUSTOM' && selectedIds.length > 0) {
    const idSet = new Set(selectedIds);
    const chosen = TRAINER_CASES.filter((c) => idSet.has(c.id));
    if (chosen.length > 0) return chosen;
  }
  if (mode === 'ALL') {
    return TRAINER_CASES;
  }
  const cat: TrainerCategory =
    mode === 'OLL' || mode === 'PLL' || mode === 'F2L' ? mode : 'PLL';
  const catCases = getCasesByCategory(cat);
  if (group) {
    const grouped = catCases.filter((c) => c.group === group);
    if (grouped.length > 0) return grouped;
  }
  return catCases;
}

export function pickRandomFromPool(
  mode: TrainerPoolMode,
  selectedIds: string[] = [],
  excludeId?: string,
  group?: string | null
): TrainerCase {
  const pool = getPoolCases(mode, selectedIds, group);
  const filtered = pool.filter((c) => c.id !== excludeId);
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)];
}
