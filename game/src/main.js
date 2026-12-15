// main.js — input and frame loop for Twinlight Atelier.
// Mouse: click either twin panel, the scene tabs, or the buttons.
// Keyboard: arrows move a lens, Tab swaps panel, Enter/Space marks,
// H hint, 1/2/3 scenes, R restart, P pause, M mute, ? help.

import { PANEL } from "./config.js";
import { newGame, startScene, clickPanel, useHint, tick, nextScene, level, selfTest } from "./world.js";
import { render, BUTTONS, TABS } from "./render.js";
import { applyShot } from "./shots.js";
import { sfxFind, sfxMiss, sfxHint, sfxWin, sfxTick, sfxClick, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);

const g = newGame();
startScene(g, 0);
if (params.get("shot")) applyShot(g, params.get("shot"));
if (params.get("selftest")) {
  const results = selfTest();
  console.log("SELFTEST", results.map((r) => `${r.pass ? "PASS" : "FAIL"} ${r.name}`).join("\n"));
  window.__selftest = results;
}
window.__game = g;

function announce() {
  const rem = level(g).diffs.length - g.found.size;
  status.textContent = `${level(g).name}: ${rem} differences left, score ${g.score}. ${g.message || ""}`;
}

function doClickPanel(x, y, panel) {
  const before = g.phase;
  const res = clickPanel(g, x, y, panel);
  if (res === "found") {
    sfxFind(g.combo);
    if (g.phase !== before) sfxWin();
  } else if (res === "miss") sfxMiss();
  announce();
}

function doHint() {
  if (useHint(g)) sfxHint();
  announce();
}

function toCanvas(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * canvas.width,
    y: ((ev.clientY - r.top) / r.height) * canvas.height,
  };
}
const inRect = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

canvas.addEventListener("pointerdown", (ev) => {
  const p = toCanvas(ev);
  if (g.help) { g.help = false; return; }
  if (g.phase === "sceneDone") { nextScene(g); sfxClick(); announce(); return; }
  if (g.phase === "gameDone" || g.phase === "timeUp") {
    const keep = g.phase === "timeUp" ? g.levelIndex : 0;
    if (keep === 0) { g.score = 0; g.scenesCleared = 0; g.totalFound = 0; g.misses = 0; }
    startScene(g, keep); sfxClick(); announce(); return;
  }
  for (const t of TABS) if (inRect(p, t)) {
    startScene(g, Number(t.id.slice(5))); sfxClick(); announce(); return;
  }
  for (const b of BUTTONS) if (inRect(p, b)) {
    if (b.id === "hint") doHint();
    else if (b.id === "help") g.help = true;
    else if (b.id === "pause") g.paused = !g.paused;
    else if (b.id === "restart") { startScene(g, g.levelIndex); sfxClick(); }
    announce(); return;
  }
  for (const [panel, px] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
    if (p.x >= px && p.x <= px + PANEL.w && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h) {
      g.cursor = { x: p.x - px, y: p.y - PANEL.y, panel, visible: false };
      doClickPanel(p.x - px, p.y - PANEL.y, panel);
      return;
    }
  }
});

window.addEventListener("keydown", (ev) => {
  const k = ev.key;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Tab"].includes(k)) ev.preventDefault();
  if (g.help) { g.help = false; return; }
  if (k === "Enter" && g.phase === "sceneDone") { nextScene(g); announce(); return; }
  const step = ev.shiftKey ? 42 : 16;
  const cur = g.cursor;
  if (k.startsWith("Arrow")) {
    cur.visible = true;
    if (k === "ArrowLeft") cur.x = Math.max(8, cur.x - step);
    if (k === "ArrowRight") cur.x = Math.min(PANEL.w - 8, cur.x + step);
    if (k === "ArrowUp") cur.y = Math.max(8, cur.y - step);
    if (k === "ArrowDown") cur.y = Math.min(PANEL.h - 8, cur.y + step);
  } else if (k === "Tab") { cur.visible = true; cur.panel = 1 - cur.panel; }
  else if (k === "Enter" || k === " ") doClickPanel(cur.x, cur.y, cur.panel);
  else if (k === "h" || k === "H") doHint();
  else if (k === "p" || k === "P") g.paused = !g.paused;
  else if (k === "r" || k === "R") { startScene(g, g.levelIndex); announce(); }
  else if (k === "m" || k === "M") setMuted(!isMuted());
  else if (k === "?") g.help = true;
  else if (["1", "2", "3"].includes(k)) { startScene(g, Number(k) - 1); announce(); }
});

let last = performance.now();
let lastWholeSec = Math.ceil(g.timeLeft);
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!params.get("shot")) tick(g, dt);
  const whole = Math.ceil(g.timeLeft);
  if (whole !== lastWholeSec) {
    lastWholeSec = whole;
    if (g.phase === "playing" && whole <= 10 && whole > 0 && !params.get("shot")) sfxTick();
  }
  render(ctx, g, nowMs / 1000);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
