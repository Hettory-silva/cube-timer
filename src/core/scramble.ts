export type CubeEvent =
  | '3x3'
  | '2x2'
  | '4x4'
  | 'pyra'
  | '3x3oh'
  | '5x5'
  | 'skewb'
  | 'mega'
  | 'sq1';

export type FaceColor = 'W' | 'Y' | 'G' | 'B' | 'R' | 'O';
export type CubeFaceName = 'U' | 'D' | 'F' | 'B' | 'L' | 'R';

export type CubeNetState =
  | {
      kind: 'cube';
      size: 2 | 3 | 4;
      faces: Record<CubeFaceName, FaceColor[]>;
    }
  | {
      kind: 'pyra';
      faces: Record<'F' | 'L' | 'R' | 'D', FaceColor[]>;
    };

export const ALL_EVENTS: CubeEvent[] = [
  '3x3',
  '2x2',
  '4x4',
  'pyra',
  '3x3oh',
  '5x5',
  'skewb',
  'mega',
  'sq1',
];

export const PRIMARY_EVENTS: CubeEvent[] = ['3x3', '2x2', '4x4', 'pyra'];

export const EXTRA_EVENTS: CubeEvent[] = [
  '3x3oh',
  '5x5',
  'skewb',
  'mega',
  'sq1',
];

export const EVENT_LABELS: Record<CubeEvent, string> = {
  '3x3': '3x3x3',
  '2x2': '2x2x2',
  '4x4': '4x4x4',
  pyra: 'Pyraminx',
  '3x3oh': '3x3 OH',
  '5x5': '5x5x5',
  skewb: 'Skewb',
  mega: 'Megaminx',
  sq1: 'Square-1',
};

export const SHORT_EVENT_LABELS: Record<CubeEvent, string> = {
  '3x3': '3×3',
  '2x2': '2×2',
  '4x4': '4×4',
  pyra: 'Pyra',
  '3x3oh': 'OH',
  '5x5': '5×5',
  skewb: 'Skewb',
  mega: 'Mega',
  sq1: 'Sq-1',
};

const MODIFIERS = ['', "'", '2'] as const;

const AXIS_MAP: Record<string, number> = {
  U: 0,
  D: 0,
  Uw: 0,
  Dw: 0,
  F: 1,
  B: 1,
  Fw: 1,
  Bw: 1,
  R: 2,
  L: 2,
  Rw: 2,
  Lw: 2,
};

function generateSequence(moves: string[], length: number): string {
  const result: string[] = [];
  let lastMove = '';
  let secondLastMove = '';

  while (result.length < length) {
    const move = moves[Math.floor(Math.random() * moves.length)];
    if (move === lastMove) continue;
    if (move[0] === lastMove[0]) continue;
    if (
      lastMove &&
      secondLastMove &&
      AXIS_MAP[move] === AXIS_MAP[lastMove] &&
      AXIS_MAP[move] === AXIS_MAP[secondLastMove]
    ) {
      continue;
    }
    const mod = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)];
    result.push(`${move}${mod}`);
    secondLastMove = lastMove;
    lastMove = move;
  }

  return result.join(' ');
}

