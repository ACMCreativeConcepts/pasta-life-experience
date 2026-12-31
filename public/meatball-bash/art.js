// Meatball Bash art. 1 unit = 1 foot, up is negative. Anything detailed is painted once into a
// sprite and reused, so the look can be rich without slowing phones down.
const Art = (() => {
const INK = '#1c0f14', RED = '#ff3d2e', GREEN = '#3ecf6a', YEL = '#ffd21f', PAPER = '#fff6e4', STEEL = '#dfe6ea', STEEL2 = '#a9b6c0', SAUCE = '#d9261a';
const TAU = Math.PI * 2, P = 0.5; // P: the wall moves at half the speed of the counter
// [feet, message, sign]. Each landmark is on the wall where the meatball passes it.
const PLACES = [[50, 'Past the kitchen crew', 'The kitchen crew'], [125, 'Past the stoves', 'The stoves'], [225, 'Past the walk-in cooler', 'Walk-in'], [350, 'Survived the dish pit', 'Dish pit'], [500, 'Out the front door', 'Exit'], [750, 'All the way to the Square', 'The Square']];
let g = null, ppf = 80;
const sprites = new Map();
const mod = (a, n) => ((a % n) + n) % n;

function on(ctx, fn) { const old = g; g = ctx; try { fn(); } finally { g = old; } }
function sprite(key, x, y, w, h, paint) {
  let s = sprites.get(key);
  if (!s) {
    s = document.createElement('canvas'); s.width = Math.ceil(w * ppf); s.height = Math.ceil(h * ppf);
    const c = s.getContext('2d'); c.scale(ppf, ppf); c.translate(-x, -y); on(c, paint); sprites.set(key, s);
  }
  g.drawImage(s, x, y, w, h);
}
const at = (x, y, fn, rot = 0, sc = 1) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sc !== 1) g.scale(sc, sc); fn(); g.restore(); };

