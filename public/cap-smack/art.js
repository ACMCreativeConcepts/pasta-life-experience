// Cap Smack art. 1 unit = 1 foot, up is negative. Anything detailed is painted once into a
// sprite and reused, so the look can be rich without slowing phones down.
const Art = (() => {
const INK = '#140f24', PINK = '#ff2f7d', TEAL = '#15d6cf', YEL = '#f4f52c', PAPER = '#fff8ea', SKIN = '#c97b4e', SKIN2 = '#a4573a';
const TAU = Math.PI * 2, P = 0.5; // P: the wall moves at half the speed of the bar
// [feet, message, sign]. Each landmark is on the wall where the cap passes it.
const PLACES = [[50, 'Past the bar crew', 'The bar crew'], [125, 'Reached the jukebox', 'Jukebox'], [225, 'Past the pool table', 'Pool table'], [350, 'By the photo booth', 'Photo booth'], [500, 'Out the front door', 'Exit'], [750, 'Halfway down the block', 'Taco truck']];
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
  if (ghost) for (const [dx, dy, c] of [[0.07, 0.05, PINK], [-0.06, -0.03, TEAL]]) at(dx, dy, () => { g.fillStyle = c; g.beginPath(); path(); g.fill(); });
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

// ---------- brands ----------
const logos = new Map();
for (const b of BRANDS) if (b.logo) { const im = new Image(); im.onload = () => { logos.set(b, im); sprites.clear(); }; im.src = b.logo; }
const signs = new Map();
for (const h of Object.values(ART)) { const im = new Image(); im.onload = () => { signs.set(h, im); sprites.clear(); }; im.src = h.image; }
const brandOf = look => BRANDS[Math.min(BRANDS.length - 1, Math.floor(look * BRANDS.length))];
function mark(kind, r, c) {
  g.fillStyle = c; g.beginPath();
  if (kind === 'moth') { for (const s of [-1, 1]) { g.moveTo(0, -r * 0.2); g.quadraticCurveTo(s * r * 0.9, -r * 1.1, s * r, -r * 0.1); g.quadraticCurveTo(s * r * 0.7, r * 0.3, s * r * 0.55, r * 0.8); g.lineTo(0, r * 0.35); } g.moveTo(r * 0.14, 0); g.ellipse(0, 0, r * 0.14, r * 0.6, 0, 0, TAU); }
  else if (kind === 'bolt') poly(-r * 0.1, -r, r * 0.6, -r, r * 0.15, -r * 0.2, r * 0.65, -r * 0.2, -r * 0.4, r, -r * 0.08, r * 0.1, -r * 0.6, r * 0.1)();
  else if (kind === 'crown') poly(-r, r * 0.6, -r, -r * 0.6, -r * 0.45, 0, 0, -r * 0.8, r * 0.45, 0, r, -r * 0.6, r, r * 0.6)();
  else { g.moveTo(-r, r * 0.2); g.quadraticCurveTo(-r * 0.5, -r * 0.9, 0, 0); g.quadraticCurveTo(r * 0.5, r * 0.8, r, -r * 0.2); g.lineTo(r, r * 0.5); g.quadraticCurveTo(r * 0.4, r * 1.2, 0, r * 0.6); g.quadraticCurveTo(-r * 0.5, 0, -r, r * 0.7); g.closePath(); }
  g.fill();
}
// The brand's label art, centred on 0,0 and fitted to w by h.
function label(b, w, h) {
  const im = logos.get(b);
  if (im) { const k = Math.min(w * 0.9 / im.width, h * 0.9 / im.height); g.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); return; }
  if (!b.name) { for (const y of [-0.4, 0.4]) rect(-w, h * y - 0.025, w * 2, 0.05, b.accent === b.label ? b.ink : b.accent); return; } // blank label
  const words = b.name.toUpperCase().split(' '), row = h * 0.27;
  at(0, -h * 0.3, () => mark(b.mark, Math.min(w * 0.2, h * 0.15), b.accent === b.label ? b.ink : b.accent));
  words.forEach((s, i) => fitText(s, 0, h * 0.03 + (i - (words.length - 1) / 2) * row + h * 0.03, w * 0.9, row * 1.1, b.ink));
  fitText(b.style.toUpperCase(), 0, h * 0.4, w * 0.8, h * 0.13, b.ink, 0, 'Barlow Condensed');
}
// Beer bottles are centred on x = 0 and stand on y = 0. Shapes: longneck, stubby, tall.
// [height, shoulder, neck base, half width]
const BEERS = [[2.46, 1.38, 1.95, 0.42], [1.96, 1.16, 1.55, 0.47], [2.96, 1.74, 2.35, 0.45]];
const glassPath = ([h, sh, nb, w]) => () => { g.moveTo(-w, -0.06); g.lineTo(-w, -sh); g.quadraticCurveTo(-w, -sh - 0.37, -0.16, -nb); g.lineTo(-0.15, -h); g.lineTo(0.15, -h); g.lineTo(0.16, -nb); g.quadraticCurveTo(w, -sh - 0.37, w, -sh); g.lineTo(w, -0.06); g.quadraticCurveTo(w - 0.02, 0, w - 0.12, 0); g.lineTo(-w + 0.12, 0); g.quadraticCurveTo(-w + 0.02, 0, -w, -0.06); g.closePath(); };
function bottle(b, capped, shapeNo = 0) {
  sprite(`beer${BRANDS.indexOf(b)}${capped}${shapeNo}`, -0.65, -3.35, 1.3, 3.45, () => {
    const dim = BEERS[shapeNo], [h, sh, nb, w] = dim, path = glassPath(dim), top = sh - 0.08, low = 0.24;
    shape(path, b.glass, 0.08);
    inside(path, () => {
      rect(-0.5, -sh - 0.22, 1, 0.25, '#ffffff30');
      dots(0, -h, 0.5, h, '#140f2490', u => u * 1.1, 0.1);
      rect(-0.17, -h + 0.14, 0.34, Math.min(0.3, h - nb - 0.2), b.accent);
      rect(-0.5, -top - 0.04, 1, top - low + 0.08, INK); rect(-0.5, -top, 1, top - low, b.label);
      at(0, -(top + low) / 2, () => label(b, w * 1.9, top - low));
      g.fillStyle = '#ffffffa0'; g.beginPath(); g.roundRect(-w + 0.07, -sh - 0.3, 0.07, sh + 0.15, 0.04); g.fill();
    });
    g.beginPath(); path(); g.strokeStyle = INK; g.lineWidth = 0.08; g.stroke();
    if (capped) shape(poly(-0.19, -h - 0.2, 0.19, -h - 0.2, 0.23, -h, -0.23, -h), b.accent, 0.06, false);
  });
}
const spiritOf = look => SPIRITS[Math.min(SPIRITS.length - 1, Math.floor(look * SPIRITS.length))];
function liquor(b) {
  sprite(`liquor${SPIRITS.indexOf(b)}`, -0.8, -3.1, 1.6, 3.25, () => {
    const sq = b.shape === 'square', w = sq ? 0.58 : 0.46, sh = sq ? 1.75 : 2.05;
    const path = () => { g.moveTo(-w, 0); g.lineTo(-w, -sh + 0.12); g.quadraticCurveTo(-w, -sh, -w + 0.15, -sh - 0.05); g.lineTo(-0.17, -sh - 0.25); g.lineTo(-0.17, -2.5); g.lineTo(0.17, -2.5); g.lineTo(0.17, -sh - 0.25); g.lineTo(w - 0.15, -sh - 0.05); g.quadraticCurveTo(w, -sh, w, -sh + 0.12); g.lineTo(w, 0); g.closePath(); };
    shape(path, sq ? '#f6d9a8' : b.glass, 0.09);
    inside(path, () => {
      if (sq) rect(-1, -1.5, 2, 1.6, b.glass);
      rect(-1, -0.14, 2, 0.2, '#ffffff70'); dots(0, -2.4, 0.7, 2.5, '#140f2480', u => u, 0.11);
      const t = sq ? 1.35 : 1.6; rect(-w + 0.06, -t, w * 2 - 0.12, t - 0.26, INK); rect(-w + 0.1, -t + 0.04, w * 2 - 0.2, t - 0.34, b.label);
      at(0, -(t + 0.26) / 2, () => label(b, w * 1.7, t - 0.4)); rect(-w + 0.03, -sh, 0.07, sh - 0.1, '#ffffffb0');
    });
    g.beginPath(); path(); g.strokeStyle = INK; g.lineWidth = 0.09; g.stroke();
    shape(box(-0.22, -2.88, 0.44, 0.42, 0.06), b.accent, 0.07, false);
  });
}
function shaker() { // two-piece steel tin
  sprite('shaker', -0.75, -2.35, 1.5, 2.5, () => {
    const small = poly(-0.3, -2.1, 0.3, -2.1, 0.4, -1.1, -0.4, -1.1), big = poly(-0.46, -1.35, 0.46, -1.35, 0.32, 0, -0.32, 0);
    for (const [p, c] of [[small, '#b9c6d6'], [big, '#dfe8f0']]) {
      shape(p, c, 0.09); inside(p, () => { dots(0.02, -2.2, 0.5, 2.3, '#4a4f7a', u => u * 1.1, 0.1); rect(-0.3, -2.1, 0.09, 2.1, '#ffffff'); rect(-0.14, -2.1, 0.04, 2.1, '#ffffffa0'); });
      g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 0.09; g.stroke();
    }
    shape(box(-0.5, -1.45, 1, 0.17, 0.07), '#f4f8fb', 0.06, false);
  });
}
function broken(b) {
  sprite(`broken${BRANDS.indexOf(b)}`, -0.8, -1.3, 2.9, 1.5, () => {
    shape(poly(-0.7, 0.1, 1.9, 0.1, 1.5, -0.06, -0.4, -0.06), '#ffd35a', 0.05, false);
    const p = poly(-0.42, 0, -0.42, -0.85, -0.24, -0.5, -0.08, -1.1, 0.1, -0.6, 0.25, -0.95, 0.42, -0.7, 0.42, 0);
    shape(p, b.glass); inside(p, () => { rect(-0.5, -0.5, 1, 0.34, b.label); dots(0, -1, 0.5, 1, '#140f2480', u => u, 0.1); });
    g.beginPath(); p(); g.strokeStyle = INK; g.lineWidth = 0.08; g.stroke();
    shape(poly(0.7, 0, 0.95, -0.35, 1.12, 0), b.glass, 0.05, false); shape(poly(1.3, 0, 1.4, -0.2, 1.6, 0), b.glass, 0.05, false);
  });
}
function capFace(b, side) {
  if (side) { sprite(`capside${BRANDS.indexOf(b)}`, -0.5, -0.35, 1, 0.7, () => { shape(poly(-0.26, -0.15, 0.26, -0.15, 0.36, 0.16, -0.36, 0.16), b.accent, 0.08); for (let i = -2; i < 3; i++) line(INK, 0.04, i * 0.13, 0.02, i * 0.145, 0.14); }); return; }
  sprite(`cap${BRANDS.indexOf(b)}`, -0.6, -0.6, 1.2, 1.2, () => {
    shape(() => { for (let i = 0; i <= 28; i++) { const r = i % 2 ? 0.43 : 0.35, a = i / 28 * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }, b.accent, 0.08);
    shape(oval(0, 0, 0.27), b.label === b.accent ? PAPER : b.label, 0.03, false); if (b.name) mark(b.mark, 0.18, b.ink);
    g.strokeStyle = '#ffffffc0'; g.lineWidth = 0.05; g.beginPath(); g.arc(0, 0, 0.31, 3.4, 4.5); g.stroke();
  });
}

// ---------- people ----------
const FOLK = [ // the cheering crew: every one of them is a bartender
  { skin: '#e0a47a', shirt: '#1d1233', hair: '#f28a2e', cut: 'beanie', wear: 'apron', gear: '#ff8a2a', hold: 'shaker' }, { skin: '#7a4630', shirt: '#fff8ea', hair: '#1a1024', cut: 'afro', wear: 'vest', gear: '#c2386b', hold: 'key' },
  { skin: '#b9764c', shirt: '#2d8f8a', hair: '#3a1d3f', cut: 'long', wear: 'apron', gear: '#241a4a', hold: 'bottle' }, { skin: '#f0bd95', shirt: '#fff8ea', hair: '#e8e2d0', cut: 'beard', wear: 'braces', gear: '#7b3fa0', hold: 'towel' },
  { skin: '#5d3626', shirt: '#d98324', hair: '#15d6cf', cut: 'mohawk', wear: 'apron', gear: '#1d1233', hold: 'key' }, { skin: '#d9966a', shirt: '#fff8ea', hair: '#8c1f3f', cut: 'bun', wear: 'vest', gear: '#2f4fa8', hold: 'shaker' },
];
function prop(kind) { // what they wave in the air
  if (kind === 'shaker') at(0, 0.55, shaker, 0.15, 0.62);
  if (kind === 'bottle') at(0, 0.6, () => bottle(BRANDS[2], true, 1), -0.15, 0.62);
  if (kind === 'key') { shape(box(-0.13, -1.05, 0.26, 1.3, 0.12), '#e9f1f7', 0.07, false); shape(oval(0, -1.1, 0.27), '#e9f1f7', 0.07, false); shape(oval(0, -1.1, 0.12), INK, 0, false); }
  if (kind === 'towel') shape(() => { g.moveTo(-0.1, 0.2); g.quadraticCurveTo(-0.9, -0.5, -0.4, -1.2); g.lineTo(0.35, -1); g.quadraticCurveTo(-0.1, -0.5, 0.25, 0.1); g.closePath(); }, PAPER, 0.07, false);
}
function person(i, cheer) {
  const f = FOLK[i];
  sprite(`folk${i}${cheer}`, -2, -6.2, 4, 6.3, () => {
    if (f.cut === 'afro') shape(oval(0, -3.75, 0.98, 0.95), f.hair, 0.08, false);
    if (f.cut === 'long') shape(box(-0.72, -4.4, 1.44, 2.1, 0.6), f.hair, 0.08, false);
    if (f.cut === 'bun') shape(oval(0, -4.55, 0.35), f.hair, 0.08, false);
    if (cheer) for (const s of [-1, 1]) {
      if (s > 0) at(1.2, -4.75, () => prop(f.hold), 0.12);
      line(INK, 0.52, s * 0.9, -2.2, s * 1.35, -3.1, s * 1.15, -4.5); line(f.skin, 0.36, s * 1.35, -3.1, s * 1.15, -4.5); line(f.shirt, 0.36, s * 0.9, -2.2, s * 1.35, -3.1);
      shape(oval(s * 1.15, -4.55, 0.24), f.skin, 0.06, false);
    }
    const body = () => { g.moveTo(-1.2, 0.1); g.quadraticCurveTo(-1.3, -2.3, -0.75, -2.45); g.lineTo(0.75, -2.45); g.quadraticCurveTo(1.3, -2.3, 1.2, 0.1); g.closePath(); };
    shape(box(-0.24, -2.9, 0.48, 0.7), f.skin, 0.07, false); shape(body, f.shirt, 0.09);
    inside(body, () => {
      if (f.wear === 'apron') { line(INK, 0.24, -0.5, -1.7, -0.3, -2.5); line(INK, 0.24, 0.5, -1.7, 0.3, -2.5); line(f.gear, 0.12, -0.5, -1.7, -0.3, -2.5); line(f.gear, 0.12, 0.5, -1.7, 0.3, -2.5); shape(box(-0.72, -1.75, 1.44, 2, 0.1), f.gear, 0.07, false); shape(box(-0.32, -0.95, 0.64, 0.5, 0.05), '#ffffff30', 0.05, false); line(YEL, 0.07, -0.12, -0.95, -0.12, -1.2); }
      if (f.wear === 'vest') { for (const s of [-1, 1]) shape(poly(s * 1.4, 0.2, s * 1.4, -2.6, s * 0.42, -2.6, s * 0.06, -1.15, s * 0.06, 0.2), f.gear, 0.07, false); for (const y of [-0.85, -0.45]) shape(oval(0.2, y, 0.06), YEL, 0.03, false); }
      if (f.wear === 'braces') for (const s of [-1, 1]) { line(INK, 0.3, s * 0.55, 0.2, s * 0.45, -2.5); line(f.gear, 0.17, s * 0.55, 0.2, s * 0.45, -2.5); }
      dots(-0.2, -2.5, 1.5, 2.6, '#140f2488', u => u * 0.95, 0.16);
    });
    g.beginPath(); body(); g.strokeStyle = INK; g.lineWidth = 0.09; g.stroke();
    if (f.wear !== 'apron') { const c = f.wear === 'vest' ? INK : PINK; shape(poly(0, -2.35, -0.34, -2.56, -0.34, -2.14), c, 0.05, false); shape(poly(0, -2.35, 0.34, -2.56, 0.34, -2.14), c, 0.05, false); }
    else if (!cheer) shape(poly(0.55, -2.45, 0.95, -2.35, 0.98, -1.3, 0.6, -1.35), PAPER, 0.06, false); // bar towel
    const head = oval(0, -3.45, 0.6, 0.7); shape(head, f.skin, 0.08, false);
    inside(head, () => { g.fillStyle = '#5a1b4038'; g.beginPath(); g.ellipse(0.55, -3.3, 0.45, 0.8, 0, 0, TAU); g.fill(); });
    if (f.cut === 'beanie') { shape(() => { g.moveTo(-0.66, -3.7); g.quadraticCurveTo(-0.6, -4.5, 0, -4.5); g.quadraticCurveTo(0.6, -4.5, 0.66, -3.7); g.closePath(); }, f.hair, 0.08, false); shape(box(-0.72, -3.88, 1.44, 0.26, 0.08), PAPER, 0.07, false); }
    if (f.cut === 'beard') { shape(() => { g.moveTo(-0.6, -3.35); g.quadraticCurveTo(0, -3.1, 0.6, -3.35); g.quadraticCurveTo(0.6, -2.4, 0, -2.4); g.quadraticCurveTo(-0.6, -2.4, -0.6, -3.35); }, f.hair, 0.07, false); shape(() => { g.arc(0, -3.75, 0.62, Math.PI, 0); g.quadraticCurveTo(0, -4.05, -0.62, -3.75); }, f.hair, 0.07, false); }
    if (f.cut === 'mohawk') shape(poly(-0.3, -4, -0.42, -4.7, -0.1, -4.5, 0.05, -4.95, 0.2, -4.5, 0.5, -4.6, 0.32, -4), f.hair, 0.08, false);
    if (f.cut === 'long' || f.cut === 'bun' || f.cut === 'afro') shape(() => { g.moveTo(-0.62, -3.5); g.quadraticCurveTo(-0.6, -4.25, 0, -4.2); g.quadraticCurveTo(0.6, -4.25, 0.62, -3.5); g.quadraticCurveTo(0.35, -3.95, -0.1, -3.9); g.quadraticCurveTo(-0.5, -3.85, -0.62, -3.5); }, f.hair, 0.06, false);
    if (i === 1 || i === 4) { shape(box(-0.5, -3.65, 0.42, 0.28, 0.06), INK, 0.03, false); shape(box(0.08, -3.65, 0.42, 0.28, 0.06), INK, 0.03, false); line(INK, 0.06, -0.1, -3.55, 0.1, -3.55); line(TEAL, 0.05, -0.42, -3.58, -0.28, -3.58); line(TEAL, 0.05, 0.16, -3.58, 0.3, -3.58); }
    else { g.fillStyle = INK; g.beginPath(); oval(-0.23, -3.5, 0.07, 0.1)(); oval(0.23, -3.5, 0.07, 0.1)(); g.fill(); line(INK, 0.06, -0.36, -3.72, -0.13, -3.75); line(INK, 0.06, 0.13, -3.75, 0.36, -3.72); }
    if (cheer) shape(() => { g.moveTo(-0.26, -3.2); g.lineTo(0.26, -3.2); g.quadraticCurveTo(0.2, -2.88, 0, -2.88); g.quadraticCurveTo(-0.2, -2.88, -0.26, -3.2); }, '#7a1530', 0.05, false);
    else line(INK, 0.06, -0.16, -3.08, 0.05, -3.03, 0.2, -3.12);
  });
}

// ---------- wall ----------
const TILE = 25, TOP = 15;
const ROOMS = [['#2a1d5c', '#3a2878', '#5a3fb0'], ['#5a1748', '#75205c', '#b03380'], ['#0f4557', '#155c70', '#1e92a3'], ['#5c2030', '#7a2b3a', '#c04a48']];
function room(k) {
  const [base, brick, light] = ROOMS[k];
  sprite(`room${k}`, 0, -TOP, TILE, TOP + 0.5, () => {
    rect(0, -TOP, TILE, TOP + 1, base);
    for (let r = 0; r < 22; r++) for (let i = -1; i < 17; i++) if ((i * 7 + r * 5 + i * r) % 4) rect(i * 1.5625 + (r % 2) * 0.78, -TOP + r * 0.6, 1.47, 0.52, brick);
    for (const c of [6.25, 18.75]) dots(c - 6, -TOP, 12, 12, light, (u, v) => 1.05 - Math.hypot((u - 0.5) * 2, (v - 0.35) * 1.8) * 1.15, 0.26); // pools of light
    // spray paint
    const paint = [PINK, TEAL, YEL, '#ff8a2a'][k];
    g.globalAlpha = 0.5; g.strokeStyle = paint; g.lineCap = 'round'; g.lineWidth = 0.55; g.beginPath(); g.moveTo(1, -4.5); g.bezierCurveTo(5, -13, 8, -2, 12, -9); g.bezierCurveTo(15, -13, 19, -3, 24, -8); g.stroke();
    g.globalAlpha = 0.8; for (const [x, y, l] of [[4, -8.2, 1.8], [11.7, -8.6, 2.4], [16, -9.4, 1.3], [21.6, -6.6, 1.6]]) rect(x, y, 0.13, l, paint);
    dots(9, -10.5, 4, 4, paint, (u, v) => 0.7 - Math.hypot(u - 0.5, v - 0.5) * 1.5, 0.34); g.globalAlpha = 1;
    rect(0, -3, TILE, 3.5, '#24122f'); // panelling
    for (let i = 0; i < 10; i++) { shape(box(i * 2.5 + 0.25, -2.55, 2, 3, 0.08), '#3a1d44', 0.06, false); line('#6a3a70', 0.05, i * 2.5 + 0.35, -2.42, i * 2.5 + 2.1, -2.42); }
    rect(0, -3.15, TILE, 0.28, '#8a4b5c'); rect(0, -3.17, TILE, 0.06, INK); rect(0, -2.9, TILE, 0.06, INK);
    g.strokeStyle = INK; g.lineWidth = 0.07; g.beginPath(); // string lights
    for (let i = 0; i < 4; i++) { g.moveTo(i * 6.25, -13.4); g.quadraticCurveTo(i * 6.25 + 3.125, -10.6, i * 6.25 + 6.25, -13.4); } g.stroke();
    for (let i = 0; i < 4; i++) for (let n = 1; n < 6; n++) { const t = n / 6, y = -13.4 + 5.6 * t * (1 - t); shape(oval(i * 6.25 + t * 6.25, y + 0.2, 0.14, 0.19), [YEL, PINK, TEAL][n % 3], 0.04, false); }
  });
}
function street(k) {
  sprite(`street${k}`, 0, -TOP, TILE, TOP + 0.5, () => {
    const bands = ['#1b1450', '#33206e', '#5f2a86', '#a23586', '#ef5a7a'];
    bands.forEach((c, i) => rect(0, -TOP + i * 3, TILE, 3.1, c));
    bands.slice(1).forEach((c, i) => dots(0, -TOP + 1.6 + i * 3, TILE, 1.5, c, (u, v) => v, 0.26));
    let x = -0.5, n = k * 5;
    while (x < TILE) { const w = 2.4 + mod(n * 1.7, 2), h = 4 + mod(n * 2.9 + k, 6); rect(x, -h, w, h + 1, n % 2 ? '#2b1a5e' : '#231450'); for (let r = 0; r < h - 1.5; r += 0.9) for (let c = 0; c < 3; c++) if (mod(n * 3 + c * 5 + Math.round(r * 7), 4) < 2) rect(x + 0.35 + c * 0.7, -h + 0.5 + r, 0.35, 0.5, n % 3 ? '#ffd35a' : TEAL); x += w; n++; }
    rect(0, -1.6, TILE, 2.2, '#1a1038'); rect(0, -1.6, TILE, 0.12, '#6a3a90');
    for (const lx of [4, 16.5]) { rect(lx, -8, 0.22, 9, INK); line(INK, 0.22, lx + 0.1, -8, lx + 1.6, -8.4); shape(oval(lx + 1.6, -8.3, 0.45, 0.22), YEL, 0.07, false); g.fillStyle = '#fff8a828'; g.beginPath(); poly(lx + 1.2, -8.2, lx + 2, -8.2, lx + 4, 0, lx - 0.8, 0)(); g.fill(); }
  });
}
function ceiling() {
  sprite('ceiling', 0, -TOP - 12, TILE, 12.1, () => {
    const y = -TOP - 12; rect(0, y, TILE, 12.1, '#120b22'); rect(0, -TOP - 7, TILE, 7.1, '#21133f'); dots(0, y + 2, TILE, 3.2, '#21133f', (u, v) => v, 0.3);
    dots(0, -TOP - 3, TILE, 3, '#4b2a78', (u, v) => v * 0.9, 0.28);
    for (let i = 0; i < 5; i++) { rect(i * 5 + 0.4, y + 5, 0.9, 7, '#160d2c'); rect(i * 5 + 1.3, y + 5, 0.1, 7, '#5a3a8c'); }
    rect(0, -TOP - 4.6, TILE, 1.9, INK); rect(0, -TOP - 4.45, TILE, 1.6, '#6c6aa8'); rect(0, -TOP - 4.3, TILE, 0.25, '#b7b6e6'); dots(0, -TOP - 3.8, TILE, 0.95, '#2c2660', (u, v) => v, 0.2);
    for (let i = 0; i < 5; i++) { rect(i * 5 + 2.8, -TOP - 4.65, 0.35, 2, INK); rect(i * 5 + 2.88, -TOP - 4.5, 0.18, 1.7, '#8c8ac8'); }
    rect(0, -TOP - 1.1, TILE, 0.3, INK); rect(0, -TOP - 1.03, TILE, 0.14, TEAL); rect(0, -TOP - 0.25, TILE, 0.4, INK);
  });
}
function plaque(s, y) { const w = Math.max(3.4, s.length * 0.42 + 0.9); shape(box(-w / 2, y - 0.55, w, 1.1, 0.2), INK, 0.12); neonText(s, 0, y, w - 0.6, 0.8, YEL); }
const LAND = {
  50() { plaque('The bar crew', -8.2); },
  125() {
    shape(() => { g.moveTo(-1.9, 0.2); g.lineTo(-1.9, -4.6); g.arc(0, -4.6, 1.9, Math.PI, 0); g.lineTo(1.9, 0.2); g.closePath(); }, '#ff8a2a', 0.12);
    neon(PINK, (c, t) => { g.strokeStyle = c; g.lineWidth = 0.2 * t; g.beginPath(); g.moveTo(-1.55, 0); g.lineTo(-1.55, -4.6); g.arc(0, -4.6, 1.55, Math.PI, 0); g.lineTo(1.55, 0); g.stroke(); });
    shape(() => { g.moveTo(-1.2, -3.3); g.lineTo(-1.2, -4.6); g.arc(0, -4.6, 1.2, Math.PI, 0); g.lineTo(1.2, -3.3); g.closePath(); }, '#241052', 0.08, false);
    const cover = signs.get(ART[JUKEBOX]);
    if (cover) { shape(box(-0.88, -5.3, 1.76, 1.76, 0.04), INK, 0.1, false); g.drawImage(cover, -0.84, -5.26, 1.68, 1.68); }
    else { shape(oval(0, -4.4, 0.8), INK, 0.05, false); shape(oval(0, -4.4, 0.25), TEAL, 0.04, false); }
    shape(box(-1.2, -3.1, 2.4, 0.7, 0.08), PAPER, 0.06, false); for (let i = 0; i < 6; i++) rect(-1.05 + i * 0.37, -2.98, 0.26, 0.46, [PINK, TEAL, YEL][i % 3]);
    shape(box(-1.2, -2.2, 2.4, 2.4, 0.1), '#7a1f3a', 0.07, false); dots(-1.1, -2.1, 2.2, 2.2, YEL, () => 0.7, 0.3); plaque('Jukebox', -8.2);
  },
  225() {
    shape(poly(-2, -6.4, -1.5, -7.3, 1.5, -7.3, 2, -6.4), '#1f9a5c', 0.1); g.fillStyle = '#fff8a830'; g.beginPath(); poly(-2, -6.4, 2, -6.4, 4, -2.8, -4, -2.8)(); g.fill();
    shape(poly(-4, -2.9, 4, -2.9, 4.6, -1.7, -4.6, -1.7), '#17a35d', 0.12); dots(-3.8, -2.85, 7.6, 1.1, '#0d6b48', (u, v) => v * 0.9, 0.2);
    shape(box(-4.8, -1.75, 9.6, 0.8, 0.12), '#a04a24', 0.1); shape(box(-4.2, -1, 0.8, 1.4, 0.05), '#6b2c1c', 0.08, false); shape(box(3.4, -1, 0.8, 1.4, 0.05), '#6b2c1c', 0.08, false);
    [[-2.2, -2.5, YEL], [-0.6, -2.2, PINK], [0.4, -2.55, INK], [1.6, -2.3, TEAL], [2.6, -2.55, PAPER], [-1.4, -2.05, '#ff8a2a']].forEach(([x, y, c]) => { shape(oval(x, y, 0.2), c, 0.05, false); rect(x - 0.09, y - 0.12, 0.07, 0.07, '#fff'); });
    line(INK, 0.2, 1, -3, 5, -6.4); line('#ffd08a', 0.1, 1, -3, 5, -6.4); plaque('Pool table', -8.3);
  },
  350() {
    shape(box(-2.3, -7, 4.6, 7.3, 0.15), '#e8325a', 0.12); inside(box(-2.3, -7, 4.6, 7.3, 0.15), () => dots(-2.3, -5, 4.6, 5.2, '#7a1240', (u, v) => v * 0.8, 0.26));
    shape(box(-1.9, -5.6, 2.3, 6, 0.05), '#1b1038', 0.08, false); for (let i = 0; i < 5; i++) shape(poly(-1.9 + i * 0.46, -5.6, -1.44 + i * 0.46, -5.6, -1.5 + i * 0.46, -1.6, -1.86 + i * 0.46, -1.6), i % 2 ? '#0fa7a5' : TEAL, 0.05, false);
    shape(box(0.8, -5.5, 1, 3.6, 0.04), PAPER, 0.07, false); for (let i = 0; i < 4; i++) { rect(0.92, -5.38 + i * 0.86, 0.76, 0.74, [PINK, TEAL, YEL, '#ff8a2a'][i]); g.fillStyle = INK; g.beginPath(); g.arc(1.3, -5.05 + i * 0.86, 0.2, 0, TAU); g.fill(); g.fillRect(1.02, -4.86 + i * 0.86, 0.56, 0.22); }
    plaque('Photo booth', -7.9);
  },
  500() {
    shape(box(-2.6, -8, 5.2, 8.4, 0.1), '#7a3a1e', 0.14); rect(-2.1, -7.4, 4.2, 8, '#33206e'); dots(-2.1, -7.4, 4.2, 7.4, '#ef5a7a', (u, v) => v, 0.26);
    for (const [x, h] of [[-1.9, 3], [-0.7, 4.4], [0.7, 3.4]]) { rect(x, -h, 1.2, h + 0.5, '#231450'); for (let i = 0; i < 4; i++) rect(x + 0.25 + (i % 2) * 0.45, -h + 0.4 + i * 0.5, 0.25, 0.3, '#ffd35a'); }
    shape(poly(-2.1, -7.4, -3.7, -8, -3.7, 0.4, -2.1, 0.4), '#a3532b', 0.1); shape(poly(2.1, -7.4, 3.7, -8, 3.7, 0.4, 2.1, 0.4), '#a3532b', 0.1); plaque('Exit', -8.3);
  },
  750() {
    shape(box(-4.2, -6, 7, 5.4, 0.3), '#ff8a2a', 0.13); inside(box(-4.2, -6, 7, 5.4, 0.3), () => dots(-4.2, -3.4, 7, 3, PINK, (u, v) => v, 0.26));
    shape(() => { g.moveTo(2.8, -4.6); g.lineTo(4.1, -4.6); g.quadraticCurveTo(5, -3.4, 5.1, -2.6); g.lineTo(5.1, -0.6); g.lineTo(2.8, -0.6); g.closePath(); }, YEL, 0.12); shape(poly(3.1, -4.2, 3.95, -4.2, 4.6, -2.9, 3.1, -2.9), TEAL, 0.07, false);
    shape(box(-3.4, -4.4, 4.6, 1.9, 0.05), '#fff3b0', 0.09, false); at(-1.8, -2.5, () => { inside(box(-1.4, -1.8, 4, 1.8, 0), () => at(0, 1.4, () => person(3, true), 0, 0.75)); });
    for (let i = 0; i < 8; i++) shape(poly(-3.6 + i * 0.63, -5.1, -2.97 + i * 0.63, -5.1, -3.05 + i * 0.63, -4.3, -3.7 + i * 0.63, -4.3), i % 2 ? PAPER : PINK, 0.05, false);
    for (const x of [-2.6, 3.4]) { shape(oval(x, -0.5, 0.85), INK, 0.08, false); shape(oval(x, -0.5, 0.38), PAPER, 0.06, false); } plaque('Taco truck', -7.2);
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
  bottle() { at(0, -6.6, () => { DECOR.sunburst('#ff6a1f', '#ffd35a'); at(0, 2.05, () => bottle(BRANDS[2], true), 0.1, 1.6); }, -0.04); },
  tony() { // Tony Negroni: the drink, in shades
    at(0, -6.6, () => {
      DECOR.sunburst('#c4122f', '#ff6a1f');
      const glass = poly(-1.05, -0.95, 1.05, -0.95, 0.85, 1.35, -0.85, 1.35);
      shape(oval(0.95, -1, 0.52), '#ff9a1f', 0.09, false); shape(oval(0.95, -1, 0.38), '#ffd08a', 0.04, false); for (let i = 0; i < 6; i++) line('#ff9a1f', 0.05, 0.95, -1, 0.95 + Math.cos(i / 6 * TAU) * 0.36, -1 + Math.sin(i / 6 * TAU) * 0.36);
      shape(glass, '#f6e9ff', 0.11);
      inside(glass, () => { rect(-1.2, -0.62, 2.4, 1.72, '#e8231f'); rect(-1.2, -0.62, 2.4, 0.12, '#ff7a4a'); at(-0.35, -0.5, () => { rect(-0.4, -0.35, 0.8, 0.7, '#ffb9a0b0'); }, 0.25); dots(0, -0.6, 1.1, 1.7, '#5c0510', u => u, 0.13); rect(-0.88, -0.9, 0.1, 2, '#ffffffb0'); });
      g.beginPath(); glass(); g.strokeStyle = INK; g.lineWidth = 0.11; g.stroke();
      for (const x of [-0.42, 0.42]) { shape(box(x - 0.36, -0.28, 0.72, 0.46, 0.14), INK, 0.05, false); line('#15d6cf', 0.07, x - 0.18, -0.16, x + 0.05, -0.16); }
      line(INK, 0.11, -0.95, -0.2, 0.95, -0.2);
      shape(() => { g.moveTo(0, 0.42); g.quadraticCurveTo(-0.3, 0.24, -0.68, 0.58); g.quadraticCurveTo(-0.25, 0.75, 0, 0.55); g.quadraticCurveTo(0.25, 0.75, 0.68, 0.58); g.quadraticCurveTo(0.3, 0.24, 0, 0.42); g.closePath(); }, INK, 0.03, false);
      line(INK, 0.08, -0.22, 0.86, 0.05, 0.92, 0.3, 0.82);
      fitText('TONY', 0, -2.02, 3, 1.05, YEL, 0.16); fitText('NEGRONI', 0, 2, 3.3, 0.95, PAPER, 0.16);
    }, -0.04);
  },
  darts() {
    shape(box(-2, -8.6, 4, 4, 0.1), '#4a2234', 0.1); shape(oval(0, -6.6, 1.6), INK, 0.08, false);
    for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? PAPER : PINK; g.beginPath(); g.moveTo(0, -6.6); g.arc(0, -6.6, 1.3, i / 20 * TAU, (i + 1) / 20 * TAU); g.fill(); }
    g.strokeStyle = TEAL; g.lineWidth = 0.12; g.beginPath(); g.arc(0, -6.6, 0.85, 0, TAU); g.stroke(); shape(oval(0, -6.6, 0.22), YEL, 0.05, false);
    line(INK, 0.14, 0.1, -6.7, 0.9, -7.3); shape(poly(0.8, -7.2, 1.25, -7.7, 1.3, -7.35), TEAL, 0.05, false);
  },
};
const decor = what => sprite(`decor-${what}`, -3.7, -11.2, 7.4, 8.4, () => { const h = ART[what]; h ? DECOR[h.hang](h) : DECOR[what](); });
function backBar() { // behind the bartender: lit shelves stocked with every brand
  sprite('backbar', -7, -11, 14, 11.5, () => {
    shape(box(-6.2, -8.2, 11.6, 8.6, 0.12), '#3a1a34', 0.14);
    for (const y of [-7.9, -5.5]) { rect(-5.9, y, 11, 2.2, '#5a2566'); dots(-5.9, y, 11, 2.2, '#c0407f', (u, v) => v * 0.95, 0.2); }
    for (const y of [-5.75, -3.35]) { let n = y < -5 ? 0 : 1; for (let x = -5.4; x < 5; x += 0.86, n++) at(x, y, () => n % 5 === 3 ? liquor(SPIRITS[n % SPIRITS.length]) : n % 7 === 5 ? shaker() : bottle(BRANDS[n % BRANDS.length], true, n % 3 === 2 ? 1 : 0), 0, 0.74); rect(-5.9, y, 11, 0.2, '#ffb06a'); rect(-5.9, y + 0.18, 11, 0.07, INK); }
    rect(-5.9, -7.9, 11, 4.55, '#1a0f3870'); // pushed back so the flying cap stands out
    rect(-5.9, -3.1, 11, 3.4, '#24122f');
  });
}
function wall(cam, x0, x1, now, capX, riding) {
  const par = cam.x * (1 - P), a = x0 - par, b = x1 - par, out = 500 * P;
  g.save(); g.translate(par, 0);
  if (a < out) rect(a, -80, Math.min(b, out) - a, 80 - TOP + 0.1, '#120b22');
  if (b > out) { rect(Math.max(a, out), -80, b - Math.max(a, out), 80 - TOP + 0.1, '#1b1450'); g.fillStyle = PAPER; for (let i = Math.floor(Math.max(a, out)); i < b; i++) { const y = -TOP - mod(i * 7.3, 14); g.fillRect(i, y, 0.12, 0.12); } }
  for (let i = Math.floor(a / TILE); i <= b / TILE; i++) { g.save(); g.translate(i * TILE, 0); i * TILE >= out ? street(mod(i, 2)) : (room(mod(i, 4)), ceiling()); g.restore(); }
  if (a < 7) { backBar(); at(2.15, -4.95, () => decor(OVER_BAR), 0, 0.56); }
  const step = 12.5;
  for (let i = Math.max(1, Math.floor((a - 6) / step)); i <= (b + 6) / step; i++) {
    const x = i * step, feet = x / P;
    if (LAND[feet]) at(x, 0, () => sprite(`land${feet}`, -6, -11, 12, 11.5, LAND[feet]));
    else { const what = x < out ? WALL[feet] : i % 2 ? STREET[((feet - 525) / 50) % STREET.length] : null; if (what) at(x, 0, () => decor(what)); }
  }
  for (let i = Math.max(4, Math.floor((a - 3) / 2.2)); i <= (b + 3) / 2.2; i++) { // the crowd
    const x = i * 2.2, crowd = mod(i, 6) < 3 || Math.abs(x - 25) < 5, blocked = PLACES.some(p => p[0] !== 50 && Math.abs(x - p[0] * P) < 4.6);
    if (!crowd || blocked) continue;
    const cheer = riding && Math.abs((x + par) - capX) < 7, hop = cheer ? Math.abs(Math.sin(now * 11 + i)) * 0.35 : Math.sin(now * 2 + i) * 0.04;
    at(x, 0.1 - hop, () => person(mod(i + 3 * Math.floor(i / 6), 6), cheer), 0, 0.92);
  }
  g.restore();
  const q = cam.x * 0.25; // lamps hang closer than the wall
  if (a < out) for (let i = Math.floor((x0 - q - 4) / 9); i <= (x1 - q + 4) / 9; i++) {
    if (i < 0 || (i * 9 + 5 + q - par) > out) continue;
    at(i * 9 + 5 + q, 0, () => { rect(-0.05, -80, 0.1, 69.5, INK); sprite(`lamp${mod(i, 3)}`, -4, -11, 8, 11, () => {
      const c = [PINK, TEAL, YEL][mod(i, 3)], l = g.createLinearGradient(0, -9.6, 0, 0); l.addColorStop(0, '#fff3a04d'); l.addColorStop(1, '#fff3a000');
      g.fillStyle = l; g.beginPath(); poly(-1.1, -9.6, 1.1, -9.6, 3.8, 0, -3.8, 0)(); g.fill();
      shape(() => { g.moveTo(-1.2, -9.6); g.quadraticCurveTo(-1, -10.7, 0, -10.7); g.quadraticCurveTo(1, -10.7, 1.2, -9.6); g.closePath(); }, c, 0.1); shape(oval(0, -9.55, 0.4, 0.18), '#fffbd0', 0.05, false);
    }); });
  }
}

// ---------- bar ----------
function counter(x0, x1, zoom) {
  for (let i = Math.floor(x0 / 10); i <= x1 / 10; i++) at(i * 10, 0, () => sprite('counter', 0, -0.1, 10.02, 5.1, () => {
    rect(0, 0, 10.1, 0.62, '#c8612c'); rect(0, 0, 10.1, 0.13, '#ffc27a');
    for (let n = 0; n < 9; n++) line('#8f3d1e', 0.035, n * 1.2 - 0.3, 0.24 + (n % 3) * 0.1, n * 1.2 + 0.6, 0.27 + (n % 3) * 0.1);
    for (const x of [1.2, 6.4]) rect(x, 0.04, 1.6, 0.05, '#fff3d0');
    rect(0, 0.6, 10.1, 4.6, '#4a1c3a'); dots(0, 0.6, 10, 1.1, INK, (u, v) => 1 - v, 0.2);
    for (const x of [0, 5]) { shape(box(x + 0.35, 1.55, 4.3, 3.6, 0.1), '#6b2748', 0.09, false); shape(box(x + 0.7, 1.9, 3.6, 3.4, 0.08), '#57203f', 0.05, false); line('#a84470', 0.06, x + 0.5, 1.68, x + 4.5, 1.68); dots(x + 0.7, 3, 3.6, 2.1, '#35132f', (u, v) => v, 0.2); }
    rect(0, -0.07, 10.1, 0.1, INK); rect(0, 0.56, 10.1, 0.1, INK);
  }));
  rect(x0, 4.9, x1 - x0, 14, '#1c0d22');
  for (let i = Math.floor(x0 / 10); i <= x1 / 10; i++) at(i * 10, 0, () => sprite('floor', 0, 7, 10.02, 8, () => {
    rect(0, 7, 10.1, 8, '#2a1540'); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2) rect(c * 2.5, 7 + r * 2, 2.52, 2, '#7a2a5c');
    dots(0, 7, 10, 8, '#140f24', (u, v) => 0.5 + v * 0.6, 0.25); rect(0, 6.95, 10.1, 0.15, INK);
  })); rect(x0, 4.35, x1 - x0, 0.34, INK); rect(x0, 4.41, x1 - x0, 0.2, '#ffc94a'); rect(x0, 4.43, x1 - x0, 0.06, '#fff3b0');
  for (let i = Math.max(0, Math.floor(x0 / 5) - 1); i <= x1 / 5; i++) at(i * 5 + 2.5, 0, () => sprite(`stool${i % 2}`, -1.3, 2.2, 2.6, 7, () => {
    line(INK, 0.34, -0.55, 3, -0.95, 8.7); line(INK, 0.34, 0.55, 3, 0.95, 8.7); line('#b7b6e6', 0.16, -0.55, 3, -0.95, 8.7); line('#b7b6e6', 0.16, 0.55, 3, 0.95, 8.7); line(INK, 0.3, -0.8, 6.6, 0.8, 6.6); line('#ffc94a', 0.13, -0.8, 6.6, 0.8, 6.6);
    shape(box(-1.05, 2.5, 2.1, 0.62, 0.26), i % 2 ? '#e8325a' : '#0fa7a5', 0.1); line('#ffffff90', 0.08, -0.75, 2.68, 0.3, 2.68);
  }));
  const gap = zoom < 0.7 ? 2 : 1;
  for (let i = Math.max(0, Math.floor(x0 / 5)); i <= x1 / 5; i++) if (i % gap === 0) text(`${i * 5} ft`, i * 5, 1.08, 0.46 * gap, i % 2 ? PAPER : YEL, 'Barlow Condensed', 0.1);
}
function item(it, now) {
  const { x, w, look } = it;
  if (it.kind !== 'spill') { g.fillStyle = '#140f2470'; g.beginPath(); g.ellipse(x + w / 2 + 0.15, 0.08, w * 0.75, 0.1, 0, 0, TAU); g.fill(); }
  if (it.kind === 'bottle') at(x + w / 2, 0, () => it.broken ? broken(brandOf(look)) : bottle(brandOf(look), true, it.shape || 0));
  if (it.kind === 'liquor') at(x + w / 2, 0, () => liquor(spiritOf(look)));
  if (it.kind === 'shaker') at(x + w / 2, 0, shaker);
  if (it.kind === 'napkins') {
    const since = it.hitAt ? now - it.hitAt : 9, sq = Math.max(0, 1 - since * 4);
    g.save(); g.translate(x + w / 2, 0); g.scale(1 + sq * 0.2, 1 - sq * 0.6);
    sprite('napkins', -1.1, -0.75, 2.2, 0.9, () => { for (let i = 0; i < 5; i++) shape(box(-0.85 + (i % 2) * 0.07, -0.1 - i * 0.09, 1.65, 0.1, 0.02), i % 2 ? PAPER : '#8ff0ea', 0.045, i === 0); shape(poly(-0.8, -0.46, 0.85, -0.46, 0.4, -0.68), PAPER, 0.05, false); });
    g.restore();
    if (since < 0.5) { const k = since * 2; g.fillStyle = TEAL; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI; g.beginPath(); g.arc(x + w / 2 + Math.cos(a) * (0.6 + k * 2), -0.4 - Math.sin(a) * (0.3 + k * 2), 0.13 * (1 - k), 0, TAU); g.fill(); } }
  }
  if (it.kind === 'spill') {
    shape(() => { g.moveTo(x, 0.02); g.quadraticCurveTo(x + w * 0.1, -0.2, x + w * 0.35, -0.13); g.quadraticCurveTo(x + w * 0.7, -0.24, x + w, 0.02); g.lineTo(x + w * 0.82, 0.3); g.lineTo(x + w * 0.78, 1.1); g.lineTo(x + w * 0.73, 0.3); g.lineTo(x + w * 0.3, 0.26); g.lineTo(x + w * 0.27, 0.8); g.lineTo(x + w * 0.22, 0.24); g.closePath(); }, '#ffc52e', 0.07, false);
    g.fillStyle = PAPER; g.beginPath(); g.ellipse(x + w * 0.42, 0, w * 0.3, 0.05, 0, 0, TAU); for (const [u, r] of [[0.15, 0.07], [0.62, 0.1], [0.8, 0.06]]) { g.moveTo(x + w * u + r, -0.12); g.arc(x + w * u, -0.12, r, 0, TAU); } g.fill();
  }
  if (it.kind === 'purse') { const n = look > 0.5 ? 1 : 0; at(x + w / 2, 0, () => sprite(`purse${n}`, -1.25, -2, 2.5, 2.15, () => {
    const c = n ? PINK : '#8f4bd8', p = () => { g.moveTo(-0.8, -1.35); g.lineTo(0.8, -1.35); g.quadraticCurveTo(1.05, -0.5, 0.95, 0); g.lineTo(-0.95, 0); g.quadraticCurveTo(-1.05, -0.5, -0.8, -1.35); };
    g.strokeStyle = INK; g.lineWidth = 0.28; g.beginPath(); g.arc(0, -1.2, 0.55, Math.PI, TAU); g.stroke(); g.strokeStyle = YEL; g.lineWidth = 0.13; g.stroke();
    shape(p, c); inside(p, () => { dots(-1, -1.2, 2.1, 1.25, '#140f2480', (u, v) => u * v * 1.6, 0.13); line('#ffffff90', 0.06, -0.72, -1.1, -0.85, -0.3); });
    shape(poly(-0.8, -1.35, 0.8, -1.35, 0, -0.55), n ? '#ff8ab5' : '#b98af0', 0.07, false); shape(oval(0, -0.6, 0.15), YEL, 0.05, false);
  })); }
}

