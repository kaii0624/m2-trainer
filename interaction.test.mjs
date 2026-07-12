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