export function generateScramble(event: CubeEvent): string {
  if (event === '2x2') {
    return generateSequence(['U', 'R', 'F'], 10);
  }
  if (event === '4x4') {
    return generateSequence(
      ['U', 'D', 'F', 'B', 'L', 'R', 'Rw', 'Uw', 'Fw'],
      40
    );
  }
  if (event === '5x5') {
    return generateSequence(
      ['U', 'D', 'F', 'B', 'L', 'R', 'Rw', 'Uw', 'Fw', 'Lw', 'Dw', 'Bw'],
      50
    );
  }
  if (event === 'skewb') {
    const moves = ['R', 'L', 'U', 'B'];
    const mods = ['', "'"] as const;
    const seq: string[] = [];
    let last = '';
    while (seq.length < 9) {
      const m = moves[Math.floor(Math.random() * moves.length)];
      if (m === last) continue;
      const mod = mods[Math.floor(Math.random() * mods.length)];
      seq.push(`${m}${mod}`);
      last = m;
    }
    return seq.join(' ');
  }
  if (event === 'mega') {
    const rows: string[] = [];
    for (let r = 0; r < 3; r++) {
      const row: string[] = [];
      for (let i = 0; i < 10; i++) {
        const axis = i % 2 === 0 ? 'R' : 'D';
        const dir = Math.random() < 0.5 ? '++' : '--';
        row.push(`${axis}${dir}`);
      }
      row.push(Math.random() < 0.5 ? 'U' : "U'");
      rows.push(row.join(' '));
    }
    return rows.join(' ');
  }
  if (event === 'sq1') {
    const steps: string[] = [];
    for (let i = 0; i < 11; i++) {
      let top = 0;
      let bottom = 0;
      while (top === 0 && bottom === 0) {
        top = Math.floor(Math.random() * 12) - 5;
        bottom = Math.floor(Math.random() * 12) - 5;
      }
      steps.push(`(${top},${bottom})`);
    }
    return `${steps.join(' / ')} /`;
  }
  if (event === 'pyra') {
    const mainMoves = ['U', 'L', 'R', 'B'];
    const pyraMods = ['', "'"] as const;
    const seq: string[] = [];
    let last = '';
    while (seq.length < 8) {
      const m = mainMoves[Math.floor(Math.random() * mainMoves.length)];
      if (m === last) continue;
      const mod = pyraMods[Math.floor(Math.random() * pyraMods.length)];
      seq.push(`${m}${mod}`);
      last = m;
    }
    const tips = ['u', 'l', 'r', 'b'];
    for (const tip of tips) {
      const roll = Math.floor(Math.random() * 3);
      if (roll === 1) seq.push(tip);
      else if (roll === 2) seq.push(`${tip}'`);
    }
    return seq.join(' ');
  }
  // 3x3 and 3x3oh
  return generateSequence(['U', 'D', 'F', 'B', 'L', 'R'], 20);
}

function rotateFaceCW(face: FaceColor[], n: number): FaceColor[] {
  const next = [...face];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      next[c * n + (n - 1 - r)] = face[r * n + c];
    }
  }
  return next;
}

function applyCubeLayerTurn(
  faces: Record<CubeFaceName, FaceColor[]>,
  n: number,
  face: CubeFaceName,
  layer: number
): void {
  if (layer === 0) {
    faces[face] = rotateFaceCW(faces[face], n);
  }

  const getRow = (f: CubeFaceName, r: number) =>
    Array.from({ length: n }, (_, c) => faces[f][r * n + c]);
  const setRow = (f: CubeFaceName, r: number, vals: FaceColor[]) => {
    for (let c = 0; c < n; c++) faces[f][r * n + c] = vals[c];
  };
  const getCol = (f: CubeFaceName, c: number) =>
    Array.from({ length: n }, (_, r) => faces[f][r * n + c]);
  const setCol = (f: CubeFaceName, c: number, vals: FaceColor[]) => {
    for (let r = 0; r < n; r++) faces[f][r * n + c] = vals[r];
  };

  const k = layer;
  const inv = n - 1 - k;

  if (face === 'U') {
    const tmp = getRow('F', k);
    setRow('F', k, getRow('R', k));
    setRow('R', k, getRow('B', k));
    setRow('B', k, getRow('L', k));
    setRow('L', k, tmp);
  } else if (face === 'D') {
    const tmp = getRow('F', inv);
    setRow('F', inv, getRow('L', inv));
    setRow('L', inv, getRow('B', inv));
    setRow('B', inv, getRow('R', inv));
    setRow('R', inv, tmp);
  } else if (face === 'R') {
    const tmp = getCol('U', inv);
    setCol('U', inv, getCol('F', inv));
    setCol('F', inv, getCol('D', inv));
    setCol('D', inv, [...getCol('B', k)].reverse());
    setCol('B', k, [...tmp].reverse());
  } else if (face === 'L') {
    const tmp = getCol('U', k);
    setCol('U', k, [...getCol('B', inv)].reverse());
    setCol('B', inv, [...getCol('D', k)].reverse());
    setCol('D', k, getCol('F', k));
    setCol('F', k, tmp);
  } else if (face === 'F') {
    const tmp = getRow('U', inv);
    setRow('U', inv, [...getCol('L', inv)].reverse());
    setCol('L', inv, getRow('D', k));
    setRow('D', k, [...getCol('R', k)].reverse());
    setCol('R', k, tmp);
  } else if (face === 'B') {
    const tmp = getRow('U', k);
    setRow('U', k, getCol('R', inv));
    setCol('R', inv, [...getRow('D', inv)].reverse());
    setRow('D', inv, getCol('L', k));
    setCol('L', k, [...tmp].reverse());
  }
}

