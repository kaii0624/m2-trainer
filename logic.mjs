export const FACES = ["U", "F", "R", "B", "L", "D"];

export const FACE_COLORS = Object.freeze({
  U: "white",
  F: "green",
  R: "red",
  B: "blue",
  L: "orange",
  D: "yellow",
});

const FACE_NORMALS = Object.freeze({
  U: [0, 1, 0],
  F: [0, 0, 1],
  R: [1, 0, 0],
  B: [0, 0, -1],
  L: [-1, 0, 0],
  D: [0, -1, 0],
});

export const EDGE_PIECES = Object.freeze([
  edge("UF", sticker("う", "UF", "U", 7), sticker("か", "FU", "F", 1)),
  edge("UR", sticker("い", "UR", "U", 5), sticker("さ", "RU", "R", 1)),
  edge("UB", sticker("あ", "UB", "U", 1), sticker("た", "BU", "B", 1)),
  edge("UL", sticker("え", "UL", "U", 3), sticker("ま", "LU", "L", 1)),
  edge("FR", sticker("き", "FR", "F", 5), sticker("せ", "RF", "R", 3)),
  edge("FL", sticker("け", "FL", "F", 3), sticker("み", "LF", "L", 5)),
  edge("BR", sticker("し", "RB", "R", 5), sticker("て", "BR", "B", 3)),
  edge("BL", sticker("ち", "BL", "B", 5), sticker("め", "LB", "L", 3)),
  edge("DF", sticker("ら", "DF", "D", 1, true), sticker("く", "FD", "F", 7, true)),
  edge("DR", sticker("り", "DR", "D", 5), sticker("す", "RD", "R", 7)),
  edge("DB", sticker("る", "DB", "D", 7), sticker("つ", "BD", "B", 7)),
  edge("DL", sticker("れ", "DL", "D", 3), sticker("む", "LD", "L", 7)),
]);

export const CORNER_PIECES = Object.freeze([
  corner("UFR", sticker("う", "UFR", "U", 8), sticker("さ", "RFU", "R", 0), sticker("き", "FUR", "F", 2)),
  corner("UFL", sticker("え", "UFL", "U", 6), sticker("か", "FLU", "F", 0), sticker("み", "LUF", "L", 2)),
  corner("ULB", sticker("あ", "ULB", "U", 0, true), sticker("ま", "LBU", "L", 0, true), sticker("ち", "BUL", "B", 2, true)),
  corner("UBR", sticker("い", "UBR", "U", 2), sticker("た", "BRU", "B", 0), sticker("し", "RUB", "R", 2)),
  corner("DFR", sticker("り", "DFR", "D", 2), sticker("く", "FRD", "F", 8), sticker("せ", "RDF", "R", 6)),
  corner("DLF", sticker("ら", "DLF", "D", 0), sticker("む", "LFD", "L", 8), sticker("け", "FDL", "F", 6)),
  corner("DBL", sticker("れ", "DBL", "D", 6), sticker("つ", "BLD", "B", 8), sticker("め", "LDB", "L", 6)),
  corner("DRB", sticker("る", "DRB", "D", 8), sticker("す", "RBD", "R", 8), sticker("て", "BDR", "B", 6)),
]);

export const TARGET_STICKERS = Object.freeze(
  EDGE_PIECES.flatMap((piece) => piece.stickers)
    .filter((item) => !item.buffer)
    .map((item) => Object.freeze({ ...item })),
);

export const CORNER_TARGET_STICKERS = Object.freeze(
  CORNER_PIECES.flatMap((piece) => piece.stickers)
    .filter((item) => !item.buffer)
    .map((item) => Object.freeze({ ...item })),
);

const EDGE_BY_ID = new Map(EDGE_PIECES.map((item) => [item.id, item]));
const CORNER_BY_ID = new Map(CORNER_PIECES.map((item) => [item.id, item]));
const ULB_BUFFER_SLOTS = Object.freeze([
  Object.freeze({ face: "U", index: 0 }),
  Object.freeze({ face: "L", index: 0 }),
  Object.freeze({ face: "B", index: 2 }),
]);

function sticker(letter, orientation, face, index, buffer = false) {
  return { letter, orientation, face, index, buffer };
}

function edge(id, first, second) {
  first.edge = id;
  second.edge = id;
  first.mate = second.orientation;
  second.mate = first.orientation;
  return Object.freeze({ id, stickers: Object.freeze([Object.freeze(first), Object.freeze(second)]) });
}

function corner(id, ...stickers) {
  for (const item of stickers) item.corner = id;
  return Object.freeze({ id, stickers: Object.freeze(stickers.map((item) => Object.freeze(item))) });
}

function facePosition(face, row, column) {
  switch (face) {
    case "F": return [column - 1, 1 - row, 1];
    case "B": return [1 - column, 1 - row, -1];
    case "U": return [column - 1, 1, row - 1];
    case "D": return [column - 1, -1, 1 - row];
    case "R": return [1, 1 - row, 1 - column];
    case "L": return [-1, 1 - row, column - 1];
    default: throw new Error(`Unknown face: ${face}`);
  }
}

