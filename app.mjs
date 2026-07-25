import {
  FACES,
  applyScramble,
  createCornerChallenge,
  createEdgeChallenge,
  generateScramble,
} from "./logic.mjs";
import {
  formatElapsedTime,
  formatRecentTime,
  normalizeRecentTimes,
  recordRecentTime,
} from "./timer.mjs";

const cube = document.querySelector("#cube");
const stage = document.querySelector("#cube-stage");
const scrambleReadout = document.querySelector("#scramble");
const answer = document.querySelector("#answer");
const answerLetter = document.querySelector("#answer-letter");
const analysisControls = document.querySelector("#controls-analysis");
const recallControls = document.querySelector("#controls-recall");
const scrambleButton = document.querySelector("#new-scramble");
const cornersButton = document.querySelector("#toggle-corners");
const edgesButton = document.querySelector("#toggle-edges");
const revealButton = document.querySelector("#reveal-answer");
const nextChallengeButton = document.querySelector("#next-challenge");
const timerToggle = document.querySelector("#timer-toggle");
const timerElapsed = document.querySelector("#timer-elapsed");
const timerHistory = document.querySelector("#timer-history");
const tabs = [...document.querySelectorAll(".tab")];

const TIMER_STORAGE_KEY = "m2-trainer-recent-times";
const viewByMode = {
  analysis: { pitch: -24, yaw: -32 },
  edge: { pitch: -24, yaw: -32 },
  corner: { pitch: -24, yaw: 148 },
};

const stickerElements = Object.fromEntries(FACES.map((face) => [face, []]));
let mode = "analysis";
let analysisState;
let edgeChallenge;
let cornerChallenge;
let cornersHidden = false;
let edgesHidden = false;
let answerVisible = false;
let pitch = viewByMode.analysis.pitch;
let yaw = viewByMode.analysis.yaw;
let pointer = null;
let inertiaFrame = 0;
let velocityX = 0;
let velocityY = 0;
let timerRunning = false;
let timerStartedAt = 0;
let elapsedTime = 0;
let timerFrame = 0;
let recentTimes = loadRecentTimes();

function preventBrowserZoom(event) {
  event.preventDefault();
}

for (const eventName of ["gesturestart", "gesturechange", "gestureend"]) {
  document.addEventListener(eventName, preventBrowserZoom, { passive: false });
}

for (const eventName of ["touchstart", "touchmove"]) {
  document.addEventListener(eventName, (event) => {
    if (event.touches.length > 1) preventBrowserZoom(event);
  }, { passive: false });
}

document.addEventListener("dblclick", preventBrowserZoom, { passive: false });
document.addEventListener("wheel", (event) => {
  if (event.ctrlKey) preventBrowserZoom(event);
}, { passive: false });

function loadRecentTimes() {
  try {
    return normalizeRecentTimes(JSON.parse(localStorage.getItem(TIMER_STORAGE_KEY)));
  } catch {
    return [];
  }
}

function saveRecentTimes() {
  try {
    localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(recentTimes));
  } catch {
    // The timer still works when storage is unavailable.
  }
}

function drawTimerHistory() {
  timerHistory.replaceChildren(...recentTimes.map((time) => {
    const item = document.createElement("span");
    item.textContent = formatRecentTime(time);
    return item;
  }));
}

function drawElapsedTime(time = elapsedTime) {
  timerElapsed.value = formatElapsedTime(time);
  timerElapsed.textContent = timerElapsed.value;
}

function updateTimer(now) {
  if (!timerRunning) return;
  elapsedTime = now - timerStartedAt;
  drawElapsedTime();
  timerFrame = requestAnimationFrame(updateTimer);
}

function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  elapsedTime = 0;
  timerStartedAt = performance.now();
  timerToggle.textContent = "Stop";
  timerToggle.setAttribute("aria-pressed", "true");
  timerToggle.setAttribute("aria-label", "タイマーを停止");
  drawElapsedTime();
  timerFrame = requestAnimationFrame(updateTimer);
}