// ---------- bartender ----------
const POSES = { hold: [-0.62, 2.72, 0.1], pop: [-0.3, 3.5, -0.7], ready: [-1.05, 3.9, -0.9], swing: [-0.45, 3.35, 0], follow: [0.1, 4.3, -1.1] };
const limb = (pts, w, c) => { line(INK, w + 0.16, ...pts.flat()); line(c, w, ...pts.flat()); };
// One drawing per bar key. The hand holds it at 0,0 and the opener end is near x = 0.9.
const STEEL = '#e9f1f7';
const eye = (x, a, b) => { g.fillStyle = INK; g.beginPath(); g.ellipse(x, 0, a, b, 0, 0, TAU); g.fill(); };
const KEYART = {
  house() { shape(box(-0.25, -0.14, 1.2, 0.28, 0.12), STEEL, 0.07); rect(-0.1, -0.05, 0.65, 0.05, '#fff'); rect(-0.1, 0.03, 0.65, 0.05, '#93a5b8'); shape(oval(0.9, 0, 0.31, 0.26), STEEL, 0.07, false); eye(0.92, 0.15, 0.11); },
  blade() {
    const p = poly(-0.4, -0.12, 0.5, -0.17, 0.75, -0.32, 1.25, -0.24, 1.3, 0.2, 0.75, 0.3, 0.5, 0.17, -0.4, 0.14);
    shape(p, TEAL, 0.07); inside(p, () => { dots(-0.4, 0, 1.7, 0.35, '#0a5d78', (u, v) => v, 0.09); rect(-0.4, -0.13, 1, 0.06, '#c8fffb'); });
    at(0.33, 0, () => mark('bolt', 0.17, YEL), Math.PI / 2); eye(0.97, 0.16, 0.12); eye(-0.24, 0.05, 0.05);
  },
  steady() {
    shape(box(0.35, -0.12, 0.7, 0.24, 0.06), STEEL, 0.07); shape(oval(1.02, 0, 0.25, 0.23), STEEL, 0.07, false); eye(1.04, 0.12, 0.1);
    const p = () => { g.moveTo(-0.45, -0.1); g.quadraticCurveTo(-0.1, -0.3, 0.25, -0.2); g.lineTo(0.6, -0.18); g.lineTo(0.6, 0.18); g.quadraticCurveTo(0, 0.12, -0.45, 0.2); g.closePath(); };
    shape(p, '#a85a26', 0.07); inside(p, () => { line('#e09a52', 0.05, -0.35, -0.04, 0.1, -0.12, 0.55, -0.08); line('#6f3415', 0.04, -0.35, 0.1, 0.1, 0.03, 0.55, 0.08); });
    for (const x of [-0.2, 0.45]) shape(oval(x, 0, 0.05), YEL, 0.03, false);
  },
  breaker() {
    const p = poly(-0.4, -0.17, 0.4, -0.17, 0.6, -0.38, 0.75, -0.24, 0.9, -0.44, 1.05, -0.26, 1.28, -0.36, 1.34, 0.3, 0.6, 0.36, 0.4, 0.17, -0.4, 0.17);
    shape(p, '#e8325a', 0.08); inside(p, () => { dots(-0.4, -0.02, 1.8, 0.42, '#5c0f2a', (u, v) => v * 1.1, 0.1); rect(-0.4, -0.17, 0.8, 0.07, '#ff9ab4'); });
    for (const x of [-0.22, 0, 0.22]) rect(x, -0.17, 0.08, 0.34, INK); eye(0.98, 0.19, 0.14);
  },
  last() {
    const p = () => { g.moveTo(-0.45, 0); g.lineTo(-0.3, -0.18); g.lineTo(0.5, -0.14); g.quadraticCurveTo(0.6, -0.42, 1, -0.4); g.quadraticCurveTo(1.4, -0.35, 1.4, 0); g.quadraticCurveTo(1.4, 0.35, 1, 0.4); g.quadraticCurveTo(0.6, 0.42, 0.5, 0.14); g.lineTo(-0.3, 0.18); g.closePath(); };
    shape(p, '#ffc22e', 0.08); inside(p, () => { dots(-0.4, 0, 1.9, 0.42, '#b8560f', (u, v) => v, 0.1); line('#fff6c2', 0.06, -0.25, -0.1, 0.45, -0.07); line('#fff6c2', 0.07, 0.75, -0.27, 1, -0.31); });
    eye(1, 0.21, 0.16); at(0.12, 0, () => mark('crown', 0.13, INK)); shape(poly(-0.3, -0.1, -0.2, 0, -0.3, 0.1, -0.4, 0), PINK, 0.04, false);
  },
};
const keyArt = id => sprite(`key${id}`, -0.7, -0.6, 2.3, 1.2, KEYART[id]);
function key(hx, hy, ang, id = 'house') {
  at(hx, -hy, () => keyArt(id), ang);
  shape(oval(hx, -hy, 0.25), SKIN, 0.07, false); for (const k of [-0.08, 0.06]) line(SKIN2, 0.04, hx + k, -hy - 0.1, hx + k + 0.02, -hy + 0.08);
}
function keyPicture(cv, id, dpr) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  cv.width = w * dpr; cv.height = h * dpr;
  on(cv.getContext('2d'), () => { const k = Math.min(w / 2.2, h / 1.15); g.scale(dpr, dpr); g.translate(w / 2, h / 2); g.rotate(-0.12); g.scale(k, k); g.translate(-0.45, 0); keyArt(id); });
}
function torso(sad, glad) {
  limb([[-0.75, -3.4], [-1.15, -2], [-0.45, -0.75]], 0.4, SKIN); // resting arm, tattooed
  for (const [x, y] of [[-0.95, -2.6], [-1.05, -2.05], [-0.8, -1.45]]) line('#1b3f7a', 0.1, x - 0.1, y, x + 0.1, y + 0.08);
  const shirt = () => { g.moveTo(-1, 0.1); g.lineTo(-1.02, -3.2); g.quadraticCurveTo(-0.92, -3.9, -0.25, -4); g.lineTo(0.35, -4); g.quadraticCurveTo(1, -3.85, 1, -3.2); g.lineTo(0.88, 0.1); g.closePath(); };
  shape(shirt, '#ff8a2a'); inside(shirt, () => { for (let i = 0; i < 9; i++) rect(-1.2, -3.8 + i * 0.5, 2.4, 0.2, '#e8325a'); dots(0.1, -4, 1, 4.1, '#140f24a0', u => u * 0.95, 0.14); });
  const apron = poly(-0.66, 0.1, -0.58, -2.9, 0.62, -2.9, 0.7, 0.1);
  line(INK, 0.16, -0.5, -2.9, -0.28, -3.95); line(INK, 0.16, 0.55, -2.9, 0.38, -3.95); shape(apron, '#241a4a', 0.08, false);
  inside(apron, () => { dots(0, -2.9, 0.8, 3, '#0d0820', u => u, 0.13); for (const [a, b, r, c] of [[-0.35, -2.25, 0.2, PINK], [0.3, -1.3, 0.26, TEAL], [-0.25, -0.75, 0.15, YEL]]) { g.fillStyle = c; g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); rect(a - 0.04, b, 0.08, r + 0.3, c); } });
  shape(box(-0.24, -4.5, 0.55, 0.7), SKIN2, 0.07, false);
  shape(poly(-0.36, -4.1, 0.42, -4.1, 0.05, -3.55), PINK, 0.07, false); // bandana
  const face = () => { g.moveTo(-0.62, -5.55); g.quadraticCurveTo(-0.62, -4.7, -0.12, -4.34); g.lineTo(0.28, -4.32); g.quadraticCurveTo(0.76, -4.65, 0.74, -5.5); g.quadraticCurveTo(0.6, -6.15, 0, -6.15); g.quadraticCurveTo(-0.55, -6.15, -0.62, -5.55); g.closePath(); };
  shape(face, SKIN); inside(face, () => { g.fillStyle = SKIN2; g.beginPath(); g.moveTo(-0.7, -5.4); g.quadraticCurveTo(-0.3, -4.7, 0.3, -4.5); g.lineTo(0, -4.1); g.lineTo(-0.8, -4.2); g.fill(); g.fillStyle = '#ff2f7d55'; g.beginPath(); oval(0.52, -4.92, 0.16, 0.1)(); g.fill(); });
  const hair = () => { g.moveTo(0.66, -5.85); g.quadraticCurveTo(0.75, -6.5, 0.3, -6.7); g.quadraticCurveTo(-0.3, -7.25, -0.95, -6.65); g.quadraticCurveTo(-1.7, -5.95, -1.2, -4.35); g.lineTo(-0.95, -4.7); g.lineTo(-0.82, -4.3); g.quadraticCurveTo(-0.85, -5.35, -0.42, -5.6); g.quadraticCurveTo(0.2, -5.55, 0.66, -5.85); g.closePath(); };
  shape(hair, TEAL); inside(hair, () => { dots(-1.6, -6.2, 1.2, 2, '#0a5d78', (u, v) => v * 1.1 + 0.1, 0.13); line('#c8fffb', 0.1, -0.95, -6.35, -0.3, -6.72); line('#c8fffb', 0.07, -1.15, -5.9, -0.95, -6.15); });
  shape(oval(-0.55, -4.85, 0.11), YEL, 0.05, false); // earring
  for (const ex of [-0.02, 0.46]) { shape(oval(ex, -5.18, 0.13, sad ? 0.08 : 0.17), PAPER, 0.05, false); g.fillStyle = INK; g.beginPath(); g.arc(ex + 0.04, -5.16, 0.075, 0, TAU); g.fill(); }
  line(INK, 0.1, -0.2, -5.45 - (glad ? 0.07 : 0), 0.13, -5.45 - (sad ? 0.12 : 0)); line(INK, 0.1, 0.36, -5.47 - (sad ? 0.1 : 0.02), 0.66, -5.52 - (glad ? 0.07 : 0));
  line(SKIN2, 0.07, 0.27, -5.1, 0.36, -4.92, 0.25, -4.9);
  if (glad) { shape(() => { g.moveTo(-0.08, -4.78); g.quadraticCurveTo(0.2, -4.68, 0.52, -4.82); g.quadraticCurveTo(0.45, -4.42, 0.2, -4.42); g.quadraticCurveTo(-0.02, -4.45, -0.08, -4.78); g.closePath(); }, '#7a1530', 0.06, false); rect(0.02, -4.74, 0.4, 0.08, '#fff'); }
  else line(INK, 0.07, 0.04, sad ? -4.56 : -4.64, 0.25, sad ? -4.68 : -4.6, 0.46, sad ? -4.58 : -4.74);
}
function bartender(pose, since, mood, now, keyId) {
  let p = pose;
  if (p === 'pop' && since > 0.16) p = 'ready';
  if (p === 'swing' && since > 0.12) p = 'follow';
  const [hx, hy, ang] = POSES[p], x = -2.3, bob = Math.floor(now * 3) % 2 * 0.04, lean = p === 'follow' ? 0.25 : p === 'ready' ? -0.12 : 0;
  at(x + lean, bob, () => sprite(`bart${mood}`, -1.9, -7.5, 3.3, 7.6, () => torso(mood === 'sad', mood === 'happy')));
  const sx = x + 0.75 + lean, sy = -3.45, ex = (sx + hx) / 2 + 0.05, ey = (sy - hy) / 2 + 0.5;
  limb([[sx, sy], [ex, ey], [hx, -hy]], 0.42, SKIN); limb([[sx, sy], [(sx + ex) / 2, (sy + ey) / 2]], 0.52, '#ff8a2a');
  line('#1b3f7a', 0.09, (ex + hx) / 2 - 0.08, (ey - hy) / 2 - 0.1, (ex + hx) / 2 + 0.1, (ey - hy) / 2 + 0.06);
  key(hx, hy, ang, keyId);
  if (p === 'swing' || (p === 'follow' && since < 0.25)) for (const [r, w, c] of [[1.7, 0.3, PAPER], [2, 0.14, YEL], [1.42, 0.12, PINK]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(-1.1, -3.4, r, -0.9, 0.4); g.stroke(); }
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
    const wide = n === 3, k = wide ? w / 14 : Math.min(w / 5.4, h / 5.6), vw = w / k, vh = h / k, b = BRANDS[0];
    g.scale(k * dpr, k * dpr); rect(0, 0, vw, vh, [0, '#5b2a9e', '#d92a6b', '#0f7f92'][n]);
    dots(0, 0, vw, vh, [0, '#8a4be0', '#ff6a3a', '#17b3b8'][n], (u, v) => 1 - v * 1.2, 0.26);
    const floor = vh - (wide ? 1.35 : 0.5); g.translate(0, floor); counter(0, vw, 9);
    rect(0, 0.7, vw, 1.5, '#4a1c3a');
    if (!wide) {
      const x = vw * 0.38; at(x, 0, () => bottle(b, false));
      if (n === 1) { line(PAPER, 0.09, x - 0.25, -2.7, x - 0.4, -3.2); line(PAPER, 0.09, x + 0.25, -2.7, x + 0.4, -3.2); at(x, -3.9, () => capFace(b), -0.3); line(YEL, 0.12, x, -2.75, x, -3.25); }
      else { at(x + 0.25, -3.35, () => burst(1.15, 0.9, YEL)); key(x - 1.05, 3.35, 0); at(x + 0.35, -3.35, () => capFace(b), 0.4); for (const d of [-0.2, 0.55]) line(PAPER, 0.08, x + d, -4.3, x + d, -4.9); }
      finger(vw - 1.15, -2);
    } else {
      const spots = [[1.3, 'Bounce', TEAL], [4, 'Speed', TEAL], [7.1, 'Smash', YEL], [11.3, 'Stop', PINK]];
      item({ kind: 'napkins', x: 0.45, w: 1.7, look: 0 }, 0); item({ kind: 'spill', x: 2.6, w: 2.8, look: 0 }, 0);
      item({ kind: 'bottle', x: 6.8, w: 0.62, look: 0.3 }, 0); at(7.6, -2.1, () => burst(0.55, 0.9, YEL, 7));
      item({ kind: 'liquor', x: 9.1, w: 0.85, look: 0.1 }, 0); item({ kind: 'shaker', x: 10.5, w: 0.8, look: 0 }, 0); item({ kind: 'purse', x: 11.8, w: 1.9, look: 0.9 }, 0);
      for (const x of [5.75, 8.5]) line(PAPER, 0.09, x, -vh, x, 1.6);
      for (const [x, s, c] of spots) text(s, x, 0.98, 0.95, c === PINK ? '#ff8ab5' : c, 'Bangers', 0.12);
    }
  });
}

return { PLACES, INK, PINK, TEAL, YEL, PAPER, shape, text, burst, at, wall, counter, item, bartender, bottle, capFace, brandOf, panel, keyPicture,
  use(ctx) { g = ctx; }, scale(p) { p = Math.max(40, Math.min(100, p)); if (p !== ppf) { ppf = p; sprites.clear(); } }, clear() { sprites.clear(); } };
})();
