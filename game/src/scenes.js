// scenes.js — the twin pictures. drawScene(ctx, levelId, changed) paints one
// panel in panel-local coordinates (596x520). `changed` is a Set of the
// difference ids from config.js that this panel applies: the left panel
// passes an empty set, the right panel passes all of them. Everything is
// vector shapes drawn in code — no images, no network, fully original art.

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function text(c, s, x, y, font, fill, align = "center") {
  c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = "middle";
  c.fillText(s, x, y);
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [t, col] of stops) g.addColorStop(t, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [26, -8, 32], [56, 0, 24], [28, 8, 28]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
}
function gull(c, x, y, s, col = "#ffffff") {
  c.strokeStyle = col; c.lineWidth = 3.4 * s; c.lineCap = "round";
  c.beginPath(); c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  circle(c, x, y + 2 * s, 3.4 * s, col);
}
function starShape(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r, a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}

/* ---------------- Scene 1: Harbor at First Light ---------------- */
function drawHarbor(c, ch) {
  grad(c, 0, 0, 596, 340, [[0, "#7ec8e8"], [0.55, "#bfe6f2"], [1, "#ffe3b3"]]);
  // sun + rays
  circle(c, 500, 74, 54, "rgba(255,214,120,.35)");
  circle(c, 500, 74, 38, "#ffd76e");
  circle(c, 500, 74, 30, "#ffe89a");
  cloud(c, 150, 62, 0.9, "rgba(255,255,255,.92)");
  cloud(c, 330, 44, 0.65, "rgba(255,255,255,.85)");
  cloud(c, 40, 118, 0.55, "rgba(255,255,255,.8)");
  // distant headland
  poly(c, [[330, 322], [470, 252], [596, 300], [596, 340], [330, 340]], "#8fb8a8");
  poly(c, [[430, 322], [540, 272], [596, 306], [596, 340], [430, 340]], "#7aa894");
  // gulls (one missing on the right)
  gull(c, 238, 96, 1); gull(c, 286, 128, 0.8); gull(c, 196, 140, 0.7);
  if (!ch.has("gull")) gull(c, 452, 96, 1.05);
  gull(c, 410, 140, 0.75);
  // sea
  grad(c, 0, 330, 596, 190, [[0, "#3d9db8"], [0.4, "#2b84a3"], [1, "#1d6a8c"]]);
  c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 3; c.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = 18 + ((i * 83) % 540), y = 352 + ((i * 37) % 140), w = 16 + (i % 4) * 7;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke();
  }
  // sun path on water
  c.fillStyle = "rgba(255,215,110,.35)";
  for (let i = 0; i < 7; i++) { rr(c, 462 + (i % 3) * 14 - i * 3, 346 + i * 22, 66 - i * 4, 7, 4); c.fill(); }
  // lighthouse rock + tower
  poly(c, [[18, 360], [70, 318], [150, 318], [176, 360], [176, 392], [18, 392]], "#6b7c8c");
  poly(c, [[40, 360], [84, 330], [140, 330], [158, 360]], "#8496a6");
  const stripe = ch.has("stripe") ? "#2a9d8f" : "#e4572e";
  poly(c, [[66, 322], [76, 196], [108, 196], [118, 322]], "#fdf6ec");
  c.save(); c.beginPath();
  c.moveTo(66, 322); c.lineTo(76, 196); c.lineTo(108, 196); c.lineTo(118, 322); c.closePath(); c.clip();
  c.fillStyle = stripe;
  c.fillRect(60, 222, 64, 26); c.fillRect(60, 272, 64, 26);
  c.restore();
  line(c, 76, 196, 66, 322, "#d8cbb8", 2); line(c, 108, 196, 118, 322, "#d8cbb8", 2);
  // lamp room
  rr(c, 70, 150, 44, 48, 5); c.fillStyle = "#33475b"; c.fill();
  rr(c, 77, 157, 30, 32, 4);
  c.fillStyle = ch.has("window") ? "#5a6b7a" : "#ffe89a"; c.fill();
  if (!ch.has("window")) { circle(c, 92, 173, 26, "rgba(255,232,154,.35)"); }
  poly(c, [[62, 152], [92, 122], [122, 152]], "#e4572e");
  circle(c, 92, 118, 6, "#33475b");
  rr(c, 84, 292, 16, 30, 7); c.fillStyle = "#33475b"; c.fill();
  // sailboat
  const bx = 318, by = 356;
  line(c, bx, by - 8, bx, by - 168, "#7a5230", 6);
  poly(c, [[bx + 6, by - 162], [bx + 6, by - 30], [bx + 86, by - 30]], "#ffffff");
  poly(c, [[bx - 6, by - 150], [bx - 6, by - 30], [bx - 62, by - 30]], "#ffe3b3");
  c.strokeStyle = "#e8dcc8"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(bx + 6, by - 162); c.lineTo(bx + 86, by - 30); c.stroke();
  if (!ch.has("flag")) poly(c, [[bx, by - 196], [bx + 42, by - 184], [bx, by - 170]], "#e4572e");
  poly(c, [[bx - 88, by - 22], [bx + 96, by - 22], [bx + 66, by + 16], [bx - 58, by + 16]], "#b84a39");
  rr(c, bx - 88, by - 30, 184, 10, 5); c.fillStyle = "#8c3628"; c.fill();
  circle(c, bx - 34, by - 4, 8, "#ffe89a"); circle(c, bx + 2, by - 4, 8, "#ffe89a"); circle(c, bx + 38, by - 4, 8, "#ffe89a");
  c.fillStyle = "rgba(255,255,255,.55)";
  c.beginPath(); c.ellipse(bx, by + 26, 96, 9, 0, 0, Math.PI * 2); c.fill();
  // small rowboat
  poly(c, [[196, 404], [262, 404], [246, 426], [210, 426]], "#2a9d8f");
  rr(c, 196, 396, 66, 9, 4); c.fillStyle = "#1f7a6e"; c.fill();
  line(c, 228, 396, 204, 374, "#7a5230", 5);
  // buoy
  const buoyCol = ch.has("buoy") ? "#2a9d8f" : "#e4572e";
  poly(c, [[462, 428], [486, 386], [510, 428]], buoyCol);
  rr(c, 456, 424, 60, 14, 6); c.fillStyle = "#33475b"; c.fill();
  circle(c, 486, 382, 9, "#ffe89a");
  c.fillStyle = "rgba(255,255,255,.5)";
  c.beginPath(); c.ellipse(486, 446, 42, 7, 0, 0, Math.PI * 2); c.fill();
  // dock
  c.fillStyle = "#9a6b43"; c.fillRect(0, 470, 596, 50);
  c.fillStyle = "#b07f52"; c.fillRect(0, 470, 596, 12);
  c.strokeStyle = "rgba(90,58,32,.55)"; c.lineWidth = 2;
  for (let x = 40; x < 596; x += 58) line(c, x, 470, x, 520, "rgba(90,58,32,.5)", 2);
  for (const x of [60, 300, 540]) { c.fillStyle = "#7a5230"; c.fillRect(x, 452, 14, 40); circle(c, x + 7, 452, 8, "#8c6238"); }
  // crates (one missing)
  const crate = (x, y, col) => {
    rr(c, x, y, 54, 40, 4); c.fillStyle = col; c.fill();
    c.strokeStyle = "rgba(70,45,25,.6)"; c.lineWidth = 2.5; c.stroke();
    line(c, x + 4, y + 4, x + 50, y + 36, "rgba(70,45,25,.45)", 2.5);
    line(c, x + 50, y + 4, x + 4, y + 36, "rgba(70,45,25,.45)", 2.5);
  };
  crate(128, 432, "#c98f4e"); crate(186, 432, "#b87f42");
  if (!ch.has("crates")) crate(157, 394, "#d9a35c");
  // harbour sign
  line(c, 402, 470, 402, 414, "#7a5230", 7);
  rr(c, 356, 424, 92, 44, 8); c.fillStyle = "#fdf6ec"; c.fill();
  c.strokeStyle = "#33475b"; c.lineWidth = 3; c.stroke();
  if (!ch.has("sign")) {
    c.beginPath(); c.ellipse(390, 446, 17, 9, 0, 0, Math.PI * 2);
    c.fillStyle = "#3d9db8"; c.fill();
    poly(c, [[405, 446], [420, 436], [420, 456]], "#3d9db8");
    circle(c, 382, 443, 2.6, "#123");
  } else text(c, "— — —", 402, 446, "bold 20px Georgia,serif", "#9db3c4");
  // starfish + shells on dock edge
  starShape(c, 540, 478, 17, ch.has("star") ? "#2a9d8f" : "#ff9e5e");
  circle(c, 540, 478, 4, "rgba(255,255,255,.7)");
  c.beginPath(); c.arc(66, 492, 12, Math.PI, 0); c.fillStyle = "#ffd6e0"; c.fill();
  c.beginPath(); c.arc(500, 496, 10, Math.PI, 0); c.fillStyle = "#fff3d6"; c.fill();
}

