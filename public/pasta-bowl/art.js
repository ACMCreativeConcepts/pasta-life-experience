// The bowl, seen from above. Units: the plate is 205 across the radius, food sits inside 150. Middle is 0,0.
const Art = (() => {
const INK = '#1c0f14', TAU = Math.PI * 2;
let g = null;
const on = (ctx, fn) => { const old = g; g = ctx; g.save(); try { fn(); } finally { g.restore(); g = old; } };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const dark = (c, k = 0.3) => mix(c, '#2a0a10', k), light = (c, k = 0.4) => mix(c, '#ffffff', k);

// ---------- marks ----------
const at = (x, y, rot, fn, sc = 1) => { g.save(); g.translate(x, y); g.rotate(rot); if (sc !== 1) g.scale(sc, sc); fn(); g.restore(); };
function shape(path, fill, lw = 3) { g.beginPath(); path(); g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke(); } }
const oval = (x, y, a, b = a, r = 0) => () => { g.moveTo(x + a * Math.cos(r), y + a * Math.sin(r)); g.ellipse(x, y, a, b, r, 0, TAU); };
const box = (x, y, w, h, r = 3) => () => g.roundRect(x, y, w, h, r);
const poly = (...p) => () => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 8) g.bezierCurveTo(...p.slice(2)); else for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const inside = (path, fn) => { g.save(); g.beginPath(); path(); g.clip(); fn(); g.restore(); };
const dot = (x, y, r, c, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.fill(); };
const blob = (r, n, wob, R) => { // a smooth, uneven round
  const p = Array.from({ length: n }, (_, i) => { const a = (i + (R() - 0.5) * 0.5) / n * TAU, k = r * (1 - wob + R() * wob * 2); return [Math.cos(a) * k, Math.sin(a) * k]; }), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return () => { g.moveTo(...mid(p[n - 1], p[0])); for (let i = 0; i < n; i++) g.quadraticCurveTo(...p[i], ...mid(p[i], p[(i + 1) % n])); g.closePath(); };
};

// ---------- sauces ----------
// c color, coat how much it colors the pasta, pool how thick it sits, ladle a spoonful on top, bits [color, how many, size]
const SAUCES = {
  a: { c: '#d8301c', coat: 0.42, pool: 1, ladle: '#cf2a18', bits: [['#3f9a48', 16, 3], ['#ff8a5a', 14, 4]] },
  b: { c: '#5c9a2c', coat: 0.5, pool: 0.8, ladle: '#4c8a24', bits: [['#2f6418', 46, 3], ['#e8dc9a', 18, 3]] },
  c: { c: '#b9d088', coat: 0.55, pool: 1, ladle: '#cfe0a0', bits: [['#4c8a24', 40, 3]] },
  d: { c: '#fff0cc', coat: 0.6, pool: 1, ladle: '#fff6de', bits: [['#5a4a3a', 16, 1.6], ['#4c9a48', 10, 3]] },
  e: { c: '#e2b36a', coat: 0.6, pool: 1, ladle: '#eac27e', bits: [['#6a3014', 40, 2.4], ['#c4401c', 14, 2.6]] },
  f: { c: '#fff0a8', coat: 0.6, pool: 1, ladle: '#fff5c0', bits: [['#ffd21f', 26, 3.2], ['#4c9a48', 8, 3]] },
  g: { c: '#ffb52e', coat: 0.75, pool: 1, ladle: '#ffc24a', bits: [['#ffe08a', 14, 5]] },
  h: { c: '#dde452', coat: 0.24, pool: 0.35, oil: 0.5, bits: [['#fff6dc', 30, 4.4], ['#e6bd62', 10, 3.2], ['#5cab4a', 14, 3]] },
  i: { c: '#e3d45a', coat: 0.08, pool: 0.35, oil: 0.24, bits: [] },
  j: { c: '#ffe27a', coat: 0.24, pool: 0.5, gloss: 1, pat: 1, bits: [] },
  k: { c: '#ff9468', coat: 0.6, pool: 1, ladle: '#ffa27a', bits: [['#d8301c', 16, 3], ['#4c9a48', 12, 3]] },
  l: { c: '#fff0b0', coat: 0.2, pool: 0.5, eggs: 1, bits: [['#5a4a3a', 12, 1.5], ['#4c9a48', 10, 2.6]] },
  m: { c: '#d8301c', coat: 0.42, pool: 1, ladle: '#cf2a18', swirl: '#9ed05a', bits: [['#c8f08a', 22, 3]] },
  n: { c: '#b0502a', coat: 0.45, pool: 1, ladle: '#d8301c', swirl: '#5c9a2c', bits: [['#3f7a20', 34, 3]] },
  o: { c: '#f08a4a', coat: 0.62, pool: 1, ladle: '#f59a5e', bits: [['#8a2410', 38, 2.4]] },
};
function oilPool(s, R) { // see-through, with a bright rim and floating beads
  const p = blob(146, 13, 0.05, R); g.globalAlpha = s.oil; shape(p, s.c, 0); g.globalAlpha = 0.8; g.beginPath(); p(); g.strokeStyle = dark(s.c, 0.22); g.lineWidth = 2.4; g.stroke(); g.globalAlpha = 1;
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (const [r, a, b, w] of [[134, 3.5, 4.5, 6], [134, 4.65, 4.8, 6], [130, 0.4, 1, 4]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, a, b); g.stroke(); }
}
function beads(s, R) {
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + R(), d = 22 + Math.sqrt(i / 26) * 108, r = 4 + R() * R() * 12, x = Math.cos(a) * d, y = Math.sin(a) * d; g.globalAlpha = Math.min(0.6, s.oil + 0.12); dot(x, y, r, s.c); g.globalAlpha = 0.85; g.strokeStyle = dark(s.c, 0.25); g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalAlpha = 1; dot(x - r * 0.35, y - r * 0.38, r * 0.3, '#ffffff'); }
}
function curds(R) { // billowy, glossy eggs: one soft heap plus a few loose bits
  const heap = (cx, cy, size, n) => {
    const puffs = [[0, 0, size * 0.62, 0]]; for (let k = 0; k < n; k++) { const a = k / n * TAU + R() * 0.45, d = size * (0.56 + R() * 0.2); puffs.push([Math.cos(a) * d * 1.08, Math.sin(a) * d * 0.94, size * (0.2 + R() * 0.2), a]); }
    const all = grow => { g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + r + grow, y); g.arc(x, y, r + grow, 0, TAU); } g.fill(); };
    at(cx, cy, 0, () => {
      g.fillStyle = '#7a4a0c'; all(2.6); g.fillStyle = '#ffdb5e'; all(0);
      g.save(); g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.clip();
      const lump = (x, y, r) => at(x, y, R() * 0.8 - 0.4, () => { // shade under it, light on top, a fold that never closes
        dot(r * 0.1, r * 0.24, r * 1.04, '#f3b02e', r * 0.86); dot(0, 0, r, R() < 0.5 ? '#ffe175' : '#ffe88f', r * 0.82); dot(-r * 0.24, -r * 0.3, r * 0.5, '#fff4ba', r * 0.27);
        const q = 0.1 + R() * 0.5; g.strokeStyle = '#c07f12'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, r, r * 0.82, 0, q, q + 1.5 + R() * 0.9); g.stroke();
      });
      const many = size > 40, m = many ? n * 3 : 3, lumps = []; for (let k = 0; k < m; k++) { const a = k * 2.4 + R(), d = size * (many ? 0.86 : 0.6) * Math.sqrt(1 - k / m); lumps.push([Math.cos(a) * d, Math.sin(a) * d, size * (many ? 0.13 + R() * R() * 0.27 : 0.42)]); }
      for (const l of lumps) lump(...l);
      g.restore();
    });
  };
  heap(0, 0, 88, 10); heap(-86, 58, 17, 5); heap(88, -52, 15, 5); heap(74, 74, 13, 5);
}
function saucePool(s, R) {
  if (s.oil) return oilPool(s, R);
  const thin = s.pool < 0.6, p = blob(146, 13, 0.05, R); g.globalAlpha = thin ? 0.55 : 1; shape(p, s.c, 0); g.globalAlpha = 1; g.beginPath(); p(); g.strokeStyle = dark(s.c, thin ? 0.25 : 0.5); g.lineWidth = 3; g.stroke();
  g.strokeStyle = light(s.c, 0.55); g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 135, 3.6, 4.5); g.stroke();
}
function sauceTop(s, R) {
  if (s.ladle) { // one loose spoonful with a few runs off it, no hard edge
    const heavy = s.coat < 0.52, size = heavy ? 66 : 50, p = blob(size, 9, 0.24, R), edge = dark(s.ladle, 0.32);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + R() * 0.6, d = size * (0.95 + R() * 0.5); at(Math.cos(a) * d, Math.sin(a) * d, a, () => shape(blob(heavy ? 19 : 14, 6, 0.25, R), s.ladle, 0), 1); }
    shape(p, s.ladle, 0); g.strokeStyle = edge; g.lineWidth = 2.4; g.globalAlpha = 0.65; for (const q of [0.3, 2.5, 4.4]) { g.beginPath(); g.arc(0, 0, size * (0.55 + q * 0.06), q, q + 1); g.stroke(); } g.globalAlpha = 0.7;
    for (const [x, y, w] of [[-20, -26, 17], [22, 10, 11], [-8, 30, 9]]) at(x, y, -0.4, () => dot(0, 0, w, light(s.ladle, 0.4), w * 0.3)); g.globalAlpha = 1;
  }
  if (s.swirl) { for (const w of [9, 5.5]) { g.strokeStyle = w > 6 ? dark(s.swirl, 0.55) : s.swirl; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 70; i++) { const a = i * 0.2, r = 8 + i * 1.35; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } }
  if (s.eggs) curds(R);
  if (s.oil) beads(s, R);
  if (s.pat) at(6, -8, 0.4, () => { shape(box(-19, -15, 38, 30, 6), '#ffe88a', 3); shape(box(-19, -15, 38, 9, 4), '#fff6c4', 0); });
  for (const [c, n, r] of s.bits) for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * (s.eggs ? 84 : 122); at(Math.cos(a) * d, Math.sin(a) * d, R() * 6, () => { if (r > 2) dot(0, 0, r + 1, INK, r * 0.62 + 1); dot(0, 0, r, c, r * 0.62); }); }
  if (s.gloss) for (let i = 0; i < 26; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 116; at(Math.cos(a) * d, Math.sin(a) * d, R() * 6, () => line('#ffffffc8', 3, -6, 0, 5, -1)); }
}

