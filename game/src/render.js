// render.js — draws the whole frame: atelier header with the big remaining
// counter, the twin panels in gilt frames, found markers mirrored on both
// pictures, hint shimmer, miss crosses, the found-ledger strip, timer bar
// and overlays. Pure drawing from world state; input lives in main.js.

import { VIEW, PANEL, LEVELS, TIME_LIMIT } from "./config.js";
import { drawScene } from "./scenes.js";
import { level, remaining } from "./world.js";

export const BUTTONS = [
  { id: "hint", x: 1012, y: 664, w: 118, h: 40, label: "💡 Hint (H)" },
  { id: "help", x: 1142, y: 664, w: 110, h: 40, label: "? Help" },
  { id: "pause", x: 1012, y: 714, w: 118, h: 40, label: "❚❚ Pause" },
  { id: "restart", x: 1142, y: 714, w: 110, h: 40, label: "↺ Restart" },
];
export const TABS = LEVELS.map((l, i) => ({ id: "scene" + i, x: 724 + i * 92, y: 664, w: 84, h: 40, label: `${i + 1} · ${["Harbor", "Bakery", "Garden"][i]}` }));

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(c, s, x, y, font, fill, align = "center") {
  c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = "middle";
  c.fillText(s, x, y);
}
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function drawMarker(c, x, y, accent, pulse) {
  const r = 30 + pulse;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = "rgba(20,16,40,.55)"; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = accent; c.lineWidth = 4.5; c.stroke();
  c.beginPath(); c.arc(x, y, r - 5, 0, Math.PI * 2);
  c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2; c.stroke();
  // check badge at top-right of the ring
  const bx = x + r * 0.72, by = y - r * 0.72;
  c.beginPath(); c.arc(bx, by, 12, 0, Math.PI * 2);
  c.fillStyle = accent; c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.stroke();
  c.beginPath(); c.moveTo(bx - 5.5, by); c.lineTo(bx - 1.5, by + 4.5); c.lineTo(bx + 6, by - 4.5);
  c.strokeStyle = "#1c1430"; c.lineWidth = 3; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
}

function drawPanel(c, g, panelIndex, now) {
  const x = panelIndex === 0 ? PANEL.leftX : PANEL.rightX;
  const lv = level(g);
  // gilt frame + shadow
  c.save();
  c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 22; c.shadowOffsetY = 8;
  rr(c, x - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14, 16);
  c.fillStyle = "#c9a24a"; c.fill();
  c.restore();
  rr(c, x - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14, 16);
  c.strokeStyle = "#8a6d2a"; c.lineWidth = 2; c.stroke();
  c.save();
  rr(c, x, PANEL.y, PANEL.w, PANEL.h, 10); c.clip();
  c.translate(x, PANEL.y);
  const changed = panelIndex === 1 ? lv.diffs.map((d) => d.id) : [];
  drawScene(c, lv.id, changed);
  // hint shimmer (both panels, so the eye can compare)
  if (g.hintId) {
    const d = lv.diffs.find((q) => q.id === g.hintId);
    if (d) {
      const r = 44 + Math.sin(now * 6) * 6;
      c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
      c.setLineDash([10, 8]); c.lineDashOffset = -now * 40;
      c.strokeStyle = "#ffe89a"; c.lineWidth = 4; c.stroke();
      c.setLineDash([]);
      text(c, "✦", d.x, d.y - r - 14, "22px Georgia,serif", "#ffe89a");
    }
  }
  // found markers, mirrored
  for (const d of lv.diffs) {
    if (!g.found.has(d.id)) continue;
    const fresh = g.lastFind && g.lastFind.x === d.x && g.lastFind.y === d.y;
    const age = fresh ? g.elapsed - g.lastFind.at : 9;
    const pulse = age < 0.45 ? Math.sin((age / 0.45) * Math.PI) * 9 : 0;
    drawMarker(c, d.x, d.y, lv.accent, pulse);
    if (fresh && age < 0.8) {
      c.beginPath(); c.arc(d.x, d.y, 34 + age * 70, 0, Math.PI * 2);
      c.strokeStyle = `rgba(255,255,255,${0.75 * (1 - age / 0.8)})`;
      c.lineWidth = 3; c.stroke();
    }
  }
  // miss cross
  if (g.lastMiss && g.lastMiss.panel === panelIndex) {
    const age = g.elapsed - g.lastMiss.at;
    if (age < 0.9) {
      const { x: mx, y: my } = g.lastMiss, s = 15;
      c.globalAlpha = 1 - age / 0.9;
      c.strokeStyle = "#ff5a5a"; c.lineWidth = 6; c.lineCap = "round";
      c.beginPath();
      c.moveTo(mx - s, my - s); c.lineTo(mx + s, my + s);
      c.moveTo(mx + s, my - s); c.lineTo(mx - s, my + s);
      c.stroke(); c.globalAlpha = 1;
    }
  }
  // keyboard cursor
  if (g.cursor.visible && g.cursor.panel === panelIndex && g.phase === "playing") {
    const { x: cx, y: cy } = g.cursor;
    c.strokeStyle = "#ffffff"; c.lineWidth = 2.5;
    c.beginPath(); c.arc(cx, cy, 20, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    c.moveTo(cx - 28, cy); c.lineTo(cx - 10, cy); c.moveTo(cx + 10, cy); c.lineTo(cx + 28, cy);
    c.moveTo(cx, cy - 28); c.lineTo(cx, cy - 10); c.moveTo(cx, cy + 10); c.lineTo(cx, cy + 28);
    c.stroke();
  }
  c.restore();
  // panel caption
  text(c, panelIndex === 0 ? "◀  ORIGINAL" : "TWIN  ▶", x + PANEL.w / 2, PANEL.y - 22,
    "bold 15px Georgia,serif", "rgba(255,240,214,.85)");
}

function drawButton(c, b, active, accent) {
  rr(c, b.x, b.y, b.w, b.h, 10);
  c.fillStyle = active ? accent : "rgba(255,240,214,.10)"; c.fill();
  c.strokeStyle = active ? accent : "rgba(255,240,214,.35)"; c.lineWidth = 1.6; c.stroke();
  text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, "bold 16px Georgia,serif",
    active ? "#1c1430" : "#ffeed6");
}