/* ---------------- Scene 2: The Midnight Bakery ---------------- */
function drawBakery(c, ch) {
  grad(c, 0, 0, 596, 520, [[0, "#4a2c3d"], [0.6, "#5d3648"], [1, "#3c2432"]]);
  // wall panels + floor
  c.fillStyle = "rgba(255,220,190,.07)";
  for (let x = 24; x < 596; x += 92) c.fillRect(x, 18, 64, 360);
  c.fillStyle = "#2e1a26"; c.fillRect(0, 448, 596, 72);
  c.strokeStyle = "rgba(255,220,190,.16)"; c.lineWidth = 2;
  for (let x = -40; x < 640; x += 64) line(c, x, 520, x + 34, 448, "rgba(255,220,190,.14)", 2);
  // window with night sky + curtain
  rr(c, 330, 44, 150, 168, 10); c.fillStyle = "#1d2a4a"; c.fill();
  c.strokeStyle = "#8c6238"; c.lineWidth = 7; c.stroke();
  line(c, 405, 44, 405, 212, "#8c6238", 5); line(c, 330, 128, 480, 128, "#8c6238", 5);
  circle(c, 446, 84, 17, "#ffeeb8"); circle(c, 438, 78, 14, "#1d2a4a");
  for (const [x, y] of [[356, 70], [384, 100], [356, 160], [446, 168], [420, 150]])
    starShape(c, x, y, 5, "#fff6d8");
  const check = ch.has("curtain") ? "#7ec8e8" : "#ff8fab";
  for (const cx of [330, 448]) {
    c.fillStyle = "#fdf0e0"; c.fillRect(cx, 44, 32, 168);
    c.fillStyle = check;
    for (let y = 44; y < 212; y += 24) for (let x = cx; x < cx + 32; x += 16)
      if (((x - cx) / 16 + (y - 44) / 24) % 2 === 0) c.fillRect(x, y, 16, 24);
  }
  // menu board
  rr(c, 36, 64, 124, 172, 8); c.fillStyle = "#24382e"; c.fill();
  c.strokeStyle = "#8c6238"; c.lineWidth = 6; c.stroke();
  text(c, "MENU", 98, 92, "bold 22px Georgia,serif", "#ffe9c9");
  line(c, 56, 112, 140, 112, "#ffe9c9", 2);
  const rows = ["sourdough  4", "brioche     3", "plum tart  5", "cocoa       2"];
  rows.forEach((r, i) => {
    if (i === 2 && ch.has("menu")) return;
    text(c, r, 98, 134 + i * 26, "15px Georgia,serif", "rgba(255,240,214,.92)");
  });
  // clock
  circle(c, 298, 96, 46, "#fdf6ec");
  c.strokeStyle = "#8c6238"; c.lineWidth = 7;
  c.beginPath(); c.arc(298, 96, 46, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circle(c, 298 + Math.sin(a) * 36, 96 - Math.cos(a) * 36, i % 3 ? 2.4 : 4, "#5d3648");
  }
  const hourA = ch.has("clock") ? (1 / 12) * Math.PI * 2 : (12 / 12) * Math.PI * 2;
  line(c, 298, 96, 298 + Math.sin(hourA) * 24, 96 - Math.cos(hourA) * 24, "#33475b", 6);
  line(c, 298, 96, 298 + Math.sin(0.5) * 34, 96 - Math.cos(0.5) * 34, "#e4572e", 4);
  circle(c, 298, 96, 5, "#33475b");
  // hanging lamp
  line(c, 512, 0, 512, 52, "#22141e", 4);
  poly(c, [[472, 116], [492, 56], [532, 56], [552, 116]], "#ffb454");
  if (!ch.has("lamp")) {
    c.save(); c.beginPath();
    c.moveTo(472, 116); c.lineTo(492, 56); c.lineTo(532, 56); c.lineTo(552, 116); c.closePath(); c.clip();
    c.fillStyle = "#e4572e";
    for (let x = 478; x < 552; x += 20) c.fillRect(x, 52, 9, 68);
    c.restore();
  }
  circle(c, 512, 122, 13, "#ffe89a");
  circle(c, 512, 130, 62, "rgba(255,200,110,.14)");
  // shelf with jars
  rr(c, 196, 238, 330, 12, 5); c.fillStyle = "#8c6238"; c.fill();
  const jar = (x, col, label) => {
    rr(c, x, 182, 44, 56, 9); c.fillStyle = col; c.fill();
    rr(c, x + 4, 172, 36, 14, 5); c.fillStyle = "#d9a35c"; c.fill();
    rr(c, x + 8, 202, 28, 20, 4); c.fillStyle = "rgba(255,250,238,.9)"; c.fill();
    text(c, label, x + 22, 212, "bold 12px Georgia,serif", "#5d3648");
  };
  jar(214, "#e4572e", "jam"); jar(278, "#ffb454", "honey");
  jar(342, "#ff8fab", "rose");
  jar(446, ch.has("jar") ? "#7b4b94" : "#c93b4a", "plum");
  // bread loaves on shelf end
  c.beginPath(); c.ellipse(414, 224, 26, 15, 0, 0, Math.PI * 2); c.fillStyle = "#d9a35c"; c.fill();
  for (const dx of [-12, 0, 12]) line(c, 414 + dx - 5, 214, 414 + dx + 5, 222, "#a8743a", 3);
  // counter
  rr(c, 176, 376, 380, 20, 6); c.fillStyle = "#a8743a"; c.fill();
  c.fillStyle = "#6e4a2f"; c.fillRect(190, 396, 352, 64);
  c.fillStyle = "rgba(255,230,200,.12)";
  for (let x = 214; x < 530; x += 56) c.fillRect(x, 406, 38, 44);
  // glass case with croissants
  rr(c, 196, 288, 190, 88, 10); c.fillStyle = "rgba(190,230,245,.20)"; c.fill();
  c.strokeStyle = "rgba(220,245,255,.75)"; c.lineWidth = 3; c.stroke();
  rr(c, 204, 356, 174, 12, 5); c.fillStyle = "#fdf6ec"; c.fill();
  const croissant = (x, y) => {
    c.beginPath(); c.ellipse(x, y, 26, 15, 0, 0, Math.PI * 2); c.fillStyle = "#e0a458"; c.fill();
    c.strokeStyle = "#b87f42"; c.lineWidth = 3;
    for (const dx of [-14, 0, 14]) { c.beginPath(); c.arc(x + dx, y, 9, -0.9, 0.9); c.stroke(); }
    circle(c, x - 26, y + 3, 8, "#d1944a"); circle(c, x + 26, y + 3, 8, "#d1944a");
  };
  croissant(238, 338);
  if (!ch.has("croissant")) croissant(308, 330);
  croissant(272, 312);
  // cake stand
  line(c, 470, 376, 470, 340, "#d9c8b8", 6);
  c.beginPath(); c.ellipse(470, 338, 52, 10, 0, 0, Math.PI * 2); c.fillStyle = "#fdf6ec"; c.fill();
  rr(c, 432, 296, 76, 42, 7); c.fillStyle = "#ff8fab"; c.fill();
  rr(c, 432, 296, 76, 15, 7); c.fillStyle = "#fff0f4"; c.fill();
  for (const x of [446, 470, 494]) { circle(c, x, 290, 8, "#c93b4a"); line(c, x, 284, x + 5, 274, "#2a7a4a", 2.5); }
  // cat on stool
  rr(c, 70, 420, 96, 14, 6); c.fillStyle = "#8c6238"; c.fill();
  line(c, 84, 434, 78, 472, "#6e4a2f", 7); line(c, 152, 434, 158, 472, "#6e4a2f", 7);
  c.beginPath(); c.ellipse(118, 398, 42, 26, 0, 0, Math.PI * 2); c.fillStyle = "#f2a65a"; c.fill();
  circle(c, 86, 368, 25, "#f2a65a");
  poly(c, [[66, 352], [70, 330], [86, 346]], "#f2a65a");
  poly(c, [[92, 346], [106, 330], [108, 354]], "#f2a65a");
  poly(c, [[70, 348], [73, 337], [82, 346]], "#ffd6e0");
  poly(c, [[96, 345], [104, 337], [105, 350]], "#ffd6e0");
  if (!ch.has("bow")) {
    poly(c, [[118, 356], [136, 344], [136, 368]], "#4a90d9");
    poly(c, [[118, 356], [102, 344], [102, 368]], "#4a90d9");
    circle(c, 118, 356, 6, "#2f6fb3");
  }
  circle(c, 78, 366, 3.4, "#263238"); circle(c, 94, 366, 3.4, "#263238");
  poly(c, [[83, 374], [89, 374], [86, 379]], "#c93b4a");
  c.strokeStyle = "#d98a3d"; c.lineWidth = 5;
  for (const dx of [-16, 0, 16]) { c.beginPath(); c.arc(118 + dx, 392, 12, -0.4, 1.1); c.stroke(); }
  c.strokeStyle = "#f2a65a"; c.lineWidth = 11; c.lineCap = "round";
  c.beginPath(); c.moveTo(156, 406); c.quadraticCurveTo(188, 396, 182, 362); c.stroke();
  // plant
  poly(c, [[496, 448], [504, 404], [544, 404], [552, 448]], "#b84a39");
  rr(c, 492, 394, 64, 16, 5); c.fillStyle = "#8c3628"; c.fill();
  const leaf = (x, y, a, s) => {
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.ellipse(0, -20 * s, 10 * s, 22 * s, 0, 0, Math.PI * 2);
    c.fillStyle = "#3f9d63"; c.fill(); c.restore();
  };
  leaf(524, 398, -0.5, 1); leaf(524, 398, 0.1, 1.15); leaf(524, 398, 0.6, 0.95);
  if (ch.has("plant")) leaf(524, 398, -1.05, 0.9);
  // string lights
  c.strokeStyle = "rgba(255,230,190,.5)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(298, 74, 596, 20); c.stroke();
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, x = t * 596, y = 26 + Math.sin(t * Math.PI) * 26 - t * 6;
    circle(c, x, y + 8, 5, ["#ffd76e", "#ff8fab", "#8be9c8"][i % 3]);
  }
}