// ---------- pasta ----------
function strands(R, n, w, colors, draw, reach = 142, ribbon = false) { // a twirled nest of long noodles
  for (let i = 0; i < n; i++) {
    const d = Math.sqrt(R()) * reach * 0.62, a = R() * TAU, r = (ribbon ? 34 : 24) + R() * (reach - (ribbon ? 34 : 24) - d), cx = Math.cos(a) * d, cy = Math.sin(a) * d, q = R() * TAU, len = ribbon ? 2 + R() * 1.6 : 1 + R() * 1.9, c = colors[Math.floor(R() * colors.length)], flat = 0.7 + R() * 0.3;
    // ribbon noodles are cut square at the ends; side slides a line toward one edge
    const arc = (col, lw, side = 0, past = 0) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = ribbon ? 'butt' : 'round'; g.beginPath(); g.ellipse(cx, cy, r + side, r * flat + side, a, q - past / r, q + len + past / r); g.stroke(); };
    arc(dark(c, 0.78), w + 3.4, 0, ribbon ? 2 : 0); arc(c, w); draw(arc, c, w);
  }
}
const shineLine = (arc, c, w) => { g.save(); g.translate(-w * 0.14, -w * 0.18); arc(light(c, 0.55), w * 0.28); g.restore(); };
function pile(R, n, draw, reach = 122, size = 1.3) { // short pasta, heaped: outside pieces first
  const spots = Array.from({ length: n }, (_, i) => { const k = Math.sqrt(1 - i / n), a = i * 2.39996 + R() * 0.5; return [Math.cos(a) * k * reach, Math.sin(a) * k * reach, R() * TAU, i]; });
  for (const [x, y, r, i] of spots) at(x, y, r, () => draw(i, R), size);
}
const SHAPES = {
  tortellini(c, i) { // a filled round folded into a ring: wide flap behind, plump belly in front, small dark hole
    const deep = mix(c, '#7a3c10', 0.24), ink = (w, f) => { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };
    const tone = (n, f, r = 0.95) => { for (let k = 0; k < n; k++) for (let m = 0; m < 3; m++) { const [x, y, a] = f(k / (n - 1)), q = m * 2 + 1.5; dot(x - Math.cos(a) * q, y - Math.sin(a) * q, r * (1 - m * 0.26), mix(c, '#5a3010', 0.72)); } };
    if (i % 2) g.scale(1, -1);
    if ((i + Math.floor(i / 3)) % 3 === 2) { // seen from the front, with the flap standing up in a point
      const flap = () => { g.moveTo(-23, 4); g.bezierCurveTo(-20, -8, -9, -13, -1, -25); g.bezierCurveTo(8, -15, 19, -9, 24, 3); g.bezierCurveTo(20, 15, 9, 20, 0, 20); g.bezierCurveTo(-10, 20, -20, 15, -23, 4); g.closePath(); };
      shape(flap, deep, 3); inside(flap, () => { g.beginPath(); g.ellipse(0, -3, 17, 17, 0, 0, TAU); g.fillStyle = c; g.fill(); line(light(c, 0.55), 2, -9, -10, -1, -20); });
      const belly = () => { g.moveTo(-15, 7); g.bezierCurveTo(-16, -4, -8, -9.5, 0, -9.5); g.bezierCurveTo(9, -9.5, 16.5, -3, 15.5, 6); g.bezierCurveTo(14.5, 13, 8, 15, 1, 14); g.bezierCurveTo(-6, 13, -13, 14, -15, 7); g.closePath(); };
      shape(belly, light(c, 0.12), 2.1);
      inside(belly, () => { tone(11, t => { const a = -0.35 + t * 1.75; return [0.5 + Math.cos(a) * 15.4, 2.6 + Math.sin(a) * 12, a]; }); g.strokeStyle = light(c, 0.8); g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 4, 9.6, 3.7, 4.8); g.stroke(); });
      ink(1.5, () => { g.moveTo(-12, 11.5); g.quadraticCurveTo(-3, 6.8, 6, 9.2); }); shape(() => { g.moveTo(-8, 15); g.quadraticCurveTo(1, 13.4, 9.5, 14.8); g.quadraticCurveTo(1, 18.6, -8, 15); g.closePath(); }, dark(c, 0.84), 1);
      ink(1.5, () => { g.moveTo(-21, 3); g.quadraticCurveTo(-17, 1.5, -14, 4); g.moveTo(22, 2.5); g.quadraticCurveTo(18, 1, 15, 4); }); return;
    }
    const out = () => { g.moveTo(-24, 1); g.bezierCurveTo(-24, -12, -11, -21, 3, -21.5); g.bezierCurveTo(15, -22.5, 24.5, -10, 24.5, 1); g.bezierCurveTo(24.5, 12, 17, 20.5, 6, 21); g.bezierCurveTo(-4, 22, -11, 20, -16, 15.5); g.bezierCurveTo(-21, 13, -24, 8, -24, 1); g.closePath(); };
    const belly = () => { g.moveTo(-19.5, 6.5); g.bezierCurveTo(-21.5, -6, -13, -14.5, -1, -14.5); g.bezierCurveTo(11, -14.5, 18, -6, 17.5, 2); g.bezierCurveTo(17, 11, 9, 17.5, -1, 18); g.bezierCurveTo(-8, 18.5, -13, 18, -16, 15.5); g.bezierCurveTo(-19, 13, -20.5, 10, -19.5, 6.5); g.closePath(); };
    shape(out, deep, 3); inside(out, () => { line(c, 3.4, -20.5, -4, -16, -16, -4, -19, 5, -18.6); tone(8, t => { const a = -0.75 + t * 1.45; return [Math.cos(a) * 24 + 0.5, Math.sin(a) * 21, a]; }); });
    shape(belly, c, 2.1); inside(belly, () => {
      tone(13, t => { const a = -0.55 + t * 2; return [-1 + Math.cos(a) * 18.5, 1.8 + Math.sin(a) * 16.4, a]; });
      g.strokeStyle = light(c, 0.8); g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath(); g.arc(-2, 2.5, 12.8, 3.75, 4.85); g.stroke(); g.beginPath(); g.arc(-2, 2.5, 12.8, 5.12, 5.3); g.stroke();
    });
    // the hole, its thick upper lip, and the front fold wrapping across below it
    const lip = () => { g.moveTo(-13.5, 4.8); g.bezierCurveTo(-14, -1.8, -4, -2.6, 1.4, 2); g.bezierCurveTo(4.4, 4.6, 4.8, 7, 3.6, 9.4); g.quadraticCurveTo(-5, 5.6, -13.5, 4.8); g.closePath(); };
    shape(lip, deep, 1.9); inside(lip, () => { for (let k = 0; k < 8; k++) dot(-9.5 + k * 1.75, 0.5 + Math.pow(k / 7, 2) * 3.6, 0.7, dark(c, 0.7)); dot(-4.4, 5.9, 7.6, dark(c, 0.84), 2.5); }); ink(1.9, lip);
    ink(1.9, () => { g.moveTo(-19.5, 6.6); g.bezierCurveTo(-12, 4.4, -4, 5.4, 4.2, 9.6); });
    ink(1.6, () => { g.moveTo(7, 0.4); g.quadraticCurveTo(9.4, 6.6, 4.2, 9.6); g.moveTo(-8, 13.6); g.quadraticCurveTo(-1, 17.4, 6, 16.6); });
    line(light(c, 0.55), 1.8, -15, 8.4, -7, 8.6);
  },
  cavatappi(c) { // a smooth, fat, hollow tube twisted like a corkscrew
    const W = 13.5, end = 4.45, pt = t => [t * 6 - 2.3 * Math.sin(2 * t), 11 * Math.sin(t)], way = t => { const [a, b] = pt(t - 0.01), [x, y] = pt(t + 0.01); return Math.atan2(y - b, x - a); };
    const run = (a, b, col, w, side = 0) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k <= 16; k++) { const t = a + (b - a) * k / 16, [x, y] = pt(t), q = way(t); g.lineTo(x - Math.sin(q) * side, y + Math.cos(q) * side); } g.stroke(); };
    const part = (a, b, i) => { run(a - (i === 1 ? 0.3 : 0), b + (i ? 0 : 0.3), INK, W + 5.4); run(a - 0.16, b + 0.16, c, W); run(a - 0.16, b + 0.16, dark(c, 0.16), 2.4, W * 0.38); run(a + 0.3, b - 0.3, light(c, 0.7), 2.2, -W * 0.24); };
    const H = Math.PI / 2; for (const [a, b, i] of [[-end, -H, 0], [H, end, 1], [-H, H, 2]]) part(a, b, i); // the middle twist crosses in front
    for (const e of [-end, end]) at(...pt(e), way(e), () => { shape(oval(0, 0, 4.6, W / 2 + 1.2), light(c, 0.25), 2.6); shape(oval(0, 0, 2.3, W / 2 - 2), dark(c, 0.72), 0); });
  },
  fusilli(c) { // plump twists with warm folds and flared tips
    const warm = mix(c, '#d98a2e', 0.5);
    const tip = d => at(d * 23, 0, d < 0 ? Math.PI : 0, () => { const p = () => { g.moveTo(-8, -9); g.quadraticCurveTo(5, -13, 15, -15); g.quadraticCurveTo(16, -5, 9, 0); g.quadraticCurveTo(12, 3, 13, 9); g.quadraticCurveTo(3, 12, -8, 9); g.closePath(); }; shape(p, warm, 2.4); inside(p, () => dot(13, -10, 11, c, 6)); g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); });
    tip(-1); tip(1);
    for (let k = -1.5; k <= 1.5; k++) at(k * 12.6, 0, 0, () => {
      const p = () => { g.moveTo(-10, 10.5); g.bezierCurveTo(-13, 3, -3, -2, -1, -9); g.bezierCurveTo(1, -15, 11, -15, 11.5, -9); g.bezierCurveTo(12, -2, 3, 2, 1.5, 9); g.bezierCurveTo(-1, 15, -8, 15, -10, 10.5); g.closePath(); };
      g.save(); g.scale(1.22, 1); shape(p, c, 2.6); inside(p, () => { line(warm, 6, -9, 11, -10, 3, 0, -1, 0, -10); line(light(c, 0.6), 3, 0, 8, 2, 1, 8.5, -3, 8, -9.5); }); g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.restore();
    });
  },
  ziti(c) { // a smooth, straight tube cut square, no ridges
    const p = box(-27, -9.5, 54, 19, 2); shape(p, c); inside(p, () => { g.globalAlpha = 0.8; line(dark(c, 0.2), 6, -27, 8, 27, 8); g.globalAlpha = 1; line(light(c, 0.75), 4, -21, -4, 14, -4); }); g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    shape(oval(26, 0, 5.4, 9.5), c, 2.6); shape(oval(26.5, 0, 2.9, 6.3), dark(c, 0.7), 0);
  },
  penne(c) {
    const p = poly(-25, -8.5, 17, -8.5, 25, 8.5, -17, 8.5); shape(p, c); inside(p, () => { dot(0, 8, 26, dark(c, 0.2), 4); for (const y of [-4, 0, 4]) line(dark(c, 0.28), 1.3, -24, y, 24, y); line(light(c, 0.7), 2.6, -18, -5.6, 12, -5.6); }); g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); shape(oval(21, 0, 3, 8.2, -0.42), dark(c, 0.6), 2);
  },
  bowtie(c) {
    const p = () => { g.moveTo(-3, -5); g.quadraticCurveTo(-12, -9, -23, -16); for (let k = 0; k < 8; k++) g.lineTo(k % 2 ? -23 : -20.5, -12 + k * 4); g.lineTo(-23, 16); g.quadraticCurveTo(-12, 9, -3, 5); g.lineTo(3, 5); g.quadraticCurveTo(12, 9, 23, 16); for (let k = 0; k < 8; k++) g.lineTo(k % 2 ? 23 : 20.5, 12 - k * 4); g.lineTo(23, -16); g.quadraticCurveTo(12, -9, 3, -5); g.closePath(); };
    shape(p, c, 2.6); for (const s of [-1, 1]) { line(dark(c, 0.28), 1.8, s * 6, -1, s * 16, -6); line(dark(c, 0.28), 1.8, s * 6, 1, s * 16, 6); line(light(c, 0.65), 2.6, s * 11, -8, s * 18, -11); } shape(oval(0, 0, 5, 7), light(c, 0.2), 2.2);
  },
};
const WHEAT = '#f8d27c';
const long = { // width, colors, extra mark
  a: [96, 8, [WHEAT, '#ffde92'], shineLine], b: [96, 8, ['#7fae48', '#93c05a'], shineLine],
  c: [74, 11, ['#d6ec9a', '#c4e07e'], (arc, c, w) => { g.save(); g.translate(w * 0.3, w * 0.3); arc('#3f8a34', 2.6); g.restore(); shineLine(arc, c, w); }],
  e: [92, 9.5, [WHEAT, '#ffdf98'], shineLine], f: [46, 17.5, ['#f7d183', '#ffe3a4', '#fbda92'], (arc, c, w) => { arc(dark(c, 0.16), 1.6, w * 0.3); arc(light(c, 0.4), 1.8, -w * 0.3); }, true],
};
const short = { d: [25, 'tortellini', ['#fbd873', '#e8553a', '#9cc04e']], g: [36, 'cavatappi', ['#fbd070']], h: [46, 'penne', ['#f3d79c']], i: [42, 'bowtie', ['#fad581']],
  j: [36, 'fusilli', ['#fbd57c', '#ffdf98']], k: [42, 'ziti', ['#f9d88c', '#ffe2a0']] };
