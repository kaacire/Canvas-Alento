import { shuffle } from "./minigameLogic";
import type { TangramShape } from "./card";

/**
 * Tangram em grade: cada silhueta é um desenho em células e cada letra é uma peça.
 * As peças saem da própria silhueta, então sempre existe uma solução.
 */

const LAYOUTS: Record<TangramShape, readonly string[]> = {
  house: [
    "..AB..",
    ".AABB.",
    "AAABBB",
    "CCCDDD",
    "CCCDDD",
    "CCCDDD",
  ],
  heart: [
    ".AA.BB.",
    "AAACBBB",
    "AAACBBB",
    ".AACBB.",
    "..ACB..",
    "...C...",
  ],
  tree: [
    "..A..",
    ".AAB.",
    "AAABB",
    "CCDDD",
    "..E..",
    "..E..",
  ],
  boat: [
    "...A...",
    "..AAB..",
    ".AAABB.",
    "CCCCDDD",
    ".CCCDD.",
  ],
};

export type Cell = readonly [row: number, col: number];

export interface TangramPiece {
  /** letra da peça no desenho */
  id: string;
  /** células na posição original (da silhueta) */
  cells: Cell[];
}

export interface TangramBoard {
  rows: number;
  cols: number;
  /** células que fazem parte da silhueta, no formato "linha,coluna" */
  filled: Set<string>;
  pieces: TangramPiece[];
}

const key = (r: number, c: number) => `${r},${c}`;

export function tangramBoard(shape: TangramShape): TangramBoard {
  const rows = LAYOUTS[shape];
  const filled = new Set<string>();
  const byId = new Map<string, Cell[]>();
  rows.forEach((line, r) =>
    [...line].forEach((ch, c) => {
      if (ch === ".") return;
      filled.add(key(r, c));
      byId.set(ch, [...(byId.get(ch) ?? []), [r, c]]);
    }),
  );
  return {
    rows: rows.length,
    cols: Math.max(...rows.map((l) => l.length)),
    filled,
    pieces: [...byId.entries()].map(([id, cells]) => ({ id, cells })),
  };
}

/** Leva a peça para o canto (0,0), sempre com a mesma ordem de células (linha, depois coluna). */
export function normalizeCells(cells: readonly Cell[]): Cell[] {
  const minR = Math.min(...cells.map((c) => c[0]));
  const minC = Math.min(...cells.map((c) => c[1]));
  return cells
    .map(([r, c]) => [r - minR, c - minC] as Cell)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

/** Gira 90° no sentido horário. */
export const rotateCells = (cells: readonly Cell[]): Cell[] => normalizeCells(cells.map(([r, c]) => [c, -r] as Cell));

export function rotateTimes(cells: readonly Cell[], times: number): Cell[] {
  let out = normalizeCells(cells);
  for (let i = 0; i < ((times % 4) + 4) % 4; i++) out = rotateCells(out);
  return out;
}

/** Células que a peça ocuparia se a sua primeira célula ficasse em `anchor`. */
export function cellsAt(cells: readonly Cell[], anchor: Cell): Cell[] {
  const norm = normalizeCells(cells);
  return norm.map(([r, c]) => [anchor[0] + r - norm[0][0], anchor[1] + c - norm[0][1]] as Cell);
}

/** Cabe? Todas as células precisam estar na silhueta e livres. */
export function canPlace(board: TangramBoard, occupied: ReadonlySet<string>, cells: readonly Cell[], anchor: Cell): boolean {
  return cellsAt(cells, anchor).every(([r, c]) => board.filled.has(key(r, c)) && !occupied.has(key(r, c)));
}

export interface TangramStart {
  /** quantas vezes cada peça (na ordem de board.pieces) começa girada */
  rotations: number[];
  /** ordem de exibição das peças na bandeja */
  order: number[];
}

export function tangramStart(board: TangramBoard, rng: () => number): TangramStart {
  return {
    rotations: board.pieces.map(() => Math.floor(rng() * 4)),
    order: shuffle(board.pieces.map((_, i) => i), rng),
  };
}

/** Procura uma solução (usado nos testes: prova que a silhueta fecha). */
export function solveTangram(board: TangramBoard): { piece: number; rotation: number; anchor: Cell }[] | null {
  const solution: { piece: number; rotation: number; anchor: Cell }[] = [];
  const occupied = new Set<string>();
  const used = new Set<number>();
  const cellsList = [...board.filled].map((k) => k.split(",").map(Number) as unknown as Cell).sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const go = (): boolean => {
    const target = cellsList.find(([r, c]) => !occupied.has(key(r, c)));
    if (!target) return used.size === board.pieces.length;
    for (let p = 0; p < board.pieces.length; p++) {
      if (used.has(p)) continue;
      for (let rotation = 0; rotation < 4; rotation++) {
        const shape = rotateTimes(board.pieces[p].cells, rotation);
        // a primeira célula da peça (a mais acima/esquerda) cobre o primeiro vazio
        const placed = cellsAt(shape, target);
        if (!placed.every(([r, c]) => board.filled.has(key(r, c)) && !occupied.has(key(r, c)))) continue;
        placed.forEach(([r, c]) => occupied.add(key(r, c)));
        used.add(p);
        solution.push({ piece: p, rotation, anchor: target });
        if (go()) return true;
        solution.pop();
        used.delete(p);
        placed.forEach(([r, c]) => occupied.delete(key(r, c)));
      }
    }
    return false;
  };
  return go() ? solution : null;
}

