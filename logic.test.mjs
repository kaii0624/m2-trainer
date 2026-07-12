import assert from "node:assert/strict";
import {
  EDGE_PIECES,
  FACES,
  M2_SECOND_TARGET,
  TARGET_STICKERS,
  applyScramble,
  createPairChallenge,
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
assert.deepEqual(M2_SECOND_TARGET, { UF: "DB", DB: "UF", FU: "BD", BD: "FU" });

for (let firstIndex = 0; firstIndex < 22; firstIndex += 1) {
  for (let secondIndex = 0; secondIndex < 20; secondIndex += 1) {
    const random = sequenceRandom([(firstIndex + 0.1) / 22, (secondIndex + 0.1) / 20]);
    const challenge = createPairChallenge(random);
    assert.notEqual(challenge.first.edge, challenge.secondRaw.edge);
    assert.equal(challenge.pair.length, 2);
    const colored = FACES.flatMap((face) => challenge.state[face]).filter((color) => color !== "X");
    assert.equal(colored.length, 4);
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

const akebono = createPairChallenge(sequenceRandom([4.1 / 22, 8.1 / 20]));
assert.equal(akebono.first.orientation, "UB");
assert.equal(akebono.secondRaw.orientation, "FL");
assert.equal(akebono.pair, "あけ");
assert.equal(akebono.mnemonic, "あけぼの");
assert.equal(akebono.state.D[1], "U");
assert.equal(akebono.state.F[7], "B");
assert.equal(akebono.state.U[1], "F");
assert.equal(akebono.state.B[1], "L");

const secondTargetUf = createPairChallenge(sequenceRandom([4.1 / 22, 0.01]));
assert.equal(secondTargetUf.secondRaw.orientation, "UF");
assert.equal(secondTargetUf.secondMemo.orientation, "DB");
assert.equal(secondTargetUf.pair, "ある");

const secondTargetFu = createPairChallenge(sequenceRandom([4.1 / 22, 1.01 / 20]));
assert.equal(secondTargetFu.secondRaw.orientation, "FU");
assert.equal(secondTargetFu.secondMemo.orientation, "BD");
assert.equal(secondTargetFu.pair, "あつ");

console.log("M2 logic: ok");
