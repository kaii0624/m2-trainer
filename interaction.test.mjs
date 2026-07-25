import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [html, css, app] = await Promise.all([
  readFile(new URL("./index.html", import.meta.url), "utf8"),
  readFile(new URL("./styles.css", import.meta.url), "utf8"),
  readFile(new URL("./app.mjs", import.meta.url), "utf8"),
]);

assert.match(html, /maximum-scale=1/);
assert.match(html, /user-scalable=no/);
assert.match(css, /html,\s*body\s*\{[\s\S]*?touch-action:\s*none;/);

for (const id of ["timer-toggle", "timer-elapsed", "timer-history"]) {
  assert.ok(html.includes(`id="${id}"`), `${id} timer element`);
}

for (const id of ["tab-corner", "toggle-edges", "toggle-corners", "next-challenge"]) {
  assert.ok(html.includes(`id="${id}"`), `${id} Old Pochmann control`);
}

assert.match(html, /id="timer-toggle"[\s\S]*?>Start<\/button>/);
assert.match(css, /\.timer\s*\{[\s\S]*?justify-self:\s*start;/);
assert.match(css, /\.cube\.hide-edges\s+\.sticker\[data-kind="edge"\]/);
assert.ok(app.includes("m2-trainer-recent-times"), "persistent recent times");
assert.ok(app.includes("requestAnimationFrame(updateTimer)"), "smooth elapsed timer");
assert.ok(app.includes("createCornerChallenge"), "corner recall mode");
assert.ok(app.includes("syncPieceVisibility"), "piece visibility controls");
assert.ok(app.includes("corner: { pitch: -24, yaw: 148 }"), "ULB buffer view");

const sampledColors = {
  white: "#ecf1ee",
  green: "#2ba241",
  red: "#e9331b",
  blue: "#1257b7",
  orange: "#f8720c",
  yellow: "#cbcb17",
};

for (const [name, hex] of Object.entries(sampledColors)) {
  assert.ok(css.includes(`--sticker-${name}: ${hex};`), `${name} sampled color`);
}

const stickerRule = css.match(/\.sticker\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
assert.ok(stickerRule.includes("border: 0;"), "flat sticker border");
assert.ok(!stickerRule.includes("background-image"), "no color overlay");
assert.ok(!stickerRule.includes("box-shadow"), "no sticker shadow");

for (const eventName of [
  "gesturestart",
  "gesturechange",
  "gestureend",
  "touchstart",
  "touchmove",
  "dblclick",
  "wheel",
]) {
  assert.ok(app.includes(`"${eventName}"`), `${eventName} zoom guard`);
}

console.log("Interaction guards: ok");
