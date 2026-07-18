export const MAX_RECENT_TIMES = 5;

function safeMilliseconds(value) {
  const milliseconds = Number(value);
  return Number.isFinite(milliseconds) && milliseconds >= 0 ? milliseconds : 0;
}

export function formatElapsedTime(value) {
  const totalCentiseconds = Math.floor(safeMilliseconds(value) / 10);
  const centiseconds = String(totalCentiseconds % 100).padStart(2, "0");
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  if (minutes === 0) return `${seconds}.${centiseconds}`;
  return `${minutes}:${String(seconds).padStart(2, "0")}.${centiseconds}`;
}

export function formatRecentTime(value) {
  const milliseconds = safeMilliseconds(value);
  if (milliseconds < 60_000) return formatElapsedTime(milliseconds);

  const totalSeconds = Math.floor(milliseconds / 1_000);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${Math.floor(totalSeconds / 60)}:${seconds}`;
}

export function normalizeRecentTimes(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((time) => typeof time === "number" && Number.isFinite(time) && time >= 0)
    .slice(0, MAX_RECENT_TIMES);
}

export function recordRecentTime(times, elapsedTime) {
  const time = Number(elapsedTime);
  if (!Number.isFinite(time) || time < 0) return normalizeRecentTimes(times);
  return [time, ...normalizeRecentTimes(times)].slice(0, MAX_RECENT_TIMES);
}