function slotFromSticker(position, normal) {
  const face = faceFromNormal(normal);
  const [x, y, z] = position;
  let row;
  let column;

  switch (face) {
    case "F": row = 1 - y; column = x + 1; break;
    case "B": row = 1 - y; column = 1 - x; break;
    case "U": row = z + 1; column = x + 1; break;
    case "D": row = 1 - z; column = x + 1; break;
    case "R": row = 1 - y; column = 1 - z; break;
    case "L": row = 1 - y; column = z + 1; break;
    default: throw new Error("Sticker has no face normal");
  }

  return { face, index: row * 3 + column };
}

function faceFromNormal([x, y, z]) {
  if (y === 1) return "U";
  if (z === 1) return "F";
  if (x === 1) return "R";
  if (z === -1) return "B";
  if (x === -1) return "L";
  if (y === -1) return "D";
  throw new Error(`Invalid normal: ${x},${y},${z}`);
}

export function createSolvedStickers() {
  return FACES.flatMap((face) => {
    const normal = FACE_NORMALS[face];
    return Array.from({ length: 9 }, (_, index) => {
      const row = Math.floor(index / 3);
      const column = index % 3;
      return {
        color: face,
        position: facePosition(face, row, column),
        normal: [...normal],
      };
    });
  });
}

export function emptyFaceState(fill = "X") {
  return Object.fromEntries(FACES.map((face) => [face, Array(9).fill(fill)]));
}

export function stateFromStickers(stickers) {
  const state = emptyFaceState();
  for (const item of stickers) {
    const slot = slotFromSticker(item.position, item.normal);
    state[slot.face][slot.index] = item.color;
  }
  return state;
}

function rotateVector([x, y, z], axis, quarterTurns) {
  let turns = ((quarterTurns % 4) + 4) % 4;
  let vector = [x, y, z];
  while (turns > 0) {
    const [a, b, c] = vector;
    if (axis === 0) vector = [a, -c, b];
    if (axis === 1) vector = [c, b, -a];
    if (axis === 2) vector = [-b, a, c];
    turns -= 1;
  }
  return vector;
}

export function applyMove(stickers, token) {
  const match = /^([UFRBLD])([2']?)$/.exec(token);
  if (!match) throw new Error(`Invalid move: ${token}`);

  const face = match[1];
  const suffix = match[2];
  const normal = FACE_NORMALS[face];
  const axis = normal.findIndex((value) => value !== 0);
  const sign = normal[axis];
  const layer = sign;
  let quarterTurns = -sign;
  if (suffix === "'") quarterTurns *= -1;
  if (suffix === "2") quarterTurns *= 2;

  for (const item of stickers) {
    if (item.position[axis] !== layer) continue;
    item.position = rotateVector(item.position, axis, quarterTurns);
    item.normal = rotateVector(item.normal, axis, quarterTurns);
  }

  return stickers;
}

export function applyScramble(scramble) {
  const stickers = createSolvedStickers();
  const tokens = Array.isArray(scramble) ? scramble : scramble.trim().split(/\s+/).filter(Boolean);
  for (const token of tokens) applyMove(stickers, token);
  return stateFromStickers(stickers);
}

export function generateScramble(length = 20, random = Math.random) {
  const faces = ["U", "D", "F", "B", "R", "L"];
  const suffixes = ["", "'", "2"];
  const axis = { U: "y", D: "y", F: "z", B: "z", R: "x", L: "x" };
  const result = [];
  let previousAxis = null;

  while (result.length < length) {
    const candidates = faces.filter((face) => axis[face] !== previousAxis);
    const face = candidates[Math.floor(random() * candidates.length)];
    const suffix = suffixes[Math.floor(random() * suffixes.length)];
    result.push(face + suffix);
    previousAxis = axis[face];
  }

  return result;
}

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

function mateOf(target) {
  const piece = EDGE_BY_ID.get(target.edge);
  return piece.stickers.find((item) => item.orientation !== target.orientation);
}

export function createEdgeChallenge(random = Math.random) {
  const target = pick(TARGET_STICKERS, random);
  const mate = mateOf(target);
  const state = emptyFaceState();

  for (const face of FACES) state[face][4] = face;
  state.D[1] = target.face;
  state.F[7] = mate.face;

  return Object.freeze({
    target: Object.freeze({ ...target }),
    state,
    letter: target.letter,
  });
}

export function createCornerChallenge(random = Math.random) {
  const target = pick(CORNER_TARGET_STICKERS, random);
  const piece = CORNER_BY_ID.get(target.corner);
  const targetIndex = piece.stickers.findIndex((item) => item.orientation === target.orientation);
  const orientedStickers = Array.from(
    { length: piece.stickers.length },
    (_, offset) => piece.stickers[(targetIndex + offset) % piece.stickers.length],
  );
  const state = emptyFaceState();

  for (const face of FACES) state[face][4] = face;
  ULB_BUFFER_SLOTS.forEach((slot, index) => {
    state[slot.face][slot.index] = orientedStickers[index].face;
  });

  return Object.freeze({
    target: Object.freeze({ ...target }),
    state,
    letter: target.letter,
  });
}