const ALL = [...'abcdefghijk'];
// top: just the few pieces that poke out through the sauce
const NOODLES = Object.fromEntries(ALL.map(k => [k, (R, t, top) => {
  if (long[k]) { const [n, w, c, draw, ribbon] = long[k]; strands(R, top ? Math.round(n * 0.13) : n, w, c.map(t), draw, top ? 78 : 142, ribbon); }
  else { const [n, f, c] = short[k]; pile(R, top ? (k === 'd' ? 4 : 5) : n, i => SHAPES[f](t(c[i % c.length]), i, R), top ? 58 : 122, k === 'd' ? 1.72 : 1.25); }
}]));

// ---------- toppings ----------
// n how many, r room each one needs, z drawing order, draw(i, R). ring sets a few pieces round the bowl.
const cube = (c, s) => { shape(box(-s, -s, s * 2, s * 2, 2.5), c, 2.4); g.globalAlpha = 0.75; dot(-s * 0.3, -s * 0.4, s * 0.45, light(c, 0.6), s * 0.24); g.globalAlpha = 1; };
const leaf = (c, l) => { shape(() => { g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.8, l, 0); g.quadraticCurveTo(0, l * 0.8, -l, 0); g.closePath(); }, c, 2); line(dark(c, 0.3), 1.4, -l * 0.7, 0, l * 0.7, 0); };
function meatball(c, spots, herb) { // one big one, sauced
  return (i, R) => { const p = blob(31, 16, 0.035, R); shape(p, c, 4); inside(p, () => { g.globalAlpha = 0.55; dot(8, 12, 28, dark(c, 0.45), 24); g.globalAlpha = 1; dot(-4, -4, 24, c, 22); for (let k = 0; k < 16; k++) { const a = R() * TAU, d = Math.sqrt(R()) * 26; dot(Math.cos(a) * d, Math.sin(a) * d, 2 + R() * 2.6, spots[k % spots.length]); } for (let k = 0; k < 7; k++) { const a = R() * TAU, d = Math.sqrt(R()) * 24; at(Math.cos(a) * d, Math.sin(a) * d, R() * 6, () => dot(0, 0, 3.4, herb, 1.6)); } g.globalAlpha = 0.75; dot(-11, -14, 8, '#fff2dc', 4); g.globalAlpha = 1; }); g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); };
}
const TOP = {
  a: { n: 30, r: 8, z: 4, draw(i, R) { i % 5 < 2 ? cube('#ec3b2a', 5) : i % 5 === 2 ? cube('#fff4ee', 4) : i % 5 === 3 ? leaf('#46a64c', 7) : cube('#c8518a', 3.6); } },
  b: { n: 17, r: 14, z: 4, draw(i) { const c = ['#ee3524', '#ffcf1f', '#ff8a1f'][i % 3]; line(INK, 12.5, -17, 5, -9, -8, 9, -8, 17, 5); line(c, 7.5, -17, 5, -9, -8, 9, -8, 17, 5); line(light(c, 0.6), 2, -11, -3, -5, -8, 5, -8, 10, -4); } },
  c: { n: 11, r: 15, z: 4, draw(i) { const r = 13 + (i % 3) * 3, arc = (c, w, q) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(0, 6, q, 3.4, 6.1); g.stroke(); }; arc(INK, 10, r); arc('#a8327a', 5.6, r); arc('#f4c4e2', 2.2, r - 1.6); } },
  d: { n: 13, r: 11, z: 5, draw(i, R) { shape(blob(8.5, 9, 0.08, R), '#e01f12', 2.8); shape(oval(0.5, 0.5, 4.6, 4), '#a80f0a', 1.6); dot(-1, 0, 1.4, '#ffe08a'); dot(2.4, 1.6, 1.4, '#ffe08a'); dot(-4, -5, 2.4, '#ffb8a0', 1.3); } },
  e: { n: 44, r: 6.5, z: 4, draw(i) { const p = () => { g.moveTo(-5.5, 1); g.quadraticCurveTo(-5, -6, 1, -5.5); g.quadraticCurveTo(6.5, -4.5, 5.5, 1); g.quadraticCurveTo(3, 6, -1, 5.5); g.quadraticCurveTo(-5, 5, -5.5, 1); }; shape(p, i % 4 === 3 ? '#e89a1a' : '#ffd02a', 2.2); dot(-1, -2, 2, '#fff3a8', 1.3); if (i % 4 === 0) line('#7a3a10', 2, 1, 2, 3.6, 0.5); } },
  f: { n: 18, r: 9, z: 5, draw() { const p = () => { g.moveTo(-8, 3); g.quadraticCurveTo(-6, -7, 2, -6); g.quadraticCurveTo(10, -4, 8, 1); g.quadraticCurveTo(3, 0, 0, 4); g.quadraticCurveTo(-4, 7, -8, 3); g.closePath(); }; shape(p, '#fff3d2', 2.4); line('#d99a3a', 1.8, -5, 3, -2, 4, 2, 0, 5, -0.5); } },
  g: { n: 10, r: 17, z: 5, draw() { shape(oval(0, 0, 15.5, 14.5), '#2c9a2e', 3); shape(oval(0, 0, 10.6, 9.8), '#a6db52', 0); for (const a of [0.4, 2.5, 4.6]) { at(0, 0, a, () => { dot(5.6, 0, 3.4, '#4c8a1f', 4.2); dot(5, -1.8, 1.7, '#fff6cc', 1.4); dot(5.4, 2, 1.7, '#fff6cc', 1.4); }); line('#e6f8b4', 2.4, 0, 0, Math.cos(a + 1.05) * 8.4, Math.sin(a + 1.05) * 8.4); } line('#ffffffa8', 2.2, -11.5, -6, -8, -10); } },
  h: { n: 13, r: 14, z: 4, draw(i) { // little round ones, some whole and some cut in half
    const c = ['#e8321f', '#ffb81f', '#7d2c40', '#f2702a', '#c9d23a'][i % 5]; shape(oval(0, 0, 12.5, 12), c, 2.8);
    if (i % 3 === 1) { dot(3, 4, 7.5, dark(c, 0.14), 6); dot(-4.5, -5, 3.6, '#ffffffc8', 2.4); for (const a of [0, 1.26, 2.51, 3.77, 5.03]) line('#3f8a34', 2.4, 1, -1, 1 + Math.cos(a) * 5, -1 + Math.sin(a) * 5); }
    else { shape(oval(0, 0, 9.6, 9.2), light(c, 0.34), 0); for (const a of [0.5, 2.6, 4.7]) at(0, 0, a, () => { dot(5, 0, 3.3, light(c, 0.05), 4); dot(4.6, -1.7, 1.4, '#fff3c0', 1); dot(5.4, 1.6, 1.4, '#fff3c0', 1); }); dot(0, 0, 1.8, light(c, 0.6)); line('#ffffffb0', 2, -9.6, -4.5, -6.5, -8.4); }
  } },
  i: { n: 13, r: 19, z: 6, draw(i) { const c = i % 2 ? '#3f9a3c' : '#55b048', p = () => { g.moveTo(-23, 0); g.quadraticCurveTo(-13, -3, -10, -8); g.quadraticCurveTo(-6, -11, -4, -5); g.quadraticCurveTo(0, -13, 6, -12); g.quadraticCurveTo(7, -8, 9, -8); g.quadraticCurveTo(20, -9, 22, 0); g.quadraticCurveTo(20, 9, 9, 8); g.quadraticCurveTo(7, 8, 6, 12); g.quadraticCurveTo(0, 13, -4, 5); g.quadraticCurveTo(-6, 11, -10, 8); g.quadraticCurveTo(-13, 3, -23, 0); g.closePath(); }; shape(p, c, 2.6); line('#c8ec9a', 2, -20, 0, 17, 0); for (const x of [-6, 3, 10]) { line('#c8ec9a', 1.2, x, 0, x + 4, -5); line('#c8ec9a', 1.2, x, 0, x + 4, 5); } } },
  j: { n: 10, r: 18, z: 5, draw(i, R) { line(INK, 11, -19, 0, 0, 0); line('#8fc85a', 6, -19, 0, 0, 0); line('#d0f09a', 1.8, -17, -1.4, -4, -1.4); for (const [x, y, r] of [[2, -8, 7], [2, 8, 7], [12, -5, 7.4], [12, 6, 7], [7, 0, 8]]) shape(oval(x, y, r), '#2f7a30', 2.4); for (let k = 0; k < 15; k++) dot(1 + R() * 15, -11 + R() * 22, 1.6, k % 2 ? '#6fb84a' : '#1f5a24'); } },
  k: { n: 10, r: 19, z: 4, draw() { const p = () => { g.moveTo(-18, 1); g.bezierCurveTo(-18, -20, 18, -20, 18, 1); g.quadraticCurveTo(12, 7, 6, 2); g.lineTo(6.5, 14); g.quadraticCurveTo(0, 18, -6.5, 14); g.lineTo(-6, 2); g.quadraticCurveTo(-12, 7, -18, 1); g.closePath(); }; shape(p, '#e8cda4', 3); g.strokeStyle = '#a8743f'; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -2); g.bezierCurveTo(-13, -15.5, 13, -15.5, 14, -2); g.stroke(); for (const x of [-10, -6, 6, 10]) line('#8a5a34', 1.7, x, 1, x * 0.7, -4); line('#fff3dc', 2, -2, 2, -2, 12); } },
  l: { n: 13, r: 14, slim: 1, z: 5, draw(i, R) { // thin dried slivers: dark rolled rim, bright wrinkled middle, a few seeds
    const c = ['#a81f16', '#8f1812', '#b52a18'][i % 3], b = 5 + R() * 4, h = 6 + R() * 1.6;
    const sliver = (l, w) => () => { g.moveTo(-l, 1); g.bezierCurveTo(-l * 0.75, -b - w * 1.1, -l * 0.2, -b * 0.7 - w * 0.8, l * 0.1, -b - w * 0.75); g.bezierCurveTo(l * 0.5, -b - w * 1.15, l * 0.95, -w * 0.5, l, 2); g.bezierCurveTo(l * 0.8, w * 0.95, l * 0.4, -b * 0.7 + w * 0.7, 0, -b * 0.8 + w); g.bezierCurveTo(-l * 0.4, -b * 0.7 + w * 0.75, -l * 0.8, w, -l, 1); g.closePath(); };
    g.save(); g.translate(0, 4); if (i % 2) g.scale(1, -1); const p = sliver(20, h); shape(p, c, 2.6);
    const m = sliver(15.5, h * 0.56); shape(m, '#e2502c', 0); inside(m, () => { for (const x of [-9, -3, 4, 10]) line('#a81f16', 1.5, x, -b - 6, x + 1.5, -b * 0.4 + 3); });
    for (const x of [-6.5, 0.5, 7]) dot(x, -b * 0.85, 1.5, '#ffd98a', 1.1); line('#ff9a7ac0', 1.6, -14, -b * 0.75 - 1, -10, -b - h * 0.5); g.restore();
  } },
  m: { n: 60, r: 6, z: 2, draw(i) { const s = i % 2 ? 1 : -1; line('#b89a6a', 7, -11, s * 2, -4, -s * 4, 4, s * 4, 11, -s * 2); line('#fffbee', 4.4, -11, s * 2, -4, -s * 4, 4, s * 4, 11, -s * 2); } },
  n: { n: 4, r: 30, z: 7, draw(i, R) { shape(blob(25, 10, 0.1, R), '#fffaf0', 3.4); g.strokeStyle = '#d8ccb8'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 24; k++) { const a = k * 0.42, r = 18 - k * 0.68; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); for (let k = 0; k < 11; k++) { const a = R() * TAU, d = R() * 18; at(Math.cos(a) * d, Math.sin(a) * d, R() * 6, () => dot(0, 0, 2.8, '#4c9a48', 1.4)); } } },
  o: { n: 1, r: 44, z: 6, size: 1.3, draw: meatball('#9a4c26', ['#6a2c12', '#c87a44', '#7a3618'], '#5fc05a') },
  p: { n: 1, r: 44, z: 6, size: 1.3, draw: meatball('#b0823c', ['#6a7a2a', '#e0b45a', '#c4602a'], '#3f8a34') },
  q: { n: 11, r: 21, z: 6.4, draw(i, R) { // pulled chicken: a torn chunk with tapered wisps and golden roasted edges
    const shred = (x, y, turn, l, w, b, c, brown) => at(x, y, turn, () => {
      const up = [], dn = []; for (let k = 0; k <= 10; k++) { const t = k / 10, mid = Math.sin(t * Math.PI) * b + Math.sin(t * 5 + l) * 1.6, h = w * Math.pow(Math.sin(Math.PI * (0.04 + t * 0.92)), 0.6) * (0.85 + R() * 0.3); up.push([-l + t * l * 2, mid - h]); dn.unshift([-l + t * l * 2, mid + h]); }
      const p = () => { [...up, ...dn].forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](...q)); g.closePath(); }; shape(p, c, 2.2);
      inside(p, () => { if (brown) line('#c9873f', w * 0.9, -l, w * 0.9, -l * 0.3, b + w * 0.9, l * 0.3, b + w * 0.9, l, w * 0.9); for (let f = -0.5; f < 0.7; f += w > 6 ? 0.36 : 0.6) line('#d3a062', 1.1, -l * 0.8, w * f, -l * 0.3, b + w * f, l * 0.3, b + w * f, l * 0.75, w * f); line('#fffaf0', 1.5, -l * 0.55, b * 0.7 - w * 0.6, -l * 0.1, b - w * 0.65, l * 0.1, b - w * 0.65, l * 0.4, b * 0.8 - w * 0.6); });
    });
    const tones = ['#f8dfb4', '#fdeccb', '#f1cf9a'], tone = () => tones[Math.floor(R() * 3)], turn = () => (R() - 0.5) * 1.3;
    for (let k = 0; k < 3; k++) shred((R() - 0.5) * 16, (R() - 0.5) * 20, turn(), 19 + R() * 8, 3.2 + R() * 1.4, (R() - 0.5) * 16, tone(), k === 0);
    shred(0, 0, turn() * 0.5, 20 + R() * 4, 8.5 + R() * 2, (R() - 0.5) * 8, tone(), true);
    for (let k = 0; k < 3; k++) shred((R() - 0.5) * 18, (k - 1) * 8 + (R() - 0.5) * 6, turn(), 12 + R() * 9, 2.8 + R() * 1.6, (R() - 0.5) * 13, tone(), k === 1);
  } },
  r: { n: 1, r: 60, z: 6.4, size: 1.12, draw() { // a square-cut fillet, seared on top, silver skin showing along one side
    const skin = box(-55, -21, 110, 52, 7), p = box(-55, -30, 110, 51, 7); shape(skin, '#5d6670', 4);
    inside(skin, () => { line('#aeb8c0', 4, -52, 25.5, 52, 25.5); for (const x of [-44, -29, -8, 12, 21, 43]) line('#7b858e', 2, x, 25, x + 5, 25); });
    shape(p, '#ff8f62', 4);
    inside(p, () => {
      for (let k = -3; k < 5; k++) { const x = k * 18 - 12; line('#ffd3b6', 3.6, x - 9, -32, x + 6, -5, x + 6, -4, x - 9, 23); }
      g.globalAlpha = 0.5; line('#b3481c', 7, -56, 20, 56, 20); line('#b3481c', 5, 54, -30, 54, 22); g.globalAlpha = 0.6; for (const x of [-30, 2, 34]) line('#a8421c', 5, x - 8, -31, x + 8, 22); g.globalAlpha = 1; line('#fff0e0', 4, -46, -23, -22, -23);
    });
    g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); for (const [x, y] of [[-18, -8], [10, 4], [24, -15], [-36, 6]]) at(x, y, x, () => leaf('#46a64c', 6));
  } },
  s: { n: 5, r: 34, z: 6.4, ring: 96, draw() { for (const [c, w] of [[INK, 27], ['#ff9a6a', 20.5]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 19, 0.75, 4.9); g.stroke(); } for (let k = 0; k < 5; k++) { const a = 1.15 + k * 0.78; line('#e0603a', 2.6, Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a + 0.12) * 28, Math.sin(a + 0.12) * 28); } g.strokeStyle = '#ffe4d0'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 23, 2.2, 4.3); g.stroke(); at(5, -20, 0.1, () => { shape(poly(0, -5, 18, -15, 20, -4), '#f0502c', 2.6); shape(poly(0, 3, 20, -2, 19, 10), '#ff6a3a', 2.6); }); for (const [x, y] of [[-17, 6], [-10, 16], [-14, -10]]) dot(x, y, 2.4, '#a8421c', 1.6); } },
  t: { n: 40, r: 8.5, z: 4, draw(i, R) { shape(blob(8, 8, 0.2, R), ['#9a4c26', '#8a4020', '#b0602f'][i % 3], 2.6); dot(-2, -3, 2.6, '#dc9460', 1.5); dot(2, 2, 1.6, '#5a2410'); } },
  u: { n: 40, r: 7, z: 6, draw(i, R) { const c = i % 3 ? '#a8281c' : '#7a1810'; shape(poly(-7, -3 - R() * 2, 5, -5, 7, 2 + R() * 2, -4, 5), c, 2.4); line('#ffc4a0', 1.8, -4, 0, 4, -1); } },
  v: { n: 20, r: 17, z: 5, draw(i, R) { const c = ['#8a4426', '#a35a34', '#74371e'][i % 3]; for (const [y, l] of [[-6, 20], [6, 21], [0, 25]]) { const a = R() * 6 - 3, b = R() * 6 - 3, q = [-l, y + a, -l * 0.3, y - 5 + b, l * 0.3, y + 5 + a, l, y + b], k = mix(c, '#d08a5a', R() * 0.35); line(INK, 8, ...q); line(k, 4.8, ...q); line(light(k, 0.35), 1.3, ...q); } line('#5a2410', 1.6, -12, -3, 10, -2); } },
  // garnishes: top means they lie over everything else, and never push a topping aside
  w: { n: 54, r: 6, z: 8, top: 1, draw(i, R) { // chopped parsley: tiny ragged leaf bits
    const c = ['#2f8f33', '#48ad42', '#237a2b'][i % 3], s = 0.8 + R() * 0.45; g.scale(s, s);
    if (i % 6 === 5) { line(INK, 4.6, -6, 1, 6, -1); line('#8fce62', 2.4, -6, 1, 6, -1); return; }
    shape(() => { g.moveTo(-7, 1); g.quadraticCurveTo(-6, -5, -2.5, -3); g.quadraticCurveTo(-1, -8, 2, -4); g.quadraticCurveTo(7, -6, 6, -0.5); g.quadraticCurveTo(8, 4, 3, 3.5); g.quadraticCurveTo(1, 7, -2, 3.5); g.quadraticCurveTo(-6, 5, -7, 1); g.closePath(); }, c, 1.8); line('#b8e88a', 1.1, -4, 0.5, 3.5, -0.5);
  } },
  x: { n: 21, r: 15, slim: 1, z: 8.2, top: 1, icon: [7, 20, 0.95], draw(i, R) { // basil chiffonade: long thin ribbons of leaf that curl and twist
    const c = ['#2f9440', '#43ad4c', '#237d36'][i % 3], a0 = (R() - 0.5) * 1.2, bend = (R() < 0.5 ? -1 : 1) * (1.6 + R() * 1.5), L = 46 + R() * 18, w = 2.7 + R() * 0.8, mid = []; let x = 0, y = 0, a = a0 - bend / 2;
    for (let k = 0; k <= 16; k++) { mid.push([x, y, a]); a += bend / 16 * (k > 10 ? -0.7 : 1.35); x += Math.cos(a) * L / 16; y += Math.sin(a) * L / 16; }
    const cx = mid.reduce((n, m) => n + m[0], 0) / 17, cy = mid.reduce((n, m) => n + m[1], 0) / 17, side = s => mid.map(([x, y, a], k) => { const h = s * w * Math.min(1, 0.35 + Math.min(k, 16 - k) * 0.3) * (0.72 + 0.28 * Math.cos(k * 0.75 + i)); return [x - cx - Math.sin(a) * h, y - cy + Math.cos(a) * h]; }), up = side(-1), dn = side(1);
    const band = (f, t) => () => { [...up.slice(f, t + 1), ...dn.slice(f, t + 1).reverse()].forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](...q)); g.closePath(); };
    shape(band(0, 16), c, 3.4); g.fillStyle = c; g.beginPath(); band(0, 16)(); g.fill(); const f = 4 + i % 5; g.fillStyle = '#a4dc80'; g.beginPath(); band(f, f + 4)(); g.fill();
    g.strokeStyle = '#d2f3ae'; g.lineWidth = 0.9; g.beginPath(); up.slice(1, f).forEach(([x, y], k) => g.lineTo(x * 0.65 + dn[k + 1][0] * 0.35, y * 0.65 + dn[k + 1][1] * 0.35)); g.stroke();
  } },
  y: { n: 720, r: 2, z: 8.4, top: 1, reach: 118, heap: 1, draw(i, R) { // grated Parmesan: a dusting of fine specks, thickest in the middle
    const q = 1 + R() * 1.25, f = 0.7 + R() * 0.3; dot(0.4, 0.6, q + 0.55, '#a88448', q * f + 0.55); dot(0, 0, q, ['#fffbe8', '#fff3c8', '#ffeaae'][i % 3], q * f);
  } },
  z: { n: 1, r: 46, z: 9, top: 1, spot: [104, -92, 0.25], draw() { // toasted lemon wheel, resting on the edge of the bowl
    shape(oval(0, 0, 45), '#ffd21f', 4); g.globalAlpha = 0.6; for (const [a, l] of [[0.3, 0.8], [2.2, 0.6], [3.9, 1]]) { g.strokeStyle = '#a8561a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 41, a, a + l); g.stroke(); } g.globalAlpha = 1;
    dot(0, 0, 38, '#fff6d8');
    for (let k = 0; k < 9; k++) at(0, 0, k / 9 * TAU, () => { const p = () => { g.moveTo(5, 0); g.lineTo(30, -9.6); g.quadraticCurveTo(36, 0, 30, 9.6); g.closePath(); }; shape(p, k % 3 === 1 ? '#f5b52c' : '#ffd84a', 0); inside(p, () => { g.globalAlpha = 0.75; line('#9c4a16', k % 2 ? 7 : 4.5, 34, -9, 34, 9); g.globalAlpha = 0.4; dot(26, k % 2 ? 4 : -4, 6, '#b8601c', 4); g.globalAlpha = 1; line('#fff3b0', 1.6, 12, -1.5, 23, -4); }); g.beginPath(); p(); g.strokeStyle = '#c98a1c'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); });
    dot(0, 0, 3.4, '#fff6d8'); g.save(); g.beginPath(); g.arc(0, 0, 37, 0, TAU); g.clip(); g.globalAlpha = 0.5; for (const x of [-20, 2, 24]) line('#6e2f0e', 4.5, x - 9, -40, x + 9, 40); g.restore();
  } },
};
// Where every piece goes. Each new topping finds the emptiest spots, so nothing already in the bowl moves.
function place(tops) {
  const out = [];
  for (const c of tops) {
    const t = TOP[c], R = rng(c.charCodeAt(0) * 7919 + 11), turn = R() * TAU;
    if (t.heap) { for (let i = 0; i < t.n; i++) { const a = R() * TAU, d = t.reach * Math.pow(R(), 0.85); out.push({ c, i, top: 1, heap: 1, r: t.r, z: t.z, x: Math.cos(a) * d, y: Math.sin(a) * d, rot: R() * TAU, seed: (R() * 1e9) | 0 }); } continue; }
    if (t.spot) { out.push({ c, i: 0, top: t.top, r: t.r, z: t.z, x: t.spot[0], y: t.spot[1], rot: t.spot[2], seed: 1 }); continue; }
    for (let i = 0; i < t.n; i++) {
      let best = null, score = -1e9; const reach = t.reach || Math.max(18, 138 - t.r * 0.9);
      for (let k = 0; k < (t.n > 25 ? 7 : 16); k++) {
        const a = t.ring ? turn + i / t.n * TAU : R() * TAU, d = t.ring || Math.sqrt(R()) * reach, x = Math.cos(a) * d, y = Math.sin(a) * d; let near = 1e9;
        for (const o of out) { if (o.top !== t.top || o.heap) continue; const q = Math.hypot(o.x - x, o.y - y) - (o.c === c ? (o.r + t.r) * 1.3 : (o.r + t.r) * (Math.max(o.r, t.r) > 28 ? 0.95 : 0.55)); if (q < near) near = q; }
        if (Math.min(near, 14) - d * 0.03 > score) { score = Math.min(near, 14) - d * 0.03; best = { x, y, a }; }
        if (t.ring) break;
      }
      out.push({ c, i, top: t.top, r: t.r, z: t.z, x: best.x, y: best.y, rot: t.ring ? best.a + Math.PI : c === 'r' ? -0.35 : R() * TAU, seed: (R() * 1e9) | 0 });
    }
  }
  return out.sort((p, q) => p.z - q.z);
}
function piece(p, drop = 1) { // drop runs from 0 (in the air) to 1 (landed)
  const t = TOP[p.c], size = (t.size || 1) * (1 + (1 - drop) * 0.7);
  if (!t.heap) { g.save(); g.globalAlpha = 0.28 * drop; at(p.x + 4 + (1 - drop) * 20, p.y + 6 + (1 - drop) * 30, 0, () => dot(0, 0, p.r * (t.slim ? 0.65 : p.r > 25 ? 0.8 : 1), '#2a0808', p.r * (t.slim ? 0.5 : 0.8))); g.restore(); }
  g.save(); g.globalAlpha = Math.min(1, drop * 3); at(p.x, p.y - (1 - drop) * 70, p.rot, () => t.draw(p.i, rng(p.seed)), size); g.restore();
}

