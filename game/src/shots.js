// shots.js — staged screenshot states (?shot=cover|bakery|garden|help).
// Each state is reached by playing the real game logic (clickPanel on real
// difference coordinates), never by faking pixels, so screenshots are true
// renders of the game mid-hunt: markers on found differences, several still
// unfound, and the remaining counter doing its job.

import { startScene, clickPanel, useHint } from "./world.js";
import { level } from "./world.js";

function findSome(g, ids) {
  for (const id of ids) {
    const d = level(g).diffs.find((q) => q.id === id);
    if (d) clickPanel(g, d.x, d.y, 1);
  }
}

export function applyShot(g, name) {
  if (name === "cover") {
    // Harbor mid-hunt: 3 found and ringed, 5 still hiding.
    startScene(g, 0);
    g.score = 0; g.elapsed = 42; g.timeLeft = 198;
    findSome(g, ["stripe", "flag", "buoy"]);
    g.message = "Found: Buoy swapped red for green  (+125)";
    g.messageUntil = g.elapsed + 99;
  } else if (name === "bakery") {
    startScene(g, 1);
    g.score = 1240; g.elapsed = 87; g.timeLeft = 153;
    findSome(g, ["clock", "bow", "croissant", "jar"]);
    useHint(g);
    g.hintUntil = g.elapsed + 99;
    g.message = "A difference shimmers… (−40)";
    g.messageUntil = g.elapsed + 99;
  } else if (name === "garden") {
    startScene(g, 2);
    g.score = 2680; g.elapsed = 131; g.timeLeft = 24; // low-time pressure
    g.scenesCleared = 2;
    findSome(g, ["moon", "owl", "mushroom", "lantern", "scope"]);
    g.message = "Found: Telescope tilted skyward  (+150)";
    g.messageUntil = g.elapsed + 99;
  } else if (name === "help") {
    startScene(g, 0);
    g.elapsed = 12; g.timeLeft = 228;
    findSome(g, ["gull", "sign"]);
    g.message = "";
    g.help = true;
  }
  return g;
}
