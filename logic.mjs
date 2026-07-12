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

export const TARGET_STICKERS = Object.freeze(
  EDGE_PIECES.flatMap((piece) => piece.stickers)
    .filter((item) => !item.buffer)
    .map((item) => Object.freeze({ ...item })),
);

const TARGET_BY_ORIENTATION = new Map(TARGET_STICKERS.map((item) => [item.orientation, item]));
const EDGE_BY_ID = new Map(EDGE_PIECES.map((item) => [item.id, item]));

// In classic M2, the second target in each memo pair sees the M-slice displaced.
export const M2_SECOND_TARGET = Object.freeze({
  UF: "DB",
  DB: "UF",
  FU: "BD",
  BD: "FU",
});

const PAIR_WORDS = Object.freeze({
  あい: "あいさつ",
  あけ: "あけぼの",
  あさ: "あさひ",
  あし: "あしあと",
  あめ: "あめだま",
  いえ: "いえなみ",
  いし: "いしころ",
  いす: "いす取り",
  うた: "うたごえ",
  うみ: "うみねこ",
  えき: "えきまえ",
  かさ: "かさ雲",
  かめ: "かめのこ",
  きつ: "きつね",
  きり: "きりん",
  けし: "けしき",
  けむ: "けむり",
  さけ: "さけ茶漬け",
  さる: "さる山",
  しま: "しまうま",
  すし: "すし桶",
  せみ: "せみしぐれ",
  たい: "たいよう",
  たき: "たき火",
  ちす: "ちず帳",
  つき: "つき明かり",
  てら: "てらこや",
  まめ: "まめ電球",
  みみ: "みみかき",
  むし: "むしめがね",
  めし: "めし茶碗",
  りす: "りす小屋",
  るり: "るり色",
  れき: "れきし",
});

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

function targetForOrientation(orientation) {
  const target = TARGET_BY_ORIENTATION.get(orientation);
  if (!target) throw new Error(`Unknown target: ${orientation}`);
  return target;
}

function mateOf(target) {
  const piece = EDGE_BY_ID.get(target.edge);
  return piece.stickers.find((item) => item.orientation !== target.orientation);
}

function mnemonicFor(pair) {
  if (PAIR_WORDS[pair]) return PAIR_WORDS[pair];
  const tails = ["ロボ", "ねこ", "パン", "スター", "タワー", "ボックス", "ドラゴン"];
  const code = [...pair].reduce((sum, character) => sum + character.codePointAt(0), 0);
  return `${pair}${tails[code % tails.length]}`;
}

export function createPairChallenge(random = Math.random) {
  const first = pick(TARGET_STICKERS, random);
  const secondRaw = pick(TARGET_STICKERS.filter((item) => item.edge !== first.edge), random);
  const correctedOrientation = M2_SECOND_TARGET[secondRaw.orientation] ?? secondRaw.orientation;
  const secondMemo = targetForOrientation(correctedOrientation);
  const firstMate = mateOf(first);
  const secondMate = mateOf(secondRaw);
  const state = emptyFaceState();

  // Classic M2 trace begins on the D-facing sticker of the DF buffer.
  state.D[1] = first.face;
  state.F[7] = firstMate.face;

  // The next piece sits in the home slot of the first oriented target.
  state[first.face][first.index] = secondRaw.face;
  state[firstMate.face][firstMate.index] = secondMate.face;

  const pair = first.letter + secondMemo.letter;
  return Object.freeze({
    first: Object.freeze({ ...first }),
    secondRaw: Object.freeze({ ...secondRaw }),
    secondMemo: Object.freeze({ ...secondMemo }),
    state,
    pair,
    mnemonic: mnemonicFor(pair),
  });
}