// ---------- plate and table ----------
function plate() {
  g.save(); g.globalAlpha = 0.35; dot(9, 14, 209, '#1c0508'); g.restore();
  shape(oval(0, 0, 205), '#fffdf8', 5); g.strokeStyle = '#e4dcd2'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 197, 0.1, 1.9); g.stroke();
  
  shape(oval(0, 0, 171), '#ece4da', 2.6); shape(oval(3, 5, 163), '#fffaf4', 0);
}
function table(w, h) { // one of the painted tables, spray paint and all. Origin is the middle.
  const R = rng(7), s = Math.max(w, h) / 440; g.fillStyle = '#ffc21f'; g.fillRect(-w / 2, -h / 2, w, h); g.save(); g.scale(s, s);
  shape(() => { g.moveTo(-260, -40); g.bezierCurveTo(-160, -130, -110, -250, 20, -260); g.lineTo(-260, -260); g.closePath(); }, '#e02a1e', 6);
  shape(() => { g.moveTo(260, 20); g.bezierCurveTo(150, 90, 120, 180, 10, 260); g.lineTo(260, 260); g.closePath(); }, '#fff6e4', 6);
  shape(() => { g.moveTo(-260, 120); g.bezierCurveTo(-190, 110, -170, 190, -90, 260); g.lineTo(-260, 260); g.closePath(); }, '#3ecf6a', 6);
  for (const [x, y, r, c] of [[196, -190, 34, '#e02a1e'], [-196, 186, 18, '#fff6e4'], [176, 196, 22, '#ff8a1f']]) { dot(x, y, r, c); for (let i = 0; i < 26; i++) { const a = R() * TAU, d = r * (1.05 + R() * 0.9); dot(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.4 + R() * 2.4, c); } }
  g.fillStyle = '#1c0f1430'; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const q = (x + y) / 34; g.beginPath(); g.arc(60 + x * 13 + (y % 2) * 6.5, -215 + y * 11.5, 4.4 * (1 - q) * (x / 16), 0, TAU); g.fill(); }
  line('#fffdf0', 7, -214, -176, -190, -214, -168, -150, -146, -196); g.restore();
}