// ---------- basic marks ----------
function shape(path, fill, line = 0.09, ghost = true) {
  if (ghost) for (const [dx, dy, c] of [[0.07, 0.05, RED], [-0.06, -0.03, GREEN]]) at(dx, dy, () => { g.fillStyle = c; g.beginPath(); path(); g.fill(); });
  g.beginPath(); path(); g.fillStyle = fill; g.fill();
  if (line) { g.strokeStyle = INK; g.lineWidth = line; g.lineJoin = 'round'; g.stroke(); }
}
const poly = (...p) => () => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const box = (x, y, w, h, r = 0.1) => () => g.roundRect(x, y, w, h, r);
const oval = (x, y, a, b = a) => () => { g.moveTo(x + a, y); g.ellipse(x, y, a, b, 0, 0, TAU); };
const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const inside = (path, fn) => { g.save(); g.beginPath(); path(); g.clip(); fn(); g.restore(); };
function text(s, x, y, size, color, font = 'Bangers', outline = 0.16) {
  g.save(); g.translate(x, y); g.scale(size / 40, size / 40);
  g.font = `${font === 'Bangers' ? '' : '700 '}40px "${font}", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (outline) { g.strokeStyle = INK; g.lineWidth = outline * 80; g.strokeText(s, 0, 0); }
  g.fillStyle = color; g.fillText(s, 0, 0); g.restore();
}
function fitText(s, x, y, w, max, color, outline = 0, font = 'Bangers') {
  g.save(); g.font = `40px "${font}", Impact, sans-serif`; const size = Math.min(max, w / g.measureText(s).width * 40); g.restore();
  text(s, x, y, size, color, font, outline);
}
// Comic print dots. grow(u, v) gives dot size 0 to 1 across the area.
function dots(x, y, w, h, color, grow, gap = 0.2) {
  g.fillStyle = color; g.beginPath();
  for (let r = 0; r * gap * 0.87 < h; r++) for (let c = 0; c * gap < w + gap; c++) {
    const dx = (c + (r % 2) / 2) * gap, dy = r * gap * 0.87, k = Math.min(1, grow(dx / w, dy / h)) * gap * 0.56;
    if (k > 0.012) { g.moveTo(x + dx + k, y + dy); g.arc(x + dx, y + dy, k, 0, TAU); }
  }
  g.fill();
}
function neon(color, fn) { // drawn twice: glow, then a hot core
  g.save(); g.shadowColor = color; g.shadowBlur = 0.35 * ppf; g.strokeStyle = color; g.fillStyle = 'transparent'; g.lineCap = g.lineJoin = 'round';
  fn(color, 1); fn(color, 1); g.shadowBlur = 0; fn('#ffffffd8', 0.35); g.restore();
}
function neonText(s, x, y, w, max, color) {
  g.font = '40px Bangers, Impact, sans-serif'; const k = Math.min(max / 40, w / g.measureText(s).width);
g.save(); g.shadowColor = color; g.shadowBlur = 0.4 * ppf;
  at(x, y, () => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, 0, 0); g.fillText(s, 0, 0); g.shadowBlur = 0; g.globalAlpha = 0.45; g.fillStyle = '#fff'; g.fillText(s, 0, 0); }, 0, k); g.restore();
}

const signs = new Map();
for (const h of Object.values(ART)) { const im = new Image(); im.onload = () => { signs.set(h, im); sprites.clear(); }; im.src = h.image; }

// ---------- food and cookware. Everything stands on y = 0 with its middle at x = 0 ----------
const shine = (x, y, w, h) => rect(x, y, w, h, '#ffffffb0');
function noodle(c, w, ...p) { g.lineCap = 'round'; for (const [k, lw] of [[INK, w + 0.07], [c, w]]) { g.strokeStyle = k; g.lineWidth = lw; g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(...p.slice(2)); g.stroke(); } }
function ball(sauced) {
  sprite(`ball${sauced}`, -0.65, -0.65, 1.3, 1.3, () => {
    const lump = () => { for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 0.44 + 0.018 * Math.sin(a * 7) + 0.014 * Math.sin(a * 11 + 1); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
    shape(lump, '#a4552a', 0.085);
    inside(lump, () => {
      g.fillStyle = '#7a3618'; for (const [x, y, r] of [[-0.24, 0.12, 0.09], [0.1, 0.26, 0.1], [0.27, -0.02, 0.07], [-0.08, -0.08, 0.06], [-0.3, -0.18, 0.06], [0.14, -0.3, 0.05]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      dots(-0.1, 0, 0.6, 0.5, '#4a1c0c', (u, v) => v * 0.9, 0.09);
      g.fillStyle = '#d98a4a'; for (const [x, y, r] of [[-0.16, -0.24, 0.07], [0.02, -0.17, 0.04], [-0.29, -0.03, 0.04], [0.2, -0.16, 0.05]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      if (sauced) { // it went through the sauce
        const s = () => { g.moveTo(-0.6, -0.6); g.lineTo(0.6, -0.6); g.lineTo(0.6, 0.02); g.quadraticCurveTo(0.42, 0.24, 0.3, 0.02); g.quadraticCurveTo(0.2, -0.1, 0.12, 0.1); g.quadraticCurveTo(0, 0.34, -0.12, 0.08); g.quadraticCurveTo(-0.22, -0.1, -0.3, 0.06); g.quadraticCurveTo(-0.44, 0.2, -0.6, 0); g.closePath(); };
        g.beginPath(); s(); g.fillStyle = SAUCE; g.fill(); g.strokeStyle = '#7d0f0c'; g.lineWidth = 0.04; g.stroke();
      }
      for (const [x, y, a] of [[-0.05, 0.12, 0.5], [0.22, 0.12, -0.7], [-0.22, -0.32, 0.2], [0.05, -0.36, 1]]) at(x, y, () => rect(-0.05, -0.018, 0.1, 0.036, '#4fd06a'), a); // herbs
      g.strokeStyle = '#ffe9c8d0'; g.lineWidth = 0.06; g.beginPath(); g.arc(0, 0, 0.32, 3.5, 4.4); g.stroke();
    });
    g.beginPath(); lump(); g.strokeStyle = INK; g.lineWidth = 0.075; g.stroke();
  });
}
function saucePot() { // the round starts here: a tall red pot of Sunday sauce
  sprite('saucepot', -1.35, -3.1, 2.7, 3.25, () => {
    for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 0.27; g.beginPath(); g.roundRect(s > 0 ? 0.75 : -1.17, -2.05, 0.42, 0.5, 0.12); g.stroke(); g.strokeStyle = '#ffb02a'; g.lineWidth = 0.13; g.stroke(); }
    const p = box(-0.86, -2.5, 1.72, 2.5, 0.16); shape(p, '#e8362a', 0.1);
    inside(p, () => { dots(0.05, -2.4, 0.9, 2.5, '#6e0d12', u => u * 1.1, 0.13); shine(-0.68, -2.2, 0.13, 1.8); shine(-0.48, -2.2, 0.05, 1.8); rect(-1, -0.2, 2, 0.08, '#7d0f0c'); });
    g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 0.1; g.stroke();
    shape(oval(0, -2.5, 0.92, 0.2), '#ffb02a', 0.08, false); shape(oval(0, -2.52, 0.74, 0.13), SAUCE, 0.05, false);
    g.fillStyle = '#ff7a4a'; for (const [x, r] of [[-0.42, 0.07], [0.36, 0.09], [0.1, 0.05]]) { g.beginPath(); g.arc(x, -2.54, r, 0, TAU); g.fill(); }
    fitText('SUGO', 0, -1.3, 1.25, 0.75, YEL, 0.13);
  });
}
function pot(n) { // steel stockpot: always stops the meatball
  sprite(`pot${n}`, -1.35, -2.65, 2.7, 2.8, () => {
    const c = n ? '#e08a4a' : STEEL, d = n ? '#7a3616' : '#4f5f72';
    for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 0.25; g.beginPath(); g.roundRect(s > 0 ? 0.74 : -1.1, -1.5, 0.36, 0.42, 0.1); g.stroke(); g.strokeStyle = c; g.lineWidth = 0.12; g.stroke(); }
    const p = box(-0.85, -1.75, 1.7, 1.75, 0.14); shape(p, c, 0.1);
    inside(p, () => { dots(-0.1, -1.7, 1, 1.8, d, u => u * 1.05, 0.12); shine(-0.68, -1.6, 0.14, 1.4); shine(-0.47, -1.6, 0.05, 1.4); rect(-1, -0.18, 2, 0.06, d); });
    g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 0.1; g.stroke();
    shape(() => { g.moveTo(-0.95, -1.72); g.quadraticCurveTo(-0.8, -2.08, 0, -2.1); g.quadraticCurveTo(0.8, -2.08, 0.95, -1.72); g.closePath(); }, c, 0.09, false); line('#ffffffc0', 0.06, -0.6, -1.86, -0.1, -1.98);
    shape(box(-0.2, -2.35, 0.4, 0.26, 0.1), INK, 0.05, false);
  });
}
function pans() { // a stack of skillets: also always stops it
  sprite('pans', -1.2, -1.75, 3, 1.9, () => {
    [['#3c4450', 0.95, 1], ['#c9682c', 0.86, -1], ['#59636f', 0.78, 1]].forEach(([c, w, s], i) => {
      const y = -i * 0.4;
      line(INK, 0.25, s * w * 0.9, y - 0.27, s * (w + (s > 0 ? 0.72 : 0.12)), y - 0.38); line(i === 1 ? '#e08a4a' : '#7c8894', 0.12, s * w * 0.9, y - 0.27, s * (w + (s > 0 ? 0.7 : 0.1)), y - 0.38);
      const p = poly(-w, y - 0.42, w, y - 0.42, w * 0.82, y, -w * 0.82, y); shape(p, c, 0.09, i === 0);
      inside(p, () => { dots(0, y - 0.42, w, 0.42, '#14090c', u => u, 0.1); line('#ffffffa0', 0.05, -w * 0.8, y - 0.32, -w * 0.2, y - 0.32); });
      if (i === 2) { shape(oval(0, y - 0.42, w, 0.11), '#8c98a4', 0.07, false); }
    });
  });
}
const PLATES = [[1.9, ['#fff6e4', '#ffd21f']], [1.4, ['#fff6e4', '#3ecf6a']], [2.4, ['#fff6e4', '#ff3d2e']]]; // [height, plate and rim colours]
function plates(n) {
  const [h, [a, b]] = PLATES[n];
  sprite(`plates${n}`, -0.95, -h - 0.35, 1.9, h + 0.5, () => {
    const count = Math.round(h / 0.17);
    for (let i = 0; i < count; i++) { const y = -i * h / count, j = ((i * 7) % 3 - 1) * 0.035; shape(poly(-0.68 + j, y - 0.17, 0.68 + j, y - 0.17, 0.4 + j, y, -0.4 + j, y), i % 3 === 1 ? b : a, 0.05, i === 0); line('#1c0f1440', 0.05, 0.15 + j, y - 0.06, 0.48 + j, y - 0.09); }
    shape(oval(0, -h - 0.02, 0.7, 0.12), a, 0.06, false); g.strokeStyle = b; g.lineWidth = 0.06; g.beginPath(); g.ellipse(0, -h - 0.02, 0.5, 0.07, 0, 0, TAU); g.stroke();
  });
}
function broken(n) {
  const [a, b] = PLATES[n][1];
  sprite(`broken${n}`, -1.2, -0.95, 3.4, 1.1, () => {
    shape(poly(-0.6, -0.17, 0.6, -0.17, 0.4, 0, -0.4, 0), a, 0.06); shape(poly(-0.55, -0.34, 0.1, -0.34, -0.05, -0.17, -0.42, -0.17), b, 0.05, false);
    for (const [x, s, r, c] of [[-0.85, 0.3, 0.3, a], [0.05, 0.42, -0.5, b], [0.85, 0.42, 0.25, a], [1.35, 0.3, -0.35, b], [1.8, 0.22, 0.6, a]]) at(x, -0.05, () => shape(poly(-s * 0.6, 0, -s * 0.2, -s * 1.3, s * 0.35, -s * 0.8, s * 0.6, 0), c, 0.05, false), r);
  });
}
function towels() { // folded kitchen towels
  sprite('towels', -1.2, -1.05, 2.4, 1.2, () => {
    const cols = [[PAPER, RED], ['#8ff0ac', '#1c8a4c'], [PAPER, '#2f7fd6'], ['#ffe27a', RED]];
    cols.forEach(([c, s], i) => { const p = box(-0.95 + (i % 2) * 0.07, -0.21 - i * 0.18, 1.84, 0.2, 0.09); shape(p, c, 0.055, i === 0); inside(p, () => { for (const x of [-0.65, -0.52, 0.45, 0.58]) rect(x, -1, 0.08, 1.2, s); }); g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 0.05; g.stroke(); });
  });
}
function pasta(wob) { // a big bowl of spaghetti. wob: 0 to 1, noodles still springing
  sprite('pastaback', -1.5, -1.5, 3, 1.6, () => {
    const heap = () => { g.moveTo(-1.12, -0.6); g.bezierCurveTo(-0.95, -1.12, 0.95, -1.16, 1.12, -0.6); g.closePath(); }; shape(heap, '#ffc84a', 0.08);
    inside(heap, () => { for (const [y, o] of [[-0.95, 0], [-0.82, 0.3], [-0.7, 0], [-0.6, 0.35]]) for (let x = -1.4 + o; x < 1.3; x += 0.62) noodle('#ffe08a', 0.07, x, y, x + 0.15, y - 0.22, x + 0.4, y + 0.2, x + 0.62, y - 0.04); });
    const s = () => { g.moveTo(-0.55, -0.92); g.quadraticCurveTo(0, -1.22, 0.55, -0.93); g.quadraticCurveTo(0.5, -0.72, 0.28, -0.84); g.quadraticCurveTo(0.1, -0.62, -0.08, -0.83); g.quadraticCurveTo(-0.35, -0.66, -0.55, -0.92); g.closePath(); }; shape(s, SAUCE, 0.05, false);
    for (const [x, a] of [[-0.12, -0.5], [0.12, 0.45]]) at(x, -1.04, () => shape(oval(0, 0, 0.17, 0.09), '#3ecf6a', 0.04, false), a);
  });
  if (wob > 0) for (let i = 0; i < 5; i++) { const x = -0.8 + i * 0.4, h = wob * (0.9 + (i % 2) * 0.5); noodle('#ffe08a', 0.09, x, -0.75, x - 0.3, -0.75 - h * 0.6, x + 0.35, -0.75 - h, x + 0.05, -0.8 - h * 1.25); }
  sprite('pastabowl', -1.5, -0.8, 3, 0.95, () => {
    const p = () => { g.moveTo(-1.26, -0.64); g.lineTo(1.26, -0.64); g.quadraticCurveTo(1.05, -0.08, 0.5, 0); g.lineTo(-0.5, 0); g.quadraticCurveTo(-1.05, -0.08, -1.26, -0.64); g.closePath(); };
    shape(p, '#2f7fd6', 0.09); inside(p, () => { dots(0, -0.6, 1.3, 0.6, '#12315f', u => u, 0.12); for (let i = -4; i < 5; i++) shape(poly(i * 0.3 - 0.15, -0.44, i * 0.3 + 0.15, -0.44, i * 0.3, -0.22), PAPER, 0, false); line('#ffffffa0', 0.06, -1.05, -0.5, -0.8, -0.2); });
    g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 0.09; g.stroke(); line(INK, 0.15, -1.28, -0.64, 1.28, -0.64); line('#7fbcff', 0.06, -1.26, -0.64, 1.26, -0.64);
  });
}

// ---------- people ----------
const cast = makeCast(() => g, at); // the painters live in cast.js
function prop(kind) { // what they wave in the air
  if (kind === 'pan') at(-0.1, -0.1, () => { line(INK, 0.24, 0.1, 0.1, 0.1, -0.6); line('#7c8894', 0.12, 0.1, 0.1, 0.1, -0.6); shape(oval(0.1, -0.98, 0.5), '#59636f', 0.08, false); shape(oval(0.1, -0.98, 0.36), '#3c4450', 0.04, false); });
  if (kind === 'spoon') at(0, 0.05, () => toolArt('spoon'), -1.5);
  if (kind === 'fork') { line(INK, 0.2, 0, 0.2, 0, -0.8); line(STEEL, 0.1, 0, 0.2, 0, -0.8); for (const x of [-0.15, 0, 0.15]) { line(INK, 0.13, x, -0.8, x, -1.3); line(STEEL, 0.06, x, -0.8, x, -1.3); } shape(oval(0, -0.95, 0.36, 0.26), '#ffc84a', 0.06, false); noodle('#ffe08a', 0.07, -0.3, -1, 0, -1.2, 0.1, -0.8, 0.3, -0.95); noodle('#ffe08a', 0.07, 0.2, -0.8, 0.5, -0.6, 0.2, -0.4, 0.4, -0.15); }
  if (kind === 'towel') shape(() => { g.moveTo(-0.1, 0.2); g.quadraticCurveTo(-0.9, -0.5, -0.4, -1.2); g.lineTo(0.35, -1); g.quadraticCurveTo(-0.1, -0.5, 0.25, 0.1); g.closePath(); }, PAPER, 0.07, false);
}
const person = (i, cheer) => sprite(`crew${i}${cheer}`, -2, -6.4, 4, 6.5, () => cast.crew(i, cheer, prop));

// ---------- wall ----------
const TILE = 25, TOP = 15;
const ROOMS = [['#8c2a20', '#a83a2a', '#e0683a'], ['#1c5a3c', '#26724c', '#48b070'], ['#9a5a14', '#b87422', '#f0ae3c'], ['#5a2436', '#74304a', '#b8506a']]; // grout, tile, light
function room(k) {
  const [base, tile, light] = ROOMS[k];
  sprite(`room${k}`, 0, -TOP, TILE, TOP + 0.5, () => {
    rect(0, -TOP, TILE, TOP + 1, base);
    for (let r = 0; r < 17; r++) for (let i = -1; i < 17; i++) { const x = i * 1.5625 + (r % 2) * 0.78, y = -TOP + r * 0.78; rect(x, y, 1.47, 0.69, tile); rect(x, y, 1.47, 0.06, '#ffffff1c'); } // subway tile
    for (const c of [6.25, 18.75]) dots(c - 6, -TOP, 12, 12, light, (u, v) => 1.05 - Math.hypot((u - 0.5) * 2, (v - 0.35) * 1.8) * 1.15, 0.26); // pools of light
    const paint = [YEL, RED, GREEN, '#ff9a2a'][k]; // somebody tagged the kitchen
    g.globalAlpha = 0.42; g.strokeStyle = paint; g.lineCap = 'round'; g.lineWidth = 0.55; g.beginPath(); g.moveTo(1, -4.5); g.bezierCurveTo(5, -13, 8, -2, 12, -9); g.bezierCurveTo(15, -13, 19, -3, 24, -8); g.stroke();
    g.globalAlpha = 0.7; for (const [x, y, l] of [[4, -8.2, 1.8], [11.7, -8.6, 2.4], [16, -9.4, 1.3], [21.6, -6.6, 1.6]]) rect(x, y, 0.13, l, paint); g.globalAlpha = 1;
    rect(0, -3, TILE, 3.5, '#3a2a30'); // steel back counter
    for (let i = 0; i < 10; i++) { shape(box(i * 2.5 + 0.12, -2.6, 2.26, 3, 0.06), '#5c6470', 0.06, false); dots(i * 2.5 + 0.2, -1.8, 2.1, 1.9, '#2c2430', (u, v) => v, 0.18); line('#c9d3da', 0.09, i * 2.5 + 0.7, -2.3, i * 2.5 + 1.8, -2.3); }
    rect(0, -3.2, TILE, 0.34, '#c9d3da'); rect(0, -3.22, TILE, 0.07, INK); rect(0, -2.88, TILE, 0.07, INK);
    line(INK, 0.22, 0, -12.6, TILE, -12.6); line('#c9d3da', 0.1, 0, -12.6, TILE, -12.6); // hanging rail
    for (let i = 0; i < 12; i++) { const x = i * 2.08 + 1, c = ['#d9773a', '#8c98a4', '#e0a04a'][i % 3]; line(INK, 0.08, x, -12.6, x, -12.2);
      if (i % 4 === 3) { line(INK, 0.2, x, -12.2, x, -11.2); line('#c08040', 0.1, x, -12.2, x, -11.2); shape(oval(x, -10.9, 0.24, 0.36), '#c08040', 0.06, false); }
      else { line(INK, 0.2, x, -12.2, x, -11.5); line(c, 0.1, x, -12.2, x, -11.5); shape(oval(x, -11.05, 0.5 + (i % 3) * 0.06), c, 0.08, false); dots(x, -11.4, 0.45, 0.8, '#1c0f1490', u => u, 0.12); } }
  });
}
function street(k) {
  sprite(`street${k}`, 0, -TOP, TILE, TOP + 0.5, () => {
    const bands = ['#1a2350', '#3a2f72', '#7a3a7a', '#c4505a', '#ff9a4a'];
    bands.forEach((c, i) => rect(0, -TOP + i * 3, TILE, 3.1, c));
    bands.slice(1).forEach((c, i) => dots(0, -TOP + 1.6 + i * 3, TILE, 1.5, c, (u, v) => v, 0.26));
    let x = -0.5, n = k * 5;
    while (x < TILE) { const w = 2.4 + mod(n * 1.7, 2), h = 4 + mod(n * 2.9 + k, 6); rect(x, -h, w, h + 1, n % 2 ? '#2b1a5e' : '#231450'); for (let r = 0; r < h - 1.5; r += 0.9) for (let c = 0; c < 3; c++) if (mod(n * 3 + c * 5 + Math.round(r * 7), 4) < 2) rect(x + 0.35 + c * 0.7, -h + 0.5 + r, 0.35, 0.5, n % 3 ? '#ffd35a' : GREEN); x += w; n++; }
    rect(0, -1.6, TILE, 2.2, '#1a1038'); rect(0, -1.6, TILE, 0.12, '#6a3a90');
    for (const lx of [4, 16.5]) { rect(lx, -8, 0.22, 9, INK); line(INK, 0.22, lx + 0.1, -8, lx + 1.6, -8.4); shape(oval(lx + 1.6, -8.3, 0.45, 0.22), YEL, 0.07, false); g.fillStyle = '#fff8a828'; g.beginPath(); poly(lx + 1.2, -8.2, lx + 2, -8.2, lx + 4, 0, lx - 0.8, 0)(); g.fill(); }
  });
}
function ceiling() {
  sprite('ceiling', 0, -TOP - 12, TILE, 12.1, () => {
    const y = -TOP - 12; rect(0, y, TILE, 12.1, '#1a0f12'); rect(0, -TOP - 7, TILE, 7.1, '#33201f'); dots(0, y + 2, TILE, 3.2, '#33201f', (u, v) => v, 0.3);
    dots(0, -TOP - 3, TILE, 3, '#6a3a2a', (u, v) => v * 0.9, 0.28);
    for (let i = 0; i < 5; i++) { rect(i * 5 + 0.4, y + 5, 0.9, 7, '#221416'); rect(i * 5 + 1.3, y + 5, 0.1, 7, '#7a5248'); }
    rect(0, -TOP - 4.6, TILE, 1.9, INK); rect(0, -TOP - 4.45, TILE, 1.6, '#98a4ae'); rect(0, -TOP - 4.3, TILE, 0.25, '#e4ecf0'); dots(0, -TOP - 3.8, TILE, 0.95, '#4a525e', (u, v) => v, 0.2);
    for (let i = 0; i < 5; i++) { rect(i * 5 + 2.8, -TOP - 4.65, 0.35, 2, INK); rect(i * 5 + 2.88, -TOP - 4.5, 0.18, 1.7, '#c4ced6'); }
    rect(0, -TOP - 1.1, TILE, 0.3, INK); rect(0, -TOP - 1.03, TILE, 0.14, GREEN); rect(0, -TOP - 0.25, TILE, 0.4, INK);
  });
}
function plaque(s, y) { const w = Math.max(3.4, s.length * 0.42 + 0.9); shape(box(-w / 2, y - 0.55, w, 1.1, 0.2), INK, 0.12); neonText(s, 0, y, w - 0.6, 0.8, YEL); }
const flame = (x, y, s) => { for (const [k, c] of [[1, '#ff5a1f'], [0.62, '#ffc21f'], [0.3, '#fff3c0']]) shape(() => { g.moveTo(x - 0.3 * s * k, y); g.quadraticCurveTo(x - 0.34 * s * k, y - 0.5 * s * k, x, y - 1.15 * s * k); g.quadraticCurveTo(x + 0.36 * s * k, y - 0.5 * s * k, x + 0.3 * s * k, y); g.closePath(); }, c, k === 1 ? 0.06 : 0, false); };
const LAND = {
  50() { plaque('The kitchen crew', -8.2); },
  125() { // the stoves
    shape(poly(-3.9, -6.9, 3.9, -6.9, 4.6, -5.5, -4.6, -5.5), STEEL, 0.12); dots(-4, -6.5, 8, 1, '#4f5f72', (u, v) => v, 0.2); rect(-4.6, -5.62, 9.2, 0.16, YEL);
    g.fillStyle = '#ffe08a30'; g.beginPath(); poly(-4, -5.4, 4, -5.4, 4.6, -3.4, -4.6, -3.4)(); g.fill();
    for (const x of [-2.9, 0, 2.9]) { for (const d of [-0.5, 0, 0.5]) flame(x + d, -3.3, 0.8); }
    at(-2.9, -3.72, saucePot, 0, 0.62); at(2.9, -3.72, () => pot(1), 0, 0.75); at(-0.1, -3.7, () => { line(INK, 0.24, 0.8, -0.2, 1.8, -0.5); line('#7c8894', 0.12, 0.8, -0.2, 1.8, -0.5); shape(poly(-0.95, -0.4, 0.95, -0.4, 0.75, 0, -0.75, 0), '#59636f', 0.08, false); }); flame(-0.1, -4.05, 1.3);
    shape(box(-4.3, -3.35, 8.6, 3.7, 0.1), '#8c98a4', 0.12); dots(-4.2, -1.8, 8.4, 2, '#3c4450', (u, v) => v, 0.2);
    for (let i = 0; i < 6; i++) shape(oval(-3.5 + i * 1.4, -2.95, 0.2), RED, 0.06, false);
    for (const x of [-3.9, 0.2]) { shape(box(x, -2.45, 3.7, 2.4, 0.1), '#c9d3da', 0.08, false); shape(box(x + 0.5, -1.7, 2.7, 1.2, 0.08), '#ff8a1f', 0.07, false); dots(x + 0.5, -1.7, 2.7, 1.2, '#7d1f0c', (u, v) => 1 - v, 0.17); line(INK, 0.16, x + 0.5, -2.1, x + 3.2, -2.1); }
    plaque('The stoves', -8.2);
  },
  225() { // walk-in cooler
    shape(box(-3.2, -7.3, 6.4, 7.6, 0.12), '#9fb4c4', 0.13); dots(-3.1, -4, 6.2, 4.2, '#4a6278', (u, v) => v * 0.8, 0.24);
    shape(box(-2.6, -6.8, 4.1, 7.1, 0.1), '#dcebf4', 0.1, false); shape(box(-1.7, -6.1, 2.3, 1.8, 0.16), '#8fe0ff', 0.09, false); line('#ffffffd0', 0.12, -1.4, -4.7, -0.5, -5.8); line('#ffffffd0', 0.07, -1, -4.6, -0.3, -5.5);
    shape(box(0.75, -3.8, 0.34, 1.5, 0.1), INK, 0.04, false); shape(box(1.05, -3.7, 0.9, 0.24, 0.08), '#c9d3da', 0.06, false);
    at(-0.65, -2.4, () => { for (let i = 0; i < 6; i++) at(0, 0, () => { line('#2f7fd6', 0.13, 0, 0, 0, -0.85); line('#2f7fd6', 0.1, -0.2, -0.75, 0, -0.52, 0.2, -0.75); }, i / 6 * TAU); });
    for (let i = 0; i < 7; i++) shape(poly(-2.6 + i * 0.6, -6.8, -2.25 + i * 0.6, -6.8, -2.42 + i * 0.6, -6.45 - (i % 3) * -0.2), '#ffffff', 0.04, false); // icicles
    shape(box(1.9, -5.8, 0.9, 0.9, 0.08), PAPER, 0.07, false); fitText('34°', 2.35, -5.35, 0.75, 0.6, '#2f7fd6'); plaque('Walk-in', -8.3);
  },
  350() { // dish pit
    shape(box(-3.9, -3.3, 7.8, 1.3, 0.1), STEEL, 0.12); shape(box(-3.9, -2.05, 7.8, 2.4, 0.06), '#6c7682', 0.1, false); dots(-3.8, -1.9, 7.6, 2.1, '#2c3440', (u, v) => v, 0.2);
    line(INK, 0.36, -0.4, -3.3, -0.4, -6.4, 0.6, -6.9, 1.4, -6.4, 1.4, -5.3); line('#dfe6ea', 0.2, -0.4, -3.3, -0.4, -6.4, 0.6, -6.9, 1.4, -6.4, 1.4, -5.3); shape(poly(1.05, -5.4, 1.75, -5.4, 1.95, -4.9, 0.85, -4.9), RED, 0.07, false);
    for (const [x, l] of [[1.05, 1], [1.4, 1.3], [1.75, 1]]) line('#8fe0ff', 0.09, x, -4.8, x, -4.8 + l);
    for (const [x, y, r] of [[-0.6, -3.5, 0.5], [0.2, -3.7, 0.6], [1, -3.55, 0.65], [1.9, -3.7, 0.55], [2.6, -3.5, 0.45], [0.6, -4.2, 0.28], [2.2, -4.35, 0.22], [2.9, -4.9, 0.18], [0.1, -4.6, 0.15]]) { shape(oval(x, y, r), '#ffffff', 0.06, false); g.strokeStyle = '#8fe0ff'; g.lineWidth = 0.07; g.beginPath(); g.arc(x, y, r * 0.66, 2.6, 4.2); g.stroke(); }
    at(-2.9, -3.3, () => plates(0)); at(-1.6, -3.3, () => plates(2), 0.03); plaque('Dish pit', -8.2);
  },
  500() {
    shape(box(-2.6, -8, 5.2, 8.4, 0.1), '#7a3a1e', 0.14); rect(-2.1, -7.4, 4.2, 8, '#33206e'); dots(-2.1, -7.4, 4.2, 7.4, '#ef5a7a', (u, v) => v, 0.26);
    for (const [x, h] of [[-1.9, 3], [-0.7, 4.4], [0.7, 3.4]]) { rect(x, -h, 1.2, h + 0.5, '#231450'); for (let i = 0; i < 4; i++) rect(x + 0.25 + (i % 2) * 0.45, -h + 0.4 + i * 0.5, 0.25, 0.3, '#ffd35a'); }
    shape(poly(-2.1, -7.4, -3.7, -8, -3.7, 0.4, -2.1, 0.4), '#a3532b', 0.1); shape(poly(2.1, -7.4, 3.7, -8, 3.7, 0.4, 2.1, 0.4), '#a3532b', 0.1); plaque('Exit', -8.3);
  },
  750() { // the courthouse on the Square, lit up for the night
    shape(box(-4.4, -4.1, 8.8, 4.4, 0.05), '#e8c08a', 0.12); dots(-4.3, -2.4, 8.6, 2.6, '#8a5030', (u, v) => v * 0.9, 0.22);
    for (const s of [-1, 1]) { shape(box(s * 3.6 - 0.8, -5, 1.6, 5.3, 0.05), '#d9a870', 0.1, false); shape(poly(s * 3.6 - 1, -5, s * 3.6 + 1, -5, s * 3.6, -6.4), '#a8402c', 0.1, false); }
    shape(poly(-2.3, -4.1, 2.3, -4.1, 0, -5.3), '#c98a58', 0.1, false);
    shape(box(-0.95, -7.2, 1.9, 2.9, 0.05), '#e8c08a', 0.1); shape(() => { g.moveTo(-1.1, -7.2); g.quadraticCurveTo(-1, -8.6, 0, -8.8); g.quadraticCurveTo(1, -8.6, 1.1, -7.2); g.closePath(); }, '#a8402c', 0.1, false); line(INK, 0.12, 0, -8.8, 0, -9.6);
    shape(oval(0, -6.2, 0.62), PAPER, 0.09, false); line(INK, 0.1, 0, -6.2, 0, -6.6); line(INK, 0.1, 0, -6.2, 0.3, -6.05);
    for (const x of [-3.6, -2.3, -1.25, 1.25, 2.3, 3.6]) for (const y of [-3.5, -1.8]) shape(() => { g.moveTo(x - 0.3, y + 1.1); g.lineTo(x - 0.3, y + 0.25); g.arc(x, y + 0.25, 0.3, Math.PI, 0); g.lineTo(x + 0.3, y + 1.1); g.closePath(); }, '#ffd86a', 0.07, false);
    shape(() => { g.moveTo(-0.6, 0.3); g.lineTo(-0.6, -1.5); g.arc(0, -1.5, 0.6, Math.PI, 0); g.lineTo(0.6, 0.3); g.closePath(); }, '#5a2418', 0.1, false); at(0, -2.85, () => plaque('The Square', 0), 0, 0.72);
  },
};
const hung = (h, maxW, maxH) => { const im = signs.get(h), r = im ? im.width / im.height : 1.25, w = Math.min(maxW, maxH * r); return [im, w, w / r]; };
const DECOR = {
  frame(h) { // framed, with its own lights
    const [im, w, t] = hung(h, 5.84, 4.64), cy = -6.5, top = cy - t / 2;
    neon(h.glow, (c, k) => { g.strokeStyle = c; g.lineWidth = 0.16 * k; g.beginPath(); g.roundRect(-w / 2 - 0.23, top - 0.23, w + 0.46, t + 0.46, 0.12); g.stroke(); });
    shape(box(-w / 2 - 0.08, top - 0.08, w + 0.16, t + 0.16, 0.05), INK, 0.16, false);
    if (im) g.drawImage(im, -w / 2, top, w, t); else fitText(h.name, 0, cy, w * 0.85, 1, PAPER);
    for (const x of [-w / 4, w / 4]) { line(INK, 0.14, x, top - 0.28, x, top - 0.93, x + 0.5, top - 0.93); shape(poly(x + 0.3, top - 1.03, x + 0.85, top - 1.03, x + 0.95, top - 0.63, x + 0.2, top - 0.63), YEL, 0.07, false); }
  },
  paste(h) { // pasted straight on the brick, a little crooked
    const [im, w, t] = hung(h, 5.4, 5);
    at(0, -6.6, () => {
      shape(box(-w / 2 - 0.14, -t / 2 - 0.14, w + 0.28, t + 0.28, 0.03), PAPER, 0.09);
      if (im) g.drawImage(im, -w / 2, -t / 2, w, t); else fitText(h.name, 0, 0, w * 0.85, 0.9, INK);
      for (const [x, y, a] of [[-w / 2, -t / 2, -0.7], [w / 2, -t / 2, 0.7]]) at(x, y, () => rect(-0.5, -0.16, 1, 0.32, '#ffe9a8d0'), a);
    }, -0.035);
  },
  sunburst(a, c) { // poster paper: draws the sheet, leaves the middle free
    const p = poly(-1.95, -2.6, 1.9, -2.7, 2, 2.5, 1.25, 2.65, 0.95, 2.45, -1.9, 2.6);
    shape(p, a, 0.1);
    inside(p, () => { g.fillStyle = c; for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; g.beginPath(); poly(0, 0, Math.cos(q) * 5, Math.sin(q) * 5, Math.cos(q + 0.35) * 5, Math.sin(q + 0.35) * 5)(); g.fill(); } dots(-2, 0, 4, 2.7, INK, (u, v) => v * 0.8, 0.24); });
  },
  tomato() { at(0, -6.6, () => { // a can of tomatoes, poster size
    DECOR.sunburst('#1c8a4c', '#3ecf6a');
    const can = box(-1.1, -1.6, 2.2, 3.4, 0.12); shape(can, '#f0402e', 0.11); inside(can, () => { rect(-1.2, -0.75, 2.4, 1.7, PAPER); dots(0, -1.6, 1.2, 3.4, '#5c0f0c', u => u, 0.14); shine(-0.95, -1.5, 0.12, 3.2); }); g.beginPath(); can(); g.strokeStyle = INK; g.lineWidth = 0.11; g.stroke();
    shape(oval(0, -1.62, 1.12, 0.22), '#c9d3da', 0.08, false); shape(oval(0, 0.22, 0.6, 0.52), RED, 0.07, false); for (const a of [-2.6, -2.1, -1.57, -1, -0.5]) line('#1c8a4c', 0.11, 0, -0.22, Math.cos(a) * 0.4, -0.22 + Math.sin(a) * 0.24);
    fitText('POMODORO', 0, -1.1, 2, 0.6, YEL, 0.12); fitText('SAUCY SINCE FOREVER', 0, 1.36, 1.95, 0.4, PAPER, 0.08);
  }, 0.035); },
  mangia() { at(0, -6.6, () => { // fork, twirl, eat
    DECOR.sunburst('#ff3d2e', '#ffb02a');
    for (const [c, w] of [[INK, 0.32], [STEEL, 0.18]]) line(c, w, 0.9, 2.2, -0.1, -0.6); at(-0.3, -1.1, () => { for (const x of [-0.35, 0, 0.35]) { line(INK, 0.24, x, 0.5, x, -0.75); line(STEEL, 0.12, x, 0.5, x, -0.75); } }, -0.34);
    shape(oval(-0.1, -0.35, 1, 0.75), '#ffc84a', 0.1, false); for (let i = 0; i < 6; i++) noodle('#ffe08a', 0.1, -1 + i * 0.06, -0.75 + i * 0.17, -0.4, -1 + i * 0.2, 0.3, -0.35 + i * 0.13, 0.8 - i * 0.03, -0.7 + i * 0.16); noodle('#ffe08a', 0.12, 0.3, 0.3, 0.7, 0.8, -0.3, 0.9, 0.1, 1.4); noodle('#ffe08a', 0.12, -0.5, 0.3, -1, 0.7, -0.2, 0.9, -0.7, 1.3);
    fitText('MANGIA!', 0, 2, 3.4, 1.15, PAPER, 0.17);
  }, -0.04); },
};
const decor = what => sprite(`decor-${what}`, -3.7, -11.2, 7.4, 8.4, () => { const h = ART[what]; h ? DECOR[h.hang](h) : DECOR[what](); });
function jar(n) { // dry pasta on the shelf
  const [c, lid] = [['#ffc84a', RED], ['#ff8a4a', GREEN], ['#f4e2b0', '#2f7fd6'], ['#8fd06a', YEL]][n % 4];
  shape(box(-0.36, -1.35, 0.72, 1.35, 0.1), '#e4f2f4', 0.07, false); inside(box(-0.3, -1.05, 0.6, 1, 0.05), () => { rect(-0.4, -1.1, 0.8, 1.2, c); for (let i = 0; i < 9; i++) line('#00000038', 0.05, -0.4 + (i % 3) * 0.25, -0.95 + i * 0.1, -0.2 + (i % 3) * 0.25, -0.88 + i * 0.1); }); shape(box(-0.4, -1.52, 0.8, 0.22, 0.06), lid, 0.06, false); shine(-0.25, -1.2, 0.06, 1);
}
function backKitchen() { // behind the chef: shelves of pasta, plates and pots
  sprite('backkitchen', -7, -11, 14, 11.5, () => {
    shape(box(-6.2, -8.2, 11.6, 8.6, 0.12), '#5a2a20', 0.14);
    for (const y of [-7.9, -5.5]) { rect(-5.9, y, 11, 2.2, '#7a3a26'); dots(-5.9, y, 11, 2.2, '#d9703a', (u, v) => v * 0.95, 0.2); }
    for (const y of [-5.75, -3.35]) { let n = y < -5 ? 0 : 2; for (let x = -5.3; x < 4.8; x += 1.12, n++) at(x, y, () => n % 4 === 3 ? plates(n % 3) : n % 5 === 2 ? pot(n % 2) : jar(n), 0, n % 4 === 3 ? 0.72 : n % 5 === 2 ? 0.6 : 1); rect(-5.9, y, 11, 0.2, '#ffc27a'); rect(-5.9, y + 0.18, 11, 0.07, INK); }
    rect(-5.9, -7.9, 11, 4.55, '#2a0f1266'); // pushed back so the meatball stands out
    rect(-5.9, -3.1, 11, 3.4, '#3a2a30');
  });
}
function wall(cam, x0, x1, now, ballX, riding) {
  const par = cam.x * (1 - P), a = x0 - par, b = x1 - par, out = 500 * P;
  g.save(); g.translate(par, 0);
  if (a < out) rect(a, -80, Math.min(b, out) - a, 80 - TOP + 0.1, '#1a0f12');
  if (b > out) { rect(Math.max(a, out), -80, b - Math.max(a, out), 80 - TOP + 0.1, '#1a2350'); g.fillStyle = PAPER; for (let i = Math.floor(Math.max(a, out)); i < b; i++) { const y = -TOP - mod(i * 7.3, 14); g.fillRect(i, y, 0.12, 0.12); } }
  for (let i = Math.floor(a / TILE); i <= b / TILE; i++) { g.save(); g.translate(i * TILE, 0); i * TILE >= out ? street(mod(i, 2)) : (room(mod(i, 4)), ceiling()); g.restore(); }
  if (a < 7) { backKitchen(); at(2.15, -4.95, () => decor(OVER_STOVE), 0, 0.56); }
  const step = 12.5;
  for (let i = Math.max(1, Math.floor((a - 6) / step)); i <= (b + 6) / step; i++) {
    const x = i * step, feet = x / P;
    if (LAND[feet]) at(x, 0, () => sprite(`land${feet}`, -6, -11, 12, 11.5, LAND[feet]));
    else { const what = x < out ? WALL[feet] : i % 2 ? STREET[((feet - 525) / 50) % STREET.length] : null; if (what) at(x, 0, () => decor(what)); }
  }
  for (let i = Math.max(4, Math.floor((a - 3) / 2.2)); i <= (b + 3) / 2.2; i++) { // the crowd
    const x = i * 2.2, crowd = mod(i, 6) < 3 || Math.abs(x - 25) < 5, blocked = PLACES.some(p => p[0] !== 50 && Math.abs(x - p[0] * P) < 4.6);
    if (!crowd || blocked) continue;
    const cheer = riding && Math.abs((x + par) - ballX) < 7, hop = cheer ? Math.abs(Math.sin(now * 11 + i)) * 0.35 : Math.sin(now * 2 + i) * 0.04;
    at(x, 0.1 - hop, () => person(mod(i + 3 * Math.floor(i / 6), 6), cheer), 0, 0.92);
  }
  g.restore();
  const q = cam.x * 0.25; // lamps hang closer than the wall
  if (a < out) for (let i = Math.floor((x0 - q - 4) / 9); i <= (x1 - q + 4) / 9; i++) {
    if (i < 0 || (i * 9 + 5 + q - par) > out) continue;
    at(i * 9 + 5 + q, 0, () => { rect(-0.05, -80, 0.1, 69.5, INK); sprite(`lamp${mod(i, 3)}`, -4, -11, 8, 11, () => {
      const c = [RED, GREEN, YEL][mod(i, 3)], l = g.createLinearGradient(0, -9.6, 0, 0); l.addColorStop(0, '#fff3a04d'); l.addColorStop(1, '#fff3a000');
      g.fillStyle = l; g.beginPath(); poly(-1.1, -9.6, 1.1, -9.6, 3.8, 0, -3.8, 0)(); g.fill();
      shape(() => { g.moveTo(-1.2, -9.6); g.quadraticCurveTo(-1, -10.7, 0, -10.7); g.quadraticCurveTo(1, -10.7, 1.2, -9.6); g.closePath(); }, c, 0.1); shape(oval(0, -9.55, 0.4, 0.18), '#fffbd0', 0.05, false);
    }); });
  }
}

// ---------- counter ----------
const STOCK = [ // what sits on the shelf under the counter, standing on y = 0
  () => { shape(box(-1.1, -1.05, 2.2, 1.05, 0.05), '#c98a4a', 0.08, false); for (let i = 0; i < 7; i++) shape(oval(-0.9 + i * 0.3, -1.15 - (i % 2) * 0.13, 0.23), RED, 0.06, false); shape(box(-1.1, -0.95, 2.2, 0.95, 0.05), '#d99a56', 0.08, false); line('#8a5426', 0.05, -1.05, -0.5, 1.05, -0.5); text('TOMATO', 0, -0.25, 0.4, PAPER, 'Bangers', 0.09); },
  () => { const p = () => { g.moveTo(-0.75, 0); g.quadraticCurveTo(-1, -0.9, -0.7, -1.7); g.lineTo(-0.8, -2); g.lineTo(0.8, -2); g.lineTo(0.7, -1.7); g.quadraticCurveTo(1, -0.9, 0.75, 0); g.closePath(); }; shape(p, PAPER, 0.09, false); inside(p, () => dots(0, -1.9, 1, 1.9, '#b8a080', u => u * 0.8, 0.15)); line(INK, 0.06, -0.7, -1.7, 0.7, -1.7); fitText('SEMOLINA', 0, -0.95, 1.4, 0.55, '#c4241c', 0); },
  () => at(0, 0, () => pot(0), 0, 0.95),
  () => { for (let i = 0; i < 3; i++) at((i - 1) * 0.95, 0, () => jar(i), 0, 1.15); },
];
function counter(x0, x1, zoom) {
  for (let i = Math.floor(x0 / 10); i <= x1 / 10; i++) at(i * 10, 0, () => sprite('counter', 0, -0.1, 10.02, 5.1, () => {
    rect(0, 0, 10.1, 0.62, '#e0a050'); rect(0, 0, 10.1, 0.13, '#ffd896'); // butcher block
    for (let n = 0; n < 9; n++) line('#a8682c', 0.035, n * 1.2 - 0.3, 0.24 + (n % 3) * 0.1, n * 1.2 + 0.6, 0.27 + (n % 3) * 0.1);
    for (const x of [2.5, 5, 7.5, 10]) line('#a8682c80', 0.04, x, 0.13, x, 0.56);
    rect(0, 0.6, 10.1, 4.6, '#2e1c20'); dots(0, 1.5, 10, 2.6, '#5a3630', (u, v) => 0.9 - v, 0.22);
    rect(0, 0.62, 10.1, 0.98, '#8c98a4'); rect(0, 0.66, 10.1, 0.1, '#dfe6ea'); dots(0, 1, 10, 0.6, '#4a525e', (u, v) => v, 0.16); rect(0, 1.56, 10.1, 0.09, INK); // steel apron with the distances
    for (const x of [0.05, 5.05]) { rect(x - 0.05, 1.6, 0.34, 3.5, INK); rect(x + 0.03, 1.6, 0.18, 3.5, '#a9b6c0'); }
    [1.5, 3.7, 6.5, 8.7].forEach((x, n) => at(x, 4.22, STOCK[n]));
    rect(0, 4.2, 10.1, 0.09, INK); rect(0, 4.28, 10.1, 0.24, '#c9d3da'); rect(0, 4.5, 10.1, 0.09, INK); rect(0, 4.58, 10.1, 0.6, '#1f1216');
    rect(0, -0.07, 10.1, 0.1, INK); rect(0, 0.56, 10.1, 0.08, INK);
  }));
  rect(x0, 4.9, x1 - x0, 14, '#1f1216');
  for (let i = Math.floor(x0 / 10); i <= x1 / 10; i++) at(i * 10, 0, () => sprite('floor', 0, 7, 10.02, 8, () => {
    rect(0, 7, 10.1, 8, '#33201f'); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2) rect(c * 2.5, 7 + r * 2, 2.52, 2, '#a8402c');
    dots(0, 7, 10, 8, '#1c0f14', (u, v) => 0.5 + v * 0.6, 0.25); rect(0, 6.95, 10.1, 0.15, INK);
  }));
  const gap = zoom < 0.7 ? 2 : 1;
  for (let i = Math.max(0, Math.floor(x0 / 5)); i <= x1 / 5; i++) if (i % gap === 0) text(`${i * 5} ft`, i * 5, 1.12, 0.46 * gap, i % 2 ? PAPER : YEL, 'Barlow Condensed', 0.1);
}
function item(it, now) {
  const { x, w, look } = it, mid = x + w / 2, since = it.hitAt ? now - it.hitAt : 9;
  if (it.kind !== 'sauce') { g.fillStyle = '#1c0f1470'; g.beginPath(); g.ellipse(mid + 0.15, 0.08, w * 0.65, 0.1, 0, 0, TAU); g.fill(); }
  if (it.kind === 'plates') at(mid, 0, () => it.broken ? broken(it.shape || 0) : plates(it.shape || 0));
  if (it.kind === 'pot') at(mid, 0, () => pot(look > 0.5 ? 1 : 0));
  if (it.kind === 'pan') at(mid, 0, pans);
  if (it.kind === 'towels' || it.kind === 'pasta') {
    const sq = Math.max(0, 1 - since * 4), bowl = it.kind === 'pasta', c = bowl ? YEL : GREEN;
    g.save(); g.translate(mid, 0); g.scale(1 + sq * 0.2, 1 - sq * (bowl ? 0.35 : 0.6)); bowl ? pasta(Math.max(0, 1 - since * 1.6)) : towels(); g.restore();
    if (since < 0.5) { const k = since * 2; g.fillStyle = c; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI; g.beginPath(); g.arc(mid + Math.cos(a) * (0.6 + k * 2), -0.5 - Math.sin(a) * (0.3 + k * 2), 0.13 * (1 - k), 0, TAU); g.fill(); } }
  }
  if (it.kind === 'sauce') {
    shape(() => { g.moveTo(x, 0.02); g.quadraticCurveTo(x + w * 0.1, -0.22, x + w * 0.35, -0.14); g.quadraticCurveTo(x + w * 0.7, -0.26, x + w, 0.02); let u = x + w; for (const [n, d] of [[0.13, 0.42], [0.1, 0.24], [0.14, 0.72], [0.12, 0.3], [0.13, 0.55], [0.11, 0.22], [0.14, 0.38], [0.13, 0.12]]) { const v = u - n * w; g.bezierCurveTo(u - 0.02, d * 1.25, v + 0.02, d * 1.25, v, 0.16); u = v; } g.closePath(); }, SAUCE, 0.07, false);
    g.fillStyle = '#ff8a6a'; g.beginPath(); g.ellipse(x + w * 0.4, -0.05, w * 0.26, 0.035, 0, 0, TAU); g.fill();
    for (const [u, a] of [[0.2, 0.4], [0.58, -0.3], [0.8, 0.5]]) at(x + w * u, -0.06, () => rect(-0.09, -0.03, 0.18, 0.06, '#4fd06a'), a);
  }
}

// ---------- chef ----------
const POSES = { hold: [-1.15, 3.05, -1.15], toss: [-0.3, 3.5, -0.7], ready: [-1.05, 3.9, -0.9], swing: [-0.55, 3.35, 0], follow: [0.1, 4.3, -1.1] };
// One drawing per tool. The hand holds it at 0,0 and the business end is near x = 1.1.
const grip = (c, l = 0.7) => { shape(box(-0.5, -0.12, l + 0.5, 0.24, 0.1), c, 0.07); line('#ffffff80', 0.04, -0.38, -0.04, l - 0.1, -0.04); };
const TOOLART = {
  spoon() { const p = () => { g.moveTo(-0.5, -0.09); g.lineTo(0.62, -0.08); g.quadraticCurveTo(0.8, -0.36, 1.16, -0.36); g.quadraticCurveTo(1.56, -0.32, 1.56, 0); g.quadraticCurveTo(1.56, 0.32, 1.16, 0.36); g.quadraticCurveTo(0.8, 0.36, 0.62, 0.08); g.lineTo(-0.5, 0.09); g.closePath(); }; shape(p, '#d9924a', 0.07); inside(p, () => { g.fillStyle = '#a8622a'; g.beginPath(); g.ellipse(1.16, 0.02, 0.27, 0.22, 0, 0, TAU); g.fill(); line('#ffd8a0', 0.045, -0.4, -0.03, 0.6, -0.02); line('#8a4a1c', 0.03, -0.4, 0.05, 0.6, 0.04); }); },
  spatula() { grip('#1c8a4c', 0.55); const p = poly(0.55, -0.1, 0.8, -0.34, 1.6, -0.38, 1.6, 0.38, 0.8, 0.34, 0.55, 0.1); shape(p, STEEL, 0.07, false); for (const y of [-0.17, 0, 0.17]) { g.fillStyle = INK; g.beginPath(); g.roundRect(0.92, y - 0.04, 0.5, 0.08, 0.04); g.fill(); } line('#fff', 0.04, 0.85, -0.28, 1.5, -0.31); },
  ladle() { line(INK, 0.24, -0.5, 0, 0.85, 0); line('#c9d3da', 0.12, -0.5, 0, 0.85, 0); shape(box(-0.5, -0.12, 0.6, 0.24, 0.1), '#2f7fd6', 0.06, false); shape(oval(1.16, 0, 0.45, 0.42), STEEL, 0.08); shape(oval(1.18, 0, 0.3, 0.27), SAUCE, 0.05, false); line('#ff9a7a', 0.05, 1.05, -0.1, 1.22, -0.14); },
  pin() { line(INK, 0.3, -0.5, 0, 1.75, 0); line(RED, 0.17, -0.5, 0, 1.75, 0); const p = box(0.32, -0.29, 1.15, 0.58, 0.12); shape(p, '#e8b070', 0.08, false); inside(p, () => { dots(0.3, 0, 1.2, 0.3, '#9a5a24', (u, v) => v, 0.1); line('#fff0d0', 0.06, 0.42, -0.17, 1.35, -0.17); }); },
  skillet() { grip('#7a3616', 0.65); shape(oval(1.14, 0, 0.52), '#ffc22e', 0.09); shape(oval(1.14, 0, 0.37), '#e09a14', 0.04, false); inside(oval(1.14, 0, 0.37), () => dots(0.8, 0, 0.7, 0.4, '#8a4a0c', (u, v) => v, 0.1)); g.strokeStyle = '#fff6c2'; g.lineWidth = 0.06; g.beginPath(); g.arc(1.14, 0, 0.44, 3.5, 4.7); g.stroke(); },
};
const toolArt = id => sprite(`tool${id}`, -0.75, -0.7, 2.7, 1.4, TOOLART[id]);
function toolPicture(cv, id, dpr) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  cv.width = w * dpr; cv.height = h * dpr;
  on(cv.getContext('2d'), () => { const k = Math.min(w / 2.6, h / 1.4); g.scale(dpr, dpr); g.translate(w / 2, h / 2); g.rotate(-0.12); g.scale(k, k); g.translate(-0.58, 0); toolArt(id); });
}
function chef(pose, since, mood, now, toolId, who) {
  let p = pose;
  if (p === 'toss' && since > 0.16) p = 'ready';
  if (p === 'swing' && since > 0.12) p = 'follow';
  const [hx, hy, ang] = POSES[p], x = -2.3, bob = Math.sin(now * 2.4) * 0.025, lean = p === 'follow' ? 0.25 : p === 'ready' ? -0.12 : 0;
  at(x + lean, bob, () => sprite(`cast-${who}-${mood}`, -1.9, -8, 3.6, 8.1, () => cast.figure(who, mood)));
  const sx = x + 0.8 + lean, sy = -3.42 + bob, ex = (sx + hx) / 2 + 0.05, ey = (sy - hy) / 2 + 0.5;
  cast.reach(who, sx, sy, ex, ey, hx, -hy);
  at(hx, -hy, () => toolArt(toolId), ang); cast.fist(CAST.find(c => c.id === who), hx, -hy, ang);
  if (p === 'swing' || (p === 'follow' && since < 0.25)) for (const [r, w, c] of [[1.9, 0.3, PAPER], [2.2, 0.14, YEL], [1.62, 0.12, RED]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(-1.1, -3.4, r, -0.9, 0.4); g.stroke(); }
}
// A poster of one chef. big shows the waist up with a tool in hand; small is head and shoulders.
function portrait(cv, id, dpr, big, toolId = 'spoon', mood = 'cool') {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  cv.width = w * dpr; cv.height = h * dpr;
  on(cv.getContext('2d'), () => {
    const c = CAST.find(k => k.id === id), tall = big ? 6.6 : 4.5, k = h / tall, vw = w / k, foot = big ? -1.2 : -3.2, top = foot - tall, x0 = -vw / 2;
    g.scale(k * dpr, k * dpr); g.translate(vw / 2, tall - foot - 0.02);
    rect(x0, top, vw, tall + 0.1, c.sky[0]); g.fillStyle = c.sky[1]; // comic sunburst
    for (let i = 0; i < 14; i++) { const q = i / 14 * TAU, r = vw + tall; g.beginPath(); poly(0, -4.8, Math.cos(q) * r, -4.8 + Math.sin(q) * r, Math.cos(q + 0.224) * r, -4.8 + Math.sin(q + 0.224) * r)(); g.fill(); }
    dots(x0, foot - 2.6, vw, 2.7, INK, (u, v) => v * 0.75, 0.24);
    if (big && vw > 8) { at(x0 + 1.75, foot - 0.5, saucePot, -0.06, 1.05); at(-x0 - 1.5, foot - 0.5, () => pasta(0), 0.05, 1); }
    const ox = big ? -0.35 : -0.05; at(ox, 0, () => cast.figure(id, mood));
    if (big) { cast.reach(id, ox + 0.8, -3.42, ox + 1.5, -2.35, ox + 1.75, -3.6); at(ox + 1.75, -3.6, () => toolArt(toolId), -1.15); cast.fist(c, ox + 1.75, -3.6, -0.5); }
  });
}
function burst(r, squash, fill, n = 11) { shape(() => { for (let i = 0; i < n * 2; i++) { const k = i % 2 ? r * 0.66 : r, a = i / n / 2 * TAU; g.lineTo(Math.cos(a) * k, Math.sin(a) * k * squash); } g.closePath(); }, fill, 0.1); }

// ---------- how-to-play panels ----------
function finger(x, y) { at(x, y, () => {
  g.strokeStyle = YEL; g.lineWidth = 0.1; for (const r of [0.4, 0.65]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  shape(() => { g.moveTo(-0.2, 0.1); g.quadraticCurveTo(0, -0.25, 0.2, 0.1); g.lineTo(0.2, 0.75); g.lineTo(0.75, 0.95); g.quadraticCurveTo(0.95, 1.1, 0.8, 1.9); g.lineTo(-0.25, 1.9); g.lineTo(-0.65, 1.15); g.quadraticCurveTo(-0.6, 0.8, -0.2, 1.05); g.closePath(); }, PAPER, 0.08);
}); }
function panel(cv, n, dpr) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  cv.width = w * dpr; cv.height = h * dpr;
  on(cv.getContext('2d'), () => {
    const wide = n === 3, k = wide ? w / 17.6 : Math.min(w / 5.4, h / 5.6), vw = w / k, vh = h / k;
    g.scale(k * dpr, k * dpr); rect(0, 0, vw, vh, [0, '#1c7a44', '#c4301f', '#c9781a'][n]);
    dots(0, 0, vw, vh, [0, '#3ecf6a', '#ff8a3a', '#ffc21f'][n], (u, v) => 1 - v * 1.2, 0.26);
    const floor = vh - (wide ? 1.75 : 0.5); g.translate(0, floor); counter(-9, -8, 9); at(0, 0, () => { rect(0, 0, vw, 0.6, '#e0a050'); rect(0, 0, vw, 0.12, '#ffd896'); rect(0, -0.07, vw, 0.1, INK); rect(0, 0.56, vw, 2, '#33201f'); });
    if (!wide) {
      const x = vw * 0.38; at(x, 0, saucePot);
      if (n === 1) { for (const d of [-0.32, 0, 0.32]) line(d ? PAPER : YEL, 0.11, x + d, -2.85, x + d * 1.3, -3.35); at(x, -4.05, () => ball(false), -0.3); }
      else { at(x + 0.25, -3.5, () => burst(1.2, 0.9, YEL)); at(x - 1.15, -3.5, () => { toolArt('spoon'); cast.fist(CAST[0], 0, 0, 0); }); at(x + 0.65, -3.5, () => ball(false), 0.4); for (const d of [0.35, 0.95]) line(PAPER, 0.08, x + d, -4.4, x + d, -4.9); }
      finger(vw - 1.05, -2);
    } else {
      item({ kind: 'towels', x: 0.45, w: 1.9, look: 0 }, 0); item({ kind: 'pasta', x: 3.2, w: 2.5, look: 0 }, 0); item({ kind: 'sauce', x: 6.7, w: 2.9, look: 0 }, 0);
      item({ kind: 'plates', x: 10.65, w: 1.2, look: 0, shape: 0 }, 0); item({ kind: 'pot', x: 13, w: 1.7, look: 0 }, 0); item({ kind: 'pan', x: 15, w: 1.9, look: 0 }, 0);
      for (const x of [2.8, 6.25, 10, 12.4]) line(PAPER, 0.09, x, -vh, x, 2);
      for (const [x, s, c] of [[1.4, 'Farther', '#7ff0a0'], [4.5, 'Higher', '#7ff0a0'], [8.15, 'Slide', '#7ff0a0'], [11.2, 'Smash', YEL], [15, 'Stop', '#ff9a8a']]) text(s, x, 1.18, 0.86, c, 'Bangers', 0.1);
    }
  });
}

return { PLACES, INK, RED, GREEN, YEL, PAPER, SAUCE, shape, text, burst, at, wall, counter, item, chef, saucePot, ball, panel, toolPicture, portrait, PLATES,
  use(ctx) { g = ctx; }, scale(p) { p = Math.max(40, Math.min(100, p)); if (p !== ppf) { ppf = p; sprites.clear(); } }, clear() { sprites.clear(); } };
})();
