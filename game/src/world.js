// world.js — game state and rules for Twinlight Atelier. Pure logic, no DOM:
// main.js feeds it clicks/keys/ticks, render.js draws whatever it holds.
// A click lands in panel-local coordinates on either twin; the nearest
// unfound difference inside its radius is found, anything else is a miss
// that costs time and breaks the combo.

import { LEVELS, TIME_LIMIT, MISS_PENALTY, HINTS_PER_SCENE } from "./config.js";

export function newGame() {
  return {
    levelIndex: 0,
    found: new Set(),       // diff ids found in the current scene
    foundOrder: [],         // labels, in find order (the ledger strip)
    score: 0,
    combo: 0,
    bestCombo: 0,
    misses: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintId: null,           // diff id currently shimmering
    hintUntil: 0,
    timeLeft: TIME_LIMIT,
    elapsed: 0,
    phase: "playing",       // playing | sceneDone | gameDone | timeUp
    paused: false,
    help: false,
    message: "",
    messageUntil: 0,
    lastFind: null,         // {x, y, at} for the satisfying ring burst
    lastMiss: null,         // {x, y, panel, at}
    cursor: { x: 298, y: 260, panel: 0, visible: false },
    scenesCleared: 0,
    totalFound: 0,
    startedAt: 0,
  };
}

export function level(g) { return LEVELS[g.levelIndex]; }
export function remaining(g) { return level(g).diffs.length - g.found.size; }

export function startScene(g, index) {
  g.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  g.found = new Set();
  g.foundOrder = [];
  g.combo = 0;
  g.hintsLeft = HINTS_PER_SCENE;
  g.hintId = null;
  g.timeLeft = TIME_LIMIT;
  g.elapsed = 0;
  g.phase = "playing";
  g.lastFind = null;
  g.lastMiss = null;
  say(g, `${level(g).name} — find ${level(g).diffs.length} differences!`, 3.2);
  return g;
}

export function say(g, msg, secs = 2.4) {
  g.message = msg;
  g.messageUntil = g.elapsed + secs;
}

// Returns "found" | "miss" | "ignored".
export function clickPanel(g, x, y, panel) {
  if (g.phase !== "playing" || g.paused || g.help) return "ignored";
  let best = null, bestD = Infinity;
  for (const d of level(g).diffs) {
    if (g.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestD) { best = d; bestD = dist; }
  }
  if (best) {
    g.found.add(best.id);
    g.foundOrder.push(best.label);
    g.combo += 1;
    g.bestCombo = Math.max(g.bestCombo, g.combo);
    const gained = 100 + (g.combo - 1) * 25 + Math.max(0, Math.round(best.r - bestD));
    g.score += gained;
    g.totalFound += 1;
    g.lastFind = { x: best.x, y: best.y, at: g.elapsed, gained };
    if (g.hintId === best.id) g.hintId = null;
    say(g, `Found: ${best.label}  (+${gained})`, 2.6);
    if (remaining(g) === 0) {
      const bonus = Math.round(g.timeLeft) * 2;
      g.score += bonus;
      g.scenesCleared += 1;
      g.phase = g.levelIndex === LEVELS.length - 1 ? "gameDone" : "sceneDone";
      say(g, `Scene complete! Time bonus +${bonus}`, 5);
    }
    return "found";
  }
  g.misses += 1;
  g.combo = 0;
  g.timeLeft = Math.max(0, g.timeLeft - MISS_PENALTY);
  g.lastMiss = { x, y, panel, at: g.elapsed };
  say(g, `Not there — −${MISS_PENALTY}s`, 1.6);
  if (g.timeLeft <= 0) g.phase = "timeUp";
  return "miss";
}

// Spend a hint: shimmer one unfound difference for a few seconds.
export function useHint(g) {
  if (g.phase !== "playing" || g.paused) return null;
  if (g.hintsLeft <= 0) { say(g, "No hints left in this scene", 1.8); return null; }
  const open = level(g).diffs.filter((d) => !g.found.has(d.id));
  if (!open.length) return null;
  const pick = open[Math.floor(Math.random() * open.length)];
  g.hintsLeft -= 1;
  g.hintId = pick.id;
  g.hintUntil = g.elapsed + 2.6;
  g.score = Math.max(0, g.score - 40);
  say(g, "A difference shimmers… (−40)", 2.2);
  return pick;
}

export function tick(g, dt) {
  if (g.paused || g.help) return;
  g.elapsed += dt;
  if (g.phase === "playing") {
    g.timeLeft -= dt;
    if (g.timeLeft <= 0) { g.timeLeft = 0; g.phase = "timeUp"; }
  }
  if (g.hintId && g.elapsed > g.hintUntil) g.hintId = null;
}

export function nextScene(g) {
  if (g.levelIndex < LEVELS.length - 1) startScene(g, g.levelIndex + 1);
  return g;
}

export function selfTest() {
  const out = [];
  const ok = (name, cond) => out.push({ name, pass: !!cond });
  const g = newGame(); startScene(g, 0);
  ok("scene starts with 8 remaining", remaining(g) === 8);
  const d0 = level(g).diffs[0];
  ok("click on a difference finds it", clickPanel(g, d0.x, d0.y, 0) === "found" && remaining(g) === 7);
  ok("re-clicking a found spot misses", clickPanel(g, d0.x, d0.y, 1) === "miss");
  const before = g.timeLeft;
  clickPanel(g, 10, 510, 0);
  ok("miss costs time", g.timeLeft <= before - MISS_PENALTY + 0.001);
  ok("hint spends and names an unfound diff", !!useHint(g) && g.hintsLeft === HINTS_PER_SCENE - 1);
  for (const d of level(g).diffs) if (!g.found.has(d.id)) clickPanel(g, d.x, d.y, 1);
  ok("finding all completes the scene", g.phase === "sceneDone" && remaining(g) === 0);
  nextScene(g);
  ok("next scene resets the hunt", g.levelIndex === 1 && remaining(g) === 8 && g.phase === "playing");
  g.timeLeft = 0.01; tick(g, 0.05);
  ok("clock running out ends the scene", g.phase === "timeUp");
  ok("every scene declares 8 differences", LEVELS.every((l) => l.diffs.length === 8));
  ok("diff ids are unique per scene",
    LEVELS.every((l) => new Set(l.diffs.map((d) => d.id)).size === l.diffs.length));
  ok("all diffs sit inside the panel",
    LEVELS.every((l) => l.diffs.every((d) => d.x > 20 && d.x < 576 && d.y > 20 && d.y < 500)));
  return out;
}