function stopTimer() {
  if (!timerRunning) return;
  elapsedTime = performance.now() - timerStartedAt;
  timerRunning = false;
  cancelAnimationFrame(timerFrame);
  timerFrame = 0;
  recentTimes = recordRecentTime(recentTimes, elapsedTime);
  saveRecentTimes();
  drawElapsedTime();
  drawTimerHistory();
  timerToggle.textContent = "Start";
  timerToggle.setAttribute("aria-pressed", "false");
  timerToggle.setAttribute("aria-label", "タイマーを開始");
}

function toggleTimer() {
  if (timerRunning) stopTimer();
  else startTimer();
}

function buildCube() {
  for (const face of FACES) {
    const faceElement = document.createElement("div");
    faceElement.className = "cube-face";
    faceElement.dataset.face = face;

    for (let index = 0; index < 9; index += 1) {
      const row = Math.floor(index / 3);
      const column = index % 3;
      const sticker = document.createElement("span");
      sticker.className = "sticker";
      sticker.dataset.kind = row === 1 && column === 1
        ? "center"
        : row === 1 || column === 1
          ? "edge"
          : "corner";
      sticker.dataset.color = face;
      faceElement.append(sticker);
      stickerElements[face].push(sticker);
    }

    cube.append(faceElement);
  }
}

function drawCube(state) {
  for (const face of FACES) {
    state[face].forEach((color, index) => {
      stickerElements[face][index].dataset.color = color;
    });
  }
}

function setCubeTransform() {
  cube.style.transform = `rotateX(${pitch}deg) rotateY(${yaw}deg)`;
}

function newScramble() {
  const moves = generateScramble();
  analysisState = applyScramble(moves);
  scrambleReadout.textContent = moves.join(" ");
  if (mode === "analysis") drawCube(analysisState);
  scrambleButton.animate(
    [
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(130deg) scale(.94)" },
      { transform: "rotate(0deg) scale(1)" },
    ],
    { duration: 260, easing: "ease-out" },
  );
}

function hideAnswer() {
  answerVisible = false;
  answer.classList.remove("is-visible");
  answer.hidden = true;
  revealButton.setAttribute("aria-pressed", "false");
  revealButton.setAttribute("aria-label", "正解を見る");
}

function newEdge() {
  edgeChallenge = createEdgeChallenge();
  if (mode === "edge") {
    answerLetter.textContent = edgeChallenge.letter;
    hideAnswer();
    drawCube(edgeChallenge.state);
  }
}

function newCorner() {
  cornerChallenge = createCornerChallenge();
  if (mode === "corner") {
    answerLetter.textContent = cornerChallenge.letter;
    hideAnswer();
    drawCube(cornerChallenge.state);
  }
}

function newChallenge() {
  if (mode === "corner") newCorner();
  else newEdge();
}

function toggleAnswer() {
  answerVisible = !answerVisible;
  answer.hidden = !answerVisible;
  answer.classList.toggle("is-visible", answerVisible);
  revealButton.setAttribute("aria-pressed", String(answerVisible));
  revealButton.setAttribute("aria-label", answerVisible ? "正解を隠す" : "正解を見る");
}