/* ---------------- Scene 3: Observatory Garden ---------------- */
function drawGarden(c, ch) {
  grad(c, 0, 0, 596, 380, [[0, "#101c3d"], [0.6, "#1d2f57"], [1, "#2c4470"]]);
  // stars
  const stars = [[40, 50], [90, 120], [150, 40], [250, 60], [330, 40], [400, 110],
    [60, 200], [540, 180], [370, 170], [290, 140], [180, 150], [470, 230]];
  for (const [x, y] of stars) starShape(c, x, y, 4.5, "rgba(255,246,216,.9)");
  // constellation (one star fades)
  const con = [[168, 128], [196, 100], [214, 92], [240, 116], [268, 92]];
  c.strokeStyle = "rgba(160,210,255,.55)"; c.lineWidth = 2;
  c.beginPath(); con.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  con.forEach(([x, y], i) => {
    if (i === 2 && ch.has("starline")) circle(c, x, y, 2.5, "rgba(255,246,216,.35)");
    else starShape(c, x, y, 7, "#fff3c4");
  });
  // moon
  circle(c, 492, 88, 44, "rgba(255,238,184,.20)");
  circle(c, 492, 88, 34, "#ffeeb8");
  if (ch.has("moon")) circle(c, 512, 76, 30, "#16264c");
  else {
    circle(c, 480, 76, 6, "rgba(214,190,140,.7)");
    circle(c, 502, 100, 8, "rgba(214,190,140,.6)");
    circle(c, 486, 104, 4.5, "rgba(214,190,140,.7)");
  }
  cloud(c, 70, 66, 0.7, "rgba(90,120,180,.5)");
  cloud(c, 360, 54, 0.55, "rgba(90,120,180,.45)");
  // hills + ground
  poly(c, [[0, 380], [140, 316], [320, 362], [470, 322], [596, 366], [596, 520], [0, 520]], "#1e4636");
  grad(c, 0, 392, 596, 128, [[0, "#26573f"], [1, "#173d2b"]]);
  // observatory dome + house
  rr(c, 252, 318, 170, 104, 8); c.fillStyle = "#e8ddcb"; c.fill();
  c.fillStyle = "rgba(120,90,60,.25)"; c.fillRect(252, 392, 170, 30);
  c.beginPath(); c.arc(337, 320, 86, Math.PI, 0); c.fillStyle = "#8fb8c9"; c.fill();
  c.strokeStyle = "#6d97a9"; c.lineWidth = 3;
  for (const a of [0.35, 0.8, 1.25, 1.9, 2.35, 2.8]) {
    c.beginPath(); c.arc(337, 320, 86, Math.PI + a, Math.PI + a + 0.02); c.stroke();
    line(c, 337, 320, 337 + Math.cos(Math.PI + a) * 86, 320 + Math.sin(Math.PI + a) * 86, "rgba(109,151,169,.6)", 2.5);
  }
  // dome slit + telescope (tilts)
  const tilt = ch.has("scope") ? -0.62 : -0.34;
  c.save(); c.translate(330, 268); c.rotate(tilt);
  rr(c, -14, -86, 28, 96, 10); c.fillStyle = "#33475b"; c.fill();
  rr(c, -18, -96, 36, 22, 8); c.fillStyle = "#c9a24a"; c.fill();
  rr(c, -14, -40, 28, 12, 4); c.fillStyle = "#c9a24a"; c.fill();
  circle(c, 0, -85, 10, "#bfe6f2");
  c.restore();
  line(c, 330, 278, 306, 330, "#5d4a33", 7); line(c, 330, 278, 356, 330, "#5d4a33", 7);
  line(c, 330, 278, 330, 332, "#5d4a33", 7);
  // house door + windows
  rr(c, 318, 366, 38, 56, 16); c.fillStyle = "#7a4a2e"; c.fill();
  circle(c, 348, 396, 4, "#ffd76e");
  for (const x of [274, 378]) {
    rr(c, x, 348, 30, 36, 5); c.fillStyle = "#ffe89a"; c.fill();
    c.strokeStyle = "#8c6238"; c.lineWidth = 3.5; c.stroke();
    line(c, x + 15, 348, x + 15, 384, "#8c6238", 3);
  }
  // big tree + owl
  c.fillStyle = "#4a3524";
  poly(c, [[92, 430], [104, 300], [122, 300], [130, 430]], "#4a3524");
  line(c, 110, 330, 58, 282, "#4a3524", 13); line(c, 112, 318, 168, 272, "#4a3524", 12);
  for (const [x, y, r] of [[66, 238, 52], [124, 206, 62], [178, 244, 50], [110, 262, 54], [160, 190, 40]])
    circle(c, x, y, r, "#21513a");
  for (const [x, y, r] of [[80, 224, 34], [140, 196, 38], [168, 236, 30]])
    circle(c, x, y, r, "#2a6547");
  // owl on branch
  c.beginPath(); c.ellipse(104, 206, 21, 27, 0, 0, Math.PI * 2); c.fillStyle = "#a8743a"; c.fill();
  c.beginPath(); c.ellipse(104, 214, 13, 17, 0, 0, Math.PI * 2); c.fillStyle = "#e8d3ae"; c.fill();
  poly(c, [[86, 188], [90, 172], [100, 184]], "#a8743a");
  poly(c, [[108, 184], [120, 172], [122, 188]], "#a8743a");
  circle(c, 96, 196, 8.5, "#fff6e0"); circle(c, 112, 196, 8.5, "#fff6e0");
  circle(c, 96, 196, 4, "#263238");
  if (ch.has("owl")) line(c, 106, 196, 118, 196, "#263238", 3.5);
  else circle(c, 112, 196, 4, "#263238");
  poly(c, [[100, 204], [108, 204], [104, 210]], "#e4572e");
  // path
  poly(c, [[318, 520], [340, 424], [362, 424], [404, 520]], "#c9b48c");
  c.fillStyle = "rgba(120,95,60,.35)";
  for (const [x, y, w] of [[344, 448, 26], [350, 476, 34], [356, 504, 42]]) {
    c.beginPath(); c.ellipse(x, y, w / 2, 6, 0, 0, Math.PI * 2); c.fill();
  }
  // fence (one picket short)
  c.fillStyle = "#8c6b4a";
  for (let x = 352; x <= 560; x += 34) {
    const short = ch.has("picket") && x === 386;
    const top = short ? 452 : 424;
    poly(c, [[x, 486], [x, top + 10], [x + 9, top], [x + 18, top + 10], [x + 18, 486]], "#9a7a54");
  }
  c.fillStyle = "#7d5f3f"; c.fillRect(348, 442, 232, 9); c.fillRect(348, 466, 232, 9);
  // lantern post (flame out)
  line(c, 470, 486, 470, 404, "#33475b", 7);
  rr(c, 452, 366, 36, 42, 7); c.fillStyle = "#33475b"; c.fill();
  rr(c, 458, 373, 24, 28, 5);
  c.fillStyle = ch.has("lantern") ? "#42566b" : "#ffe89a"; c.fill();
  if (!ch.has("lantern")) {
    circle(c, 470, 387, 34, "rgba(255,220,130,.30)");
    c.beginPath(); c.ellipse(470, 389, 6, 10, 0, 0, Math.PI * 2); c.fillStyle = "#ff9e5e"; c.fill();
  }
  poly(c, [[448, 368], [470, 350], [492, 368]], "#26374a");
  // mushrooms (spots lost)
  const mushroom = (x, y, s, spots) => {
    rr(c, x - 8 * s, y, 16 * s, 26 * s, 6 * s); c.fillStyle = "#f2e4c8"; c.fill();
    c.beginPath(); c.arc(x, y + 2 * s, 26 * s, Math.PI, 0); c.fillStyle = "#c93b4a"; c.fill();
    if (spots) for (const [dx, dy, r] of [[-13, -12, 5], [2, -19, 6], [14, -9, 4.5]])
      circle(c, x + dx * s, y + dy * s, r * s, "#fff6e0");
    else circle(c, x + 2 * s, y - 19 * s, 6 * s, "#fff6e0");
  };
  mushroom(168, 446, 1, !ch.has("mushroom"));
  mushroom(214, 464, 0.62, true);
  mushroom(120, 470, 0.5, true);
  // flowers + grass tufts
  const flowerCols = ["#ff8fab", "#ffd76e", "#c9a8ff", "#ffffff"];
  for (let i = 0; i < 22; i++) {
    const x = 22 + ((i * 97) % 550), y = 452 + ((i * 41) % 56);
    if (x > 300 && x < 420 && y > 440) continue;
    line(c, x, y + 10, x, y, "#2f7a4d", 2.5);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(c, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4, flowerCols[i % 4]);
    }
    circle(c, x, y, 3, "#ffb454");
  }
  c.strokeStyle = "#35855a"; c.lineWidth = 3; c.lineCap = "round";
  for (let i = 0; i < 30; i++) {
    const x = 16 + ((i * 67) % 560), y = 438 + ((i * 53) % 70);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 4, y - 13, x - 8, y - 16); c.stroke();
    c.beginPath(); c.moveTo(x + 5, y); c.quadraticCurveTo(x + 7, y - 14, x + 12, y - 17); c.stroke();
  }
  // fireflies (cluster moves)
  const flies = ch.has("firefly")
    ? [[238, 342], [262, 368], [288, 340], [252, 396], [300, 388]]
    : [[238, 342], [262, 368], [288, 340], [226, 386], [308, 372]];
  // note: only the lower pair shifts; keep the named spot honest
  const shown = ch.has("firefly")
    ? [[206, 320], [228, 346], [196, 362], [244, 330], [262, 368]]
    : flies;
  for (const [x, y] of shown) {
    circle(c, x, y, 11, "rgba(190,255,150,.28)");
    circle(c, x, y, 4, "#d8ff9e");
  }
  // telescope-side stool + star chart
  rr(c, 150, 404, 54, 10, 4); c.fillStyle = "#7a5230"; c.fill();
  line(c, 160, 414, 154, 442, "#5d4a33", 6); line(c, 194, 414, 200, 442, "#5d4a33", 6);
  rr(c, 158, 376, 40, 30, 3); c.fillStyle = "#fdf6ec"; c.fill();
  starShape(c, 170, 386, 5, "#c9a24a"); starShape(c, 188, 396, 4, "#c9a24a");
  line(c, 170, 386, 188, 396, "rgba(90,110,160,.7)", 1.8);
}

export const SCENE_DRAWERS = { harbor: drawHarbor, bakery: drawBakery, garden: drawGarden };

export function drawScene(c, levelId, changedIds) {
  c.save();
  c.beginPath(); c.rect(0, 0, 596, 520); c.clip();
  SCENE_DRAWERS[levelId](c, new Set(changedIds));
  c.restore();
}