// ---------- the whole bowl ----------
const seedOf = b => (b.p || '?').charCodeAt(0) * 131 + 5;
function base(b) { // plate, sauce and pasta: the slow part, so callers keep a copy
  plate(); const s = SAUCES[b.s], tint = c => s ? mix(c, light(s.c, 0.12), s.coat * (b.p === 'd' ? 0.36 : short[b.p] ? 0.72 : 1)) : c; g.scale(1.07, 1.07);
  if (s) saucePool(s, rng(3));
  if (!b.p) { if (s) sauceTop(s, rng(9)); return; }
  NOODLES[b.p](rng(seedOf(b)), tint);
  if (s) { sauceTop({ ...s, bits: [], gloss: 0, pat: 0, eggs: 0, oil: 0 }, rng(9)); if (s.ladle) NOODLES[b.p](rng(seedOf(b) + 77), c => mix(c, s.c, Math.min(0.75, s.coat + 0.12) * (b.p === 'd' ? 0.5 : 1)), true); sauceTop({ ...s, ladle: '', swirl: '' }, rng(12)); }
}
const bases = new Map();
function baseImage(b, px) {
  const key = `${b.p}${b.s}${px}`; let c = bases.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = px; on(c.getContext('2d'), () => { g.scale(px / 440, px / 440); g.translate(220, 220); base(b); }); if (bases.size > 12) bases.delete(bases.keys().next().value); bases.set(key, c); }
  return c;
}
// Paints a bowl to fill w by h. falling is { topping letter: 0 to 1 } for toppings still dropping in.
function scene(ctx, w, h, b, { tableTop = true, falling = {}, places, dy = 0, size = 0.98 } = {}) {
  on(ctx, () => {
    g.translate(w / 2, h / 2); if (tableTop) table(w, h); g.translate(0, dy); const k = Math.min(w, h) / 440 * (tableTop ? size : 1), m = g.getTransform(), px = Math.ceil(440 * k * Math.hypot(m.a, m.b));
    g.scale(k, k); g.drawImage(baseImage(b, px), -220, -220, 440, 440); for (const p of places || place(b.t)) piece(p, falling[p.c] ?? 1);
  });
}
function fit(cv, dpr) { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return null; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); const c = cv.getContext('2d'); c.scale(dpr, dpr); return [c, w, h]; }
// Small picture of one ingredient for its button.
function icon(cv, kind, c, dpr) {
  const f = fit(cv, dpr); if (!f) return; const [ctx, w, h] = f;
  on(ctx, () => {
    g.translate(w / 2, h / 2); const k = Math.min(w, h) / 100; g.scale(k, k); const R = rng(c.charCodeAt(0) * 31);
    if (kind === 'p') { const n = short[c]?.slice(1); if (n) (c === 'g' ? [[-23, 0, -1.3], [23, 2, -1.8]] : c === 'j' ? [[-22, 0, -1.2], [23, 1, -1.9]] : [[-16, -17, -0.4], [18, -4, 0.5], [-9, 21, 0.1]]).forEach(([x, y, r], i) => at(x, y, r, () => SHAPES[n[0]](n[1][i % n[1].length], i, R), c === 'j' ? 1.06 : c === 'g' ? 1.18 : 1.08)); else if (c === 'f') { g.scale(0.34, 0.34); strands(rng(131 * 102 + 5), 40, 21, ['#f7d183', '#ffe3a4', '#fbda92'], long.f[3], 138, true); } else { g.scale(0.32, 0.32); NOODLES[c](R, x => x); } }
    if (kind === 's') { const z = SAUCES[c].eggs ? 0.42 : 0.3; g.scale(z, z); if (!SAUCES[c].eggs) saucePool({ ...SAUCES[c], pool: 1 }, rng(3)); sauceTop(SAUCES[c], rng(9)); }
    if (kind === 't') {
      if (TOP[c].heap) { for (let i = 0; i < 420; i++) { const a = R() * TAU, d = 41 * Math.pow(R(), 0.8); at(Math.cos(a) * d, Math.sin(a) * d * 0.8, R() * TAU, () => TOP[c].draw(i, R), 0.72); } return; }
      const t = TOP[c], n = Math.min(t.n, t.r > 40 ? 1 : t.r > 28 ? 1 : t.r > 16 ? 3 : t.r > 10 ? 5 : 11), z = n === 1 ? 40 / Math.min(t.r, 56) * (c === 's' ? 1 : 0.92) : t.r > 16 ? 1 : 1.12;
      if (t.icon) { for (let i = 0; i < t.icon[0]; i++) { const a = i * 2.4 + 0.6, d = t.icon[1] * Math.sqrt((i + 0.4) / t.icon[0]); at(Math.cos(a) * d, Math.sin(a) * d, a * 1.7, () => t.draw(i, R), t.icon[2]); } return; }
      for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.6, d = n === 1 ? 0 : (t.r > 16 ? 21 : 34) * Math.sqrt((i + 0.4) / n); at(Math.cos(a) * d, Math.sin(a) * d, n === 1 ? -0.2 : a * 1.7, () => t.draw(i, R), z); }
    }
  });
}
function text(s, x, y, size, color, { font = 'Bangers', outline = 0, align = 'center', max = 1e9 } = {}) {
  g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; const set = z => { g.font = `${font === 'Bangers' ? '' : '700 '}${z}px "${font}", Impact, sans-serif`; }; set(size); const w = g.measureText(s).width; if (w > max) { size *= max / w; set(size); }
  if (outline) { g.strokeStyle = INK; g.lineWidth = outline; g.strokeText(s, x, y); } g.fillStyle = color; g.fillText(s, x, y); return size;
}
function wrap(s, x, y, max, size, lh, color, font) { g.font = `700 ${size}px "${font}", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; let row = ''; for (const w of s.split(' ')) { if (row && g.measureText(row + ' ' + w).width > max) { g.fillText(row, x, y); y += lh; row = w; } else row = row ? row + ' ' + w : w; } g.fillText(row, x, y); return y + lh; }
// A picture to share: 1080 by 1350.
function poster(b, name, head, words) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  on(c.getContext('2d'), () => {
    g.save(); g.beginPath(); g.rect(0, 0, 1080, 930); g.clip(); scene(g, 1080, 930, b, { dy: 62, size: 0.88 }); g.restore();
    g.fillStyle = INK; g.fillRect(0, 920, 1080, 430); g.fillStyle = '#fff6e4'; g.fillRect(0, 912, 1080, 9);
    at(540, 84, -0.03, () => text(name, 0, 0, 132, '#ffd21f', { outline: 26, max: 980 }));
    text(head, 540, 984, 60, '#ffd21f', { max: 1000 }); let z = 48, rows = 9; while (rows * z * 1.16 > 222 && z > 24) { z -= 2; g.font = `700 ${z}px "Barlow Condensed", Impact, sans-serif`; rows = Math.ceil(g.measureText(words).width / 1000 * 1.06); }
    wrap(words, 540, 1050, 1000, z, z * 1.16, '#fff6e4', 'Barlow Condensed');
    text('Built at PastaLifeExperience.com. Taste it at Graffiti Pasta.', 540, 1302, 34, '#3ecf6a', { font: 'Barlow Condensed', max: 1000 });
  });
  return c;
}
return { scene, place, icon, fit, poster, TOP, SAUCES, NOODLES };
})();
