export type TrainerCategory = 'OLL' | 'PLL' | 'F2L';

export interface TrainerCase {
  id: string;
  category: TrainerCategory;
  name: string;
  group: string;
  setup: string;
  algorithm: string;
}

export const TRAINER_CASES: TrainerCase[] = [
  // --- PLL (Complete 21-case core + most popular) ---
  {
    id: 'pll-t',
    category: 'PLL',
    name: 'T-Perm',
    group: 'Adjacente',
    setup: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    algorithm: "R U R' U' R' F R2 U' R' U' R U R' F'",
  },
  {
    id: 'pll-jb',
    category: 'PLL',
    name: 'Jb-Perm',
    group: 'Adjacente',
    setup: "R U R' F' R U R' U' R' F R2 U' R' U'",
    algorithm: "R U R' F' R U R' U' R' F R2 U' R' U'",
  },
  {
    id: 'pll-ja',
    category: 'PLL',
    name: 'Ja-Perm',
    group: 'Adjacente',
    setup: "x R2 F R F' R U2 r' U r U2 x'",
    algorithm: "R' U L' U2 R U' R' U2 R L",
  },
  {
    id: 'pll-ua',
    category: 'PLL',
    name: 'Ua-Perm',
    group: 'Arestas',
    setup: "R U' R U R U R U' R' U' R2",
    algorithm: "R2 U' R' U' R U R U R U' R",
  },
  {
    id: 'pll-ub',
    category: 'PLL',
    name: 'Ub-Perm',
    group: 'Arestas',
    setup: "R2 U' R' U' R U R U R U' R",
    algorithm: "R' U R' U' R' U' R' U R U R2",
  },
  {
    id: 'pll-h',
    category: 'PLL',
    name: 'H-Perm',
    group: 'Arestas',
    setup: "M2 U M2 U2 M2 U M2",
    algorithm: "M2 U M2 U2 M2 U M2",
  },
  {
    id: 'pll-z',
    category: 'PLL',
    name: 'Z-Perm',
    group: 'Arestas',
    setup: "M2 U M2 U M' U2 M2 U2 M'",
    algorithm: "M' U M2 U M2 U M' U2 M2",
  },
  {
    id: 'pll-y',
    category: 'PLL',
    name: 'Y-Perm',
    group: 'Diagonal',
    setup: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    algorithm: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
  },
  {
    id: 'pll-aa',
    category: 'PLL',
    name: 'Aa-Perm',
    group: 'Cantos',
    setup: "x R2 D2 R U R' D2 R U' R x'",
    algorithm: "x R' U R' D2 R U' R' D2 R2 x'",
  },
  {
    id: 'pll-ab',
    category: 'PLL',
    name: 'Ab-Perm',
    group: 'Cantos',
    setup: "x R' U R' D2 R U' R' D2 R2 x'",
    algorithm: "x R2 D2 R U R' D2 R U' R x'",
  },
  {
    id: 'pll-f',
    category: 'PLL',
    name: 'F-Perm',
    group: 'Adjacente',
    setup: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
    algorithm: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
  },
  {
    id: 'pll-ra',
    category: 'PLL',
    name: 'Ra-Perm',
    group: 'Adjacente',
    setup: "R U' R' U' R U R D R' U' R D' R' U2 R'",
    algorithm: "R U' R' U' R U R D R' U' R D' R' U2 R'",
  },
  {
    id: 'pll-rb',
    category: 'PLL',
    name: 'Rb-Perm',
    group: 'Adjacente',
    setup: "R' U2 R U2 R' F R U R' U' R' F' R2",
    algorithm: "R' U2 R U2 R' F R U R' U' R' F' R2",
  },
  {
    id: 'pll-v',
    category: 'PLL',
    name: 'V-Perm',
    group: 'Diagonal',
    setup: "R' U R' U' y R' F' R2 U' R' U R' F R F",
    algorithm: "R' U R' U' y R' F' R2 U' R' U R' F R F",
  },
  {
    id: 'pll-e',
    category: 'PLL',
    name: 'E-Perm',
    group: 'Cantos',
    setup: "x' R U' R' D R U R' D' R U R' D R U' R' D' x",
    algorithm: "x' R U' R' D R U R' D' R U R' D R U' R' D' x",
  },

  // --- OLL (2-Look OLL + High-Value Full OLL) ---
  {
    id: 'oll-27',
    category: 'OLL',
    name: 'OLL 27 (Sune)',
    group: '2-Look OCLL',
    setup: "R U2 R' U' R U' R'",
    algorithm: "R U R' U R U2 R'",
  },
  {
    id: 'oll-26',
    category: 'OLL',
    name: 'OLL 26 (Antisune)',
    group: '2-Look OCLL',
    setup: "R U R' U R U2 R'",
    algorithm: "R U2 R' U' R U' R'",
  },
  {
    id: 'oll-21',
    category: 'OLL',
    name: 'OLL 21 (H / Cruz)',
    group: '2-Look OCLL',
    setup: "R U2 R' U' R U R' U' R U' R'",
    algorithm: "R U2 R' U' R U R' U' R U' R'",
  },
  {
    id: 'oll-22',
    category: 'OLL',
    name: 'OLL 22 (Pi)',
    group: '2-Look OCLL',
    setup: "R U2 R2 U' R2 U' R2 U2 R",
    algorithm: "R U2 R2 U' R2 U' R2 U2 R",
  },
  {
    id: 'oll-23',
    category: 'OLL',
    name: 'OLL 23 (Headlights)',
    group: '2-Look OCLL',
    setup: "R2 D' R U2 R' D R U2 R",
    algorithm: "R2 D R' U2 R D' R' U2 R'",
  },
  {
    id: 'oll-24',
    category: 'OLL',
    name: 'OLL 24 (Chameleon)',
    group: '2-Look OCLL',
    setup: "r U R' U' r' F R F'",
    algorithm: "r U R' U' r' F R F'",
  },
  {
    id: 'oll-25',
    category: 'OLL',
    name: 'OLL 25 (Bowtie)',
    group: '2-Look OCLL',
    setup: "F' r U R' U' r' F R",
    algorithm: "F' r U R' U' r' F R",
  },
  {
    id: 'oll-45',
    category: 'OLL',
    name: 'OLL 45 (T-Shape)',
    group: 'Linha',
    setup: "F U R U' R' F'",
    algorithm: "F R U R' U' F'",
  },
  {
    id: 'oll-33',
    category: 'OLL',
    name: 'OLL 33 (T-Key)',
    group: 'T-Shape',
    setup: "F R' F' R U R U' R'",
    algorithm: "R U R' U' R' F R F'",
  },
  {
    id: 'oll-37',
    category: 'OLL',
    name: 'OLL 37 (Peixe)',
    group: 'Peixe',
    setup: "F R' F' R U R U' R'",
    algorithm: "F R U' R' U' R U R' F'",
  },
  {
    id: 'oll-1',
    category: 'OLL',
    name: 'OLL 1 (Ponto)',
    group: 'Ponto',
    setup: "R U2 R2 F R F' U2 R' F R F'",
    algorithm: "R U2 R2 F R F' U2 R' F R F'",
  },

  // --- F2L (Essential Inserts & Tricky Pairs) ---
  {
    id: 'f2l-1',
    category: 'F2L',
    name: 'F2L 1 (Inserção Básica)',
    group: 'Básico',
    setup: "R U' R' U",
    algorithm: "U R U' R'",
  },
  {
    id: 'f2l-2',
    category: 'F2L',
    name: 'F2L 2 (Sexy Insert)',
    group: 'Básico',
    setup: "F' U F",
    algorithm: "U' F' U F",
  },
  {
    id: 'f2l-3',
    category: 'F2L',
    name: 'F2L 3 (Branco no Topo)',
    group: 'Topo',
    setup: "R U R' U' R U R' U' R U R'",
    algorithm: "R U2 R' U' R U R'",
  },
  {
    id: 'f2l-4',
    category: 'F2L',
    name: 'F2L 4 (Par Separado)',
    group: 'Separado',
    setup: "R U R' U2 R U' R' U",
    algorithm: "U' R U R' U2 R U' R'",
  },
  {
    id: 'f2l-5',
    category: 'F2L',
    name: 'F2L 5 (Preso no Slot)',
    group: 'Slot',
    setup: "R U' R' U R U2 R' U R U' R'",
    algorithm: "R U R' U' R U2 R' U' R U R'",
  },
  {
    id: 'f2l-6',
    category: 'F2L',
    name: 'F2L 6 (Aresta Invertida)',
    group: 'Slot',
    setup: "R U R' U' F' U' F",
    algorithm: "R U' R' U' F' U F",
  },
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