function cycle3<T>(
  a: [T[], number],
  b: [T[], number],
  c: [T[], number],
  ccw: boolean
): void {
  const va = a[0][a[1]];
  const vb = b[0][b[1]];
  const vc = c[0][c[1]];
  if (!ccw) {
    a[0][a[1]] = vc;
    b[0][b[1]] = va;
    c[0][c[1]] = vb;
  } else {
    a[0][a[1]] = vb;
    b[0][b[1]] = vc;
    c[0][c[1]] = va;
  }
}

export function applyScrambleToNet(
  event: CubeEvent,
  scramble: string
): CubeNetState {
  if (event === 'pyra') {
    const faces: Record<'F' | 'L' | 'R' | 'D', FaceColor[]> = {
      F: Array(9).fill('G'),
      L: Array(9).fill('O'),
      R: Array(9).fill('B'),
      D: Array(9).fill('Y'),
    };
    const tokens = scramble
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    for (const token of tokens) {
      const m = token.match(/^([ULRBulrb])('?)$/);
      if (!m) continue;
      const base = m[1];
      const ccw = m[2] === "'";

      if (base === 'u' || base === 'U') {
        cycle3([faces.F, 0], [faces.L, 0], [faces.R, 0], ccw);
        if (base === 'U') {
          cycle3([faces.F, 1], [faces.L, 1], [faces.R, 1], ccw);
          cycle3([faces.F, 2], [faces.L, 2], [faces.R, 2], ccw);
          cycle3([faces.F, 3], [faces.L, 3], [faces.R, 3], ccw);
        }
      } else if (base === 'l' || base === 'L') {
        cycle3([faces.F, 4], [faces.D, 4], [faces.L, 8], ccw);
        if (base === 'L') {
          cycle3([faces.F, 1], [faces.D, 6], [faces.L, 6], ccw);
          cycle3([faces.F, 6], [faces.D, 1], [faces.L, 3], ccw);
          cycle3([faces.F, 5], [faces.D, 5], [faces.L, 7], ccw);
        }
      } else if (base === 'r' || base === 'R') {
        cycle3([faces.F, 8], [faces.R, 4], [faces.D, 8], ccw);
        if (base === 'R') {
          cycle3([faces.F, 3], [faces.R, 6], [faces.D, 6], ccw);
          cycle3([faces.F, 6], [faces.R, 1], [faces.D, 3], ccw);
          cycle3([faces.F, 7], [faces.R, 5], [faces.D, 7], ccw);
        }
      } else if (base === 'b' || base === 'B') {
        cycle3([faces.L, 4], [faces.D, 0], [faces.R, 8], ccw);
        if (base === 'B') {
          cycle3([faces.L, 1], [faces.D, 3], [faces.R, 6], ccw);
          cycle3([faces.L, 6], [faces.D, 1], [faces.R, 3], ccw);
          cycle3([faces.L, 5], [faces.D, 2], [faces.R, 7], ccw);
        }
      }
    }

    return { kind: 'pyra', faces };
  }

  const size: 2 | 3 | 4 = event === '2x2' ? 2 : event === '4x4' ? 4 : 3;
  const count = size * size;
  const faces: Record<CubeFaceName, FaceColor[]> = {
    U: Array(count).fill('W'),
    D: Array(count).fill('Y'),
    F: Array(count).fill('G'),
    B: Array(count).fill('B'),
    L: Array(count).fill('O'),
    R: Array(count).fill('R'),
  };

  const tokens = scramble
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    const match = token.match(/^([UDFBRL])(w?)(2|'|)$/);
    if (!match) continue;
    const face = match[1] as CubeFaceName;
    const wide = match[2] === 'w';
    const mod = match[3];
    const turns = mod === '2' ? 2 : mod === "'" ? 3 : 1;

    for (let t = 0; t < turns; t++) {
      applyCubeLayerTurn(faces, size, face, 0);
      if (wide && size >= 3) {
        applyCubeLayerTurn(faces, size, face, 1);
      }
    }
  }

  return { kind: 'cube', size, faces };
}