export function render(c, g, now) {
  const lv = level(g);
  // atelier backdrop
  const bg = c.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, "#241a3d"); bg.addColorStop(0.55, "#2e2148"); bg.addColorStop(1, "#1c1430");
  c.fillStyle = bg; c.fillRect(0, 0, VIEW.w, VIEW.h);
  c.fillStyle = "rgba(255,220,160,.05)";
  for (let i = 0; i < 60; i++) {
    const x = (i * 211) % VIEW.w, y = (i * 137) % VIEW.h;
    c.beginPath(); c.arc(x, y, 1.8, 0, Math.PI * 2); c.fill();
  }
  // header: title left
  text(c, "✦ TWINLIGHT ATELIER", 34, 34, "bold 30px Georgia,serif", "#ffeed6", "left");
  text(c, `${lv.name}  ·  ${lv.sub}`, 36, 66, "italic 17px Georgia,serif", lv.accent, "left");
  // header: the big remaining counter, centre
  const rem = remaining(g);
  rr(c, 500, 8, 280, 86, 18);
  c.fillStyle = "rgba(0,0,0,.38)"; c.fill();
  c.strokeStyle = lv.accent; c.lineWidth = 2.5; c.stroke();
  text(c, String(rem), 556, 44, "bold 54px Georgia,serif", "#ffffff");
  text(c, rem === 1 ? "DIFFERENCE" : "DIFFERENCES", 596, 32, "bold 19px Georgia,serif", lv.accent, "left");
  text(c, "LEFT TO FIND", 596, 56, "bold 19px Georgia,serif", lv.accent, "left");
  // progress dots inside the counter pill
  lv.diffs.forEach((d, i) => {
    c.beginPath(); c.arc(556 + i * 24, 80, 7.5, 0, Math.PI * 2);
    c.fillStyle = g.found.has(d.id) ? lv.accent : "rgba(255,255,255,.22)"; c.fill();
    if (g.found.has(d.id)) text(c, "✓", 556 + i * 24, 80, "bold 10px sans-serif", "#1c1430");
  });
  // header: score / time / hints right
  text(c, `SCORE  ${g.score}`, 1246, 30, "bold 24px Georgia,serif", "#ffeed6", "right");
  const low = g.timeLeft <= 30 && g.phase === "playing";
  const tcol = low && Math.floor(now * 2) % 2 ? "#ff5a5a" : "#ffeed6";
  text(c, `⏱ ${fmtTime(g.timeLeft)}`, 1246, 62, "bold 24px Georgia,serif", tcol, "right");
  text(c, `hints ${"💡".repeat(g.hintsLeft)}${"·".repeat(Math.max(0, 3 - g.hintsLeft))}   combo ×${g.combo}`,
    1246, 90, "16px Georgia,serif", "rgba(255,238,214,.8)", "right");
  // timer bar
  rr(c, 28, 104, 1224, 6, 3); c.fillStyle = "rgba(255,255,255,.14)"; c.fill();
  const frac = Math.max(0, Math.min(1, g.timeLeft / TIME_LIMIT));
  rr(c, 28, 104, 1224 * frac, 6, 3);
  c.fillStyle = low ? "#ff5a5a" : lv.accent; c.fill();

  drawPanel(c, g, 0, now);
  drawPanel(c, g, 1, now);

  // bottom strip: found ledger
  rr(c, 28, 654, 672, 118, 14);
  c.fillStyle = "rgba(0,0,0,.32)"; c.fill();
  c.strokeStyle = "rgba(255,240,214,.25)"; c.lineWidth = 1.6; c.stroke();
  text(c, g.foundOrder.length ? "FOUND — the ledger of little lies:" : "Click a difference in either picture. Wrong clicks cost 8 seconds.",
    48, 678, "bold 16px Georgia,serif", "#ffeed6", "left");
  if (g.foundOrder.length) {
    let cx = 48, cy = 706;
    c.font = "15px Georgia,serif";
    for (const label of g.foundOrder) {
      const w = c.measureText("✓ " + label).width + 22;
      if (cx + w > 688) { cx = 48; cy += 32; }
      if (cy > 756) break;
      rr(c, cx, cy - 13, w, 26, 13);
      c.fillStyle = "rgba(255,240,214,.13)"; c.fill();
      c.strokeStyle = lv.accent; c.lineWidth = 1.4; c.stroke();
      text(c, "✓ " + label, cx + w / 2, cy + 1, "15px Georgia,serif", "#ffeed6");
      cx += w + 9;
    }
  } else {
    text(c, "8 differences hide in each twin scene · H hint · arrows + Enter also play · 1/2/3 scenes",
      48, 712, "16px Georgia,serif", "rgba(255,238,214,.75)", "left");
    text(c, "Find them fast, chain combos, clear all three scenes.",
      48, 740, "16px Georgia,serif", "rgba(255,238,214,.75)", "left");
  }
  // scene tabs + buttons
  TABS.forEach((t, i) => drawButton(c, t, i === g.levelIndex, lv.accent));
  text(c, "jump between scenes freely", 724, 730,
    "italic 14.5px Georgia,serif", "rgba(255,238,214,.65)", "left");
  text(c, `cleared ${g.scenesCleared}/3 · best combo ×${g.bestCombo} · misses ${g.misses}`,
    724, 754, "15px Georgia,serif", "rgba(255,238,214,.8)", "left");
  for (const b of BUTTONS) {
    const label = b.id === "hint" ? `💡 Hint ×${g.hintsLeft}` : b.id === "pause" && g.paused ? "▶ Resume" : b.label;
    drawButton(c, { ...b, label }, b.id === "hint" && g.hintsLeft > 0, lv.accent);
  }
  // toast message
  if (g.message && g.elapsed < g.messageUntil && g.phase === "playing") {
    c.font = "bold 20px Georgia,serif";
    const w = c.measureText(g.message).width + 44;
    rr(c, 640 - w / 2, 596, w, 40, 20);
    c.fillStyle = "rgba(20,14,38,.88)"; c.fill();
    c.strokeStyle = lv.accent; c.lineWidth = 2; c.stroke();
    text(c, g.message, 640, 617, "bold 20px Georgia,serif", "#ffffff");
  }
  // low-time vignette: pressure you can feel
  if (low) {
    const a = 0.16 + 0.1 * Math.sin(now * 5);
    const vg = c.createRadialGradient(640, 400, 380, 640, 400, 780);
    vg.addColorStop(0, "rgba(255,60,60,0)");
    vg.addColorStop(1, `rgba(255,60,60,${a})`);
    c.fillStyle = vg; c.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  if (g.paused && !g.help) overlay(c, "Paused", ["The twins wait, patiently.", "Press P or click Resume."]);
  if (g.help) overlay(c, "How to play", [
    "Two near-identical pictures. 8 differences hide in each scene.",
    "Click a difference in EITHER panel — both get marked ✓.",
    "The big counter shows how many remain. Wrong clicks cost 8s.",
    "H spends a hint (a shimmering ring) for −40 points.",
    "Keyboard: arrows move the lens, Tab swaps panel, Enter marks.",
    "1/2/3 scenes · R restart · P pause · M mute.",
    "Chain finds for combo points; leftover time pays double.",
  ]);
  if (g.phase === "sceneDone") overlay(c, "Scene complete! ✦", [
    `All 8 found in ${lv.name}.`,
    `Score ${g.score} · best combo ×${g.bestCombo} · misses ${g.misses}`,
    "Press Enter or click for the next scene.",
  ]);
  if (g.phase === "gameDone") overlay(c, "Master of Twins! 🏆", [
    "All three scenes cleared — every little lie found.",
    `Final score ${g.score} · best combo ×${g.bestCombo} · misses ${g.misses}`,
    "Press R to play again.",
  ]);
  if (g.phase === "timeUp") overlay(c, "Time's up", [
    `${rem} difference${rem === 1 ? "" : "s"} stayed hidden in ${lv.name}.`,
    `Score ${g.score}. Press R to retry this scene.`,
  ]);
}

function overlay(c, title, lines) {
  c.fillStyle = "rgba(16,10,32,.72)"; c.fillRect(0, 0, VIEW.w, VIEW.h);
  const h = 120 + lines.length * 34;
  rr(c, 340, 400 - h / 2, 600, h, 22);
  c.fillStyle = "#2e2148"; c.fill();
  c.strokeStyle = "#c9a24a"; c.lineWidth = 3; c.stroke();
  text(c, title, 640, 400 - h / 2 + 52, "bold 40px Georgia,serif", "#ffeed6");
  lines.forEach((l, i) =>
    text(c, l, 640, 400 - h / 2 + 104 + i * 34, "19px Georgia,serif", "rgba(255,238,214,.92)"));
}
