import assert from "node:assert/strict";
import {
  MAX_RECENT_TIMES,
  formatElapsedTime,
  formatRecentTime,
  normalizeRecentTimes,
  recordRecentTime,
} from "./timer.mjs";

assert.equal(MAX_RECENT_TIMES, 5);
assert.equal(formatElapsedTime(0), "0.00");
assert.equal(formatElapsedTime(9_999), "9.99");
assert.equal(formatElapsedTime(60_019), "1:00.01");
assert.equal(formatElapsedTime(-1), "0.00");
assert.equal(formatRecentTime(12_349), "12.34");
assert.equal(formatRecentTime(65_999), "1:05.99");

assert.deepEqual(normalizeRecentTimes(null), []);
assert.deepEqual(normalizeRecentTimes([1, "2", -3, null, 4, 5, 6, 7]), [1, 4, 5, 6, 7]);
assert.deepEqual(recordRecentTime([20, 30, 40, 50, 60], 10), [10, 20, 30, 40, 50]);
assert.deepEqual(recordRecentTime([20, 30], Number.NaN), [20, 30]);

console.log("Timer logic: ok");
