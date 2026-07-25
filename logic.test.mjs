import assert from "node:assert/strict";
import {
  CORNER_PIECES,
  CORNER_TARGET_STICKERS,
  EDGE_PIECES,
  FACES,
  TARGET_STICKERS,
  applyScramble,
  createCornerChallenge,
  createEdgeChallenge,
  createSolvedStickers,
  generateScramble,
  stateFromStickers,
} from "./logic.mjs";

function sequenceRandom(values) {
  let index = 0;
  return () => values[index++ % values.length];
}

const solved = stateFromStickers(createSolvedStickers());
for (const face of FACES) assert.deepEqual(solved[face], Array(9).fill(face));

for (const move of ["U", "F", "R", "B", "L", "D"]) {
  const state = applyScramble(`${move} ${move} ${move} ${move}`);
  for (const face of FACES) assert.deepEqual(state[face], solved[face], `${move} x4`);
}

for (const move of ["U", "F", "R", "B", "L", "D"]) {
  const state = applyScramble(`${move} ${move}'`);
  for (const face of FACES) assert.deepEqual(state[face], solved[face], `${move} + inverse`);
}

assert.equal(EDGE_PIECES.length, 12);
assert.equal(TARGET_STICKERS.length, 22);
assert.equal(new Set(TARGET_STICKERS.map((target) => target.letter)).size, 22);
for (let firstIndex = 0; firstIndex < 22; firstIndex += 1) {
  const random = sequenceRandom([(firstIndex + 0.1) / 22]);
  const challenge = createEdgeChallenge(random);
  assert.equal(challenge.letter.length, 1);
  assert.equal(challenge.target.letter, challenge.letter);
  const colored = FACES.flatMap((face) => challenge.state[face]).filter((color) => color !== "X");
  assert.equal(colored.length, 8);
  for (const face of FACES) assert.equal(challenge.state[face][4], face);
}

const expectedCornerColors = {
  う: ["U", "R", "F"],
  き: ["F", "U", "R"],
  さ: ["R", "F", "U"],
  え: ["U", "F", "L"],
  か: ["F", "L", "U"],
  み: ["L", "U", "F"],
  い: ["U", "B", "R"],
  た: ["B", "R", "U"],
  し: ["R", "U", "B"],
  り: ["D", "F", "R"],
  く: ["F", "R", "D"],
  せ: ["R", "D", "F"],
  ら: ["D", "L", "F"],
  け: ["F", "D", "L"],
  む: ["L", "F", "D"],
  る: ["D", "R", "B"],
  て: ["B", "D", "R"],
  す: ["R", "B", "D"],
  れ: ["D", "B", "L"],
  つ: ["B", "L", "D"],
  め: ["L", "D", "B"],
};

assert.equal(CORNER_PIECES.length, 8);
assert.equal(CORNER_PIECES.flatMap((piece) => piece.stickers).length, 24);
assert.equal(CORNER_TARGET_STICKERS.length, 21);
assert.equal(new Set(CORNER_TARGET_STICKERS.map((target) => target.letter)).size, 21);
assert.deepEqual(
  new Set(CORNER_PIECES.flatMap((piece) => piece.stickers).filter((item) => item.buffer).map((item) => item.letter)),
  new Set(["あ", "ま", "ち"]),
);

for (let firstIndex = 0; firstIndex < 21; firstIndex += 1) {
  const random = sequenceRandom([(firstIndex + 0.1) / 21]);
  const challenge = createCornerChallenge(random);
  assert.equal(challenge.letter.length, 1);
  assert.equal(challenge.target.letter, challenge.letter);
  assert.deepEqual(
    [challenge.state.U[0], challenge.state.L[0], challenge.state.B[2]],
    expectedCornerColors[challenge.letter],
    `${challenge.letter} ULB orientation`,
  );

  const colored = FACES.flatMap((face) => challenge.state[face]).filter((color) => color !== "X");
  assert.equal(colored.length, 9);
  for (const face of FACES) {
    assert.equal(challenge.state[face][4], face);
    const nonBlackIndexes = challenge.state[face]
      .map((color, index) => ({ color, index }))
      .filter((item) => item.color !== "X")
      .map((item) => item.index);
    const expectedIndexes = face === "U" || face === "L" ? [0, 4] : face === "B" ? [2, 4] : [4];
    assert.deepEqual(nonBlackIndexes, expectedIndexes);
  }
}

const scramble = generateScramble(20, sequenceRandom([0.01, 0.34, 0.67, 0.99]));
assert.equal(scramble.length, 20);
for (let index = 1; index < scramble.length; index += 1) {
  const face = scramble[index][0];
  const previousFace = scramble[index - 1][0];
  const axis = (item) => item === "U" || item === "D" ? "y" : item === "F" || item === "B" ? "z" : "x";
  assert.notEqual(axis(face), axis(previousFace));
}

const scrambledState = applyScramble(scramble);
for (const face of FACES) {
  const count = FACES.flatMap((side) => scrambledState[side]).filter((color) => color === face).length;
  assert.equal(count, 9, `${face} sticker count`);
}

const singleTarget = createEdgeChallenge(sequenceRandom([4.1 / 22]));
assert.equal(singleTarget.target.orientation, "UB");
assert.equal(singleTarget.letter, "あ");
assert.equal(singleTarget.state.D[1], "U");
assert.equal(singleTarget.state.F[7], "B");
for (const face of FACES) {
  const nonBlack = singleTarget.state[face]
    .map((color, index) => ({ color, index }))
    .filter((item) => item.color !== "X");
  const expectedIndexes = face === "D" ? [1, 4] : face === "F" ? [4, 7] : [4];
  assert.deepEqual(nonBlack.map((item) => item.index), expectedIndexes);
}

console.log("BLD logic: ok");