function setMode(nextMode) {
  if (nextMode === mode) return;
  stopInertia();
  viewByMode[mode] = { pitch, yaw };
  mode = nextMode;
  ({ pitch, yaw } = viewByMode[mode]);
  const isAnalysis = mode === "analysis";
  const challenge = mode === "corner" ? cornerChallenge : edgeChallenge;

  tabs.forEach((tab) => {
    const selected = tab.dataset.mode === mode;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  hideAnswer();
  if (!isAnalysis) answerLetter.textContent = challenge.letter;
  scrambleReadout.hidden = !isAnalysis;
  answer.hidden = isAnalysis || !answerVisible;
  analysisControls.hidden = !isAnalysis;
  recallControls.hidden = isAnalysis;
  syncPieceVisibility();
  drawCube(isAnalysis ? analysisState : challenge.state);
  setCubeTransform();
}

function syncPieceVisibility() {
  cornersButton.setAttribute("aria-pressed", String(cornersHidden));
  cornersButton.setAttribute("aria-label", cornersHidden ? "コーナーを表示" : "コーナーを非表示");
  edgesButton.setAttribute("aria-pressed", String(edgesHidden));
  edgesButton.setAttribute("aria-label", edgesHidden ? "エッジを表示" : "エッジを非表示");
  cube.classList.toggle("hide-corners", cornersHidden && mode === "analysis");
  cube.classList.toggle("hide-edges", edgesHidden && mode === "analysis");
}

function toggleCorners() {
  cornersHidden = !cornersHidden;
  if (cornersHidden) edgesHidden = false;
  syncPieceVisibility();
}

function toggleEdges() {
  edgesHidden = !edgesHidden;
  if (edgesHidden) cornersHidden = false;
  syncPieceVisibility();
}

function stopInertia() {
  cancelAnimationFrame(inertiaFrame);
  inertiaFrame = 0;
}

function startInertia() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  stopInertia();

  function frame() {
    velocityX *= 0.9;
    velocityY *= 0.9;
    if (Math.abs(velocityX) + Math.abs(velocityY) < 0.04) {
      inertiaFrame = 0;
      return;
    }
    yaw += velocityX;
    pitch -= velocityY;
    setCubeTransform();
    inertiaFrame = requestAnimationFrame(frame);
  }

  inertiaFrame = requestAnimationFrame(frame);
}

stage.addEventListener("pointerdown", (event) => {
  if (pointer) return;
  stopInertia();
  stage.setPointerCapture(event.pointerId);
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  velocityX = 0;
  velocityY = 0;
});

stage.addEventListener("pointermove", (event) => {
  if (!pointer || pointer.id !== event.pointerId) return;
  const deltaX = event.clientX - pointer.x;
  const deltaY = event.clientY - pointer.y;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  velocityX = deltaX * 0.42;
  velocityY = deltaY * 0.42;
  yaw += velocityX;
  pitch -= velocityY;
  setCubeTransform();
});

function releasePointer(event) {
  if (!pointer || pointer.id !== event.pointerId) return;
  pointer = null;
  startInertia();
}

stage.addEventListener("pointerup", releasePointer);
stage.addEventListener("pointercancel", releasePointer);

stage.addEventListener("keydown", (event) => {
  const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  if (event.key === "ArrowUp") pitch += 8;
  if (event.key === "ArrowDown") pitch -= 8;
  if (event.key === "ArrowLeft") yaw -= 8;
  if (event.key === "ArrowRight") yaw += 8;
  setCubeTransform();
});

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => setMode(tab.dataset.mode));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = tabs[(index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus();
    setMode(next.dataset.mode);
  });
});

scrambleButton.addEventListener("click", newScramble);
cornersButton.addEventListener("click", toggleCorners);
edgesButton.addEventListener("click", toggleEdges);
revealButton.addEventListener("click", toggleAnswer);
nextChallengeButton.addEventListener("click", newChallenge);
timerToggle.addEventListener("click", toggleTimer);

buildCube();
newScramble();
newEdge();
newCorner();
setCubeTransform();
syncPieceVisibility();
drawElapsedTime();
drawTimerHistory();

window.__M2_TRAINER__ = Object.freeze({
  get mode() { return mode; },
  get edgeChallenge() { return edgeChallenge; },
  get cornerChallenge() { return cornerChallenge; },
  get analysisState() { return analysisState; },
  get cornersHidden() { return cornersHidden; },
  get edgesHidden() { return edgesHidden; },
  get timerRunning() { return timerRunning; },
  get elapsedTime() { return elapsedTime; },
  get recentTimes() { return [...recentTimes]; },
  setMode,
  newScramble,
  newEdge,
  newCorner,
  toggleCorners,
  toggleEdges,
  startTimer,
  stopTimer,
});
