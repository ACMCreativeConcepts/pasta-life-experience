// Cap Smack: input, sound, round flow and camera. Rules are in physics.js, art in art.js, beers in brands.js.
{
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const { PLACES, PINK, TEAL, YEL, PAPER, shape, text } = Art;
Art.use(g);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let W = 0, H = 0, S = 50, dpr = 1;
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  S = Math.min(H / 12.5, W / 7.5); Art.scale(S * dpr);
  if (!$('how').hidden) drawHow();
  if (!$('keys').hidden) drawKeys();
}
const drawKeys = () => { for (const c of $('list').querySelectorAll('canvas')) Art.keyPicture(c, c.dataset.key, dpr); };
const drawHow = () => { for (const n of [1, 2, 3]) Art.panel($('p' + n), n, dpr); };
addEventListener('resize', resize); resize();
// Lettering is painted into the art, so repaint once the fonts arrive.
Promise.all([document.fonts.load('40px Bangers'), document.fonts.load('700 40px "Barlow Condensed"')]).then(() => { Art.clear(); if (!$('how').hidden) drawHow(); }).catch(() => {});

// ---------- saved bits (this browser only) ----------
let best = 0, plays = 0, credits = 0, owned = ['house'], using = KEYS[0];
try { best = +localStorage.capBest || 0; plays = +localStorage.capPlays || 0; credits = +localStorage.capCredits || 0;
  owned = KEYS.filter(k => !k.price || (localStorage.capKeys || '').split(',').includes(k.id)).map(k => k.id);
  using = KEYS.find(k => k.id === localStorage.capKey && owned.includes(k.id)) || KEYS[0]; } catch {}
function save() { try { localStorage.capBest = best; localStorage.capPlays = plays; localStorage.capCredits = credits; localStorage.capKeys = owned.join(); localStorage.capKey = using.id; } catch {} }
const showBest = () => { $('best').textContent = `Best: ${Math.round(best)} ft`; $('credits').textContent = `Credits: ${credits}`; };

// ---------- sound, all generated ----------
let ac = null, muted = false;
function wake() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
function tone(type, from, to, len, vol = 0.2, wait = 0) {
  if (!ac || muted) return;
  const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len);
}
function hiss(freq, len, vol = 0.3) {
  if (!ac || muted) return;
  const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  n.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; v.gain.value = vol;
  n.connect(f).connect(v).connect(ac.destination); n.start();
}
const SFX = {
  pop() { tone('sine', 300, 900, 0.09, 0.35); hiss(5000, 0.35, 0.4); },
  hit() { hiss(1800, 0.12, 0.9); tone('square', 420, 90, 0.12, 0.16); },
  perfect() { hiss(1400, 0.25, 1.2); tone('square', 700, 60, 0.25, 0.2); tone('triangle', 1400, 2100, 0.4, 0.15, 0.05); },
  bounce() { tone('triangle', 900, 600, 0.06, 0.14); },
  kick() { hiss(2600, 0.16, 0.7); tone('sawtooth', 240, 1100, 0.16, 0.12); },
  napkins() { tone('sine', 180, 720, 0.28, 0.3); },
  spill() { hiss(900, 0.6, 0.6); },
  clang() { tone('square', 1250, 1150, 0.35, 0.1); tone('triangle', 2050, 1900, 0.6, 0.2); hiss(3000, 0.08, 0.6); },
  credit() { tone('square', 990, 990, 0.08, 0.08, 0.12); tone('square', 1480, 1480, 0.22, 0.08, 0.2); },
  cheer() { hiss(1100, 0.7, 0.35); hiss(700, 0.5, 0.3); },
  thud() { tone('sine', 150, 45, 0.25, 0.5); hiss(300, 0.15, 0.6); },
  clink() { tone('triangle', 2300, 1900, 0.3, 0.2); },
  smash() { hiss(4200, 0.4, 1.1); hiss(1500, 0.18, 0.8); tone('triangle', 2600, 1500, 0.3, 0.15); tone('triangle', 3300, 2100, 0.35, 0.1, 0.05); },
  sad() { tone('triangle', 330, 290, 0.2, 0.2); tone('triangle', 260, 170, 0.45, 0.2, 0.22); },
};

// ---------- round state ----------
let brand = BRANDS[0], rounds = 0;
let shouted = 0; // hundreds of feet the crew has called out
let mode, cap, bar, clock, pose, poseAt, mood, trail, bits, words, shake, freeze, slow, flash, endAt, shownAt = 0, why, cam;
let last = performance.now(), left = 0, now = 0;
function reset() {
  mode = 'ready'; brand = BRANDS[rounds % BRANDS.length]; bar = makeBar((Math.random() * 2 ** 32) >>> 0); bar.extend(80);
  cap = { x: 0, y: T.mouthY, vx: 0, vy: 0, spin: 0, mode: 'on' };
  shouted = 0; clock = 0; pose = 'hold'; poseAt = 0; mood = 'cool'; trail = []; bits = []; words = [];
  shake = freeze = slow = flash = 0; endAt = 0; why = ''; left = 0;
  cam = { x: 0, y: 0, z: 1 };
  signBoard();
  $('cover').hidden = $('how').hidden = $('keys').hidden = $('board').hidden = true; $('rack').hidden = false; $('feet').hidden = true; $('hint').hidden = false;
  $('say').textContent = 'Tap to pop the cap'; showBest(); $('rack').className = canEarn() ? 'hot' : '';
}
function word(text, x, y, color = YEL, size = 1) { words.push({ text, x, y, color, size, t: 0, tilt: (Math.random() - 0.5) * 0.3 }); }
function splat(x, y, color, n, power = 7) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, p = power * (0.3 + Math.random());
    bits.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p + 3, r: 0.05 + Math.random() * 0.13, color, t: 0 });
  }
}
const setPose = p => { pose = p; poseAt = now; };

function finish(reason) {
  mode = 'ending'; why = reason; endAt = now + (cap.x > 0.5 ? 0.9 : 1.2);
}
const SAID = {
  purse: 'Swallowed by a purse', liquor: 'Shut down by the top shelf', shaker: 'Clanged off a shaker tin', bottle: 'Flattened against a bottle', rolled: 'Ran out of steam',
  whiff: 'Swing and a miss', dropped: 'You never swung',
};
function showCover() {
  mode = 'over'; shownAt = performance.now();
  const d = cap.x, record = d > best && d > 0.5;
  if (record) best = d;
  enterBoard(d);
  plays++; rounds++; save(); showBest();
  $('tag').textContent = record ? 'New personal best!' : `Cap ${plays}`;
  $('total').textContent = `${Math.round(d)} ft`;
  $('why').textContent = SAID[why];
  const n = cap.smashes || 0; $('smashed').hidden = !n;
  $('smashed').textContent = `${n} bottle${n > 1 ? 's' : ''} smashed: +${cap.credits} credits`;
  $('stats').hidden = cap.landed == null;
  $('landed').textContent = `${Math.round(cap.landed || 0)} ft`; $('bounces').textContent = cap.bounces || 0; $('cleared').textContent = cap.cleared || 0;
  const nk = nextKey(); $('rack2').textContent = canEarn() ? 'You can get a new bar key!' : nk ? `${nk.price - credits} credits to ${nk.name}` : 'Bar keys';
  $('rack2').className = canEarn() ? 'hot' : '';
  $('beer').textContent = `You popped a ${brand.name}`; $('beer').style.cssText = brand.name ? `background:${brand.label};color:${brand.ink}` : 'display:none';
  const spot = PLACES.filter(p => d >= p[0]).pop(), next = PLACES.find(p => d < p[0]);
  $('place').textContent = spot ? spot[1] : next ? `${Math.ceil(next[0] - d)} ft short of the bar crew` : '';
  $('feet').hidden = true; $('cover').hidden = false;
}

const STOPS = { purse: 'FWUMP!', bottle: 'THUNK!', liquor: 'BONK!', shaker: 'CLANG!' };
function onEvent(e, it) {
  if (e === 'bounce') {
    SFX.bounce(); splat(cap.x, 0.1, PAPER, 4, 4);
    if (it.push > 3) { SFX.kick(); word('ZIP!', cap.x + 1.5, 2.2, YEL, 1); splat(cap.x, 0.1, YEL, 12, 11); if (!calm) shake = 0.15; }
  }
  if (e === 'napkins') { SFX.napkins(); it.hitAt = now; word('BOING!', cap.x, 1.9, TEAL); splat(cap.x, 0.5, PAPER, 9); }
  if (e === 'spill') { SFX.spill(); word('SPLOOSH!', cap.x + 1, 1.7, TEAL); splat(cap.x, 0.2, TEAL, 14); }
  if (e === 'ricochet') { SFX.clink(); word('TINK!', cap.x, it.h + 1.4, YEL); splat(cap.x, it.h, YEL, 6); }
  if (e === 'smash') {
    credits += it.credits; save(); showBest(); SFX.credit(); slow = 0.22;
    word(`+${it.credits} credits`, cap.x + 1.5, it.h + 4.4, TEAL, 0.95); words.at(-1).vx = cap.vx * 0.9;
    SFX.smash(); it.hitAt = now; word('KRSSH!', cap.x + 0.5, it.h + 2.2, YEL, 1.5);
    splat(cap.x, cap.y, Art.brandOf(it.look).glass, 30, 16); splat(cap.x, cap.y, '#ffc52e', 22, 11); splat(cap.x, cap.y, PAPER, 14, 9);
    freeze = 0.07; if (!calm) shake = 0.3;
  }
  if (e === 'near') { word('PHEW!', cap.x + 0.8, cap.y + 1.2, PAPER, 0.8); slow = 0.35; }
  if (STOPS[e]) {
    SFX.thud(); if (e === 'shaker') SFX.clang(); else if (e !== 'purse') SFX.clink();
    word(STOPS[e], cap.x - 0.4, it.h + 1.3, PINK, 1.3);
    splat(cap.x, cap.y, PINK, 14); shake = 0.3; freeze = 0.08; finish(e);
  }
  if (e === 'rolled') finish('rolled');
  if (e === 'dropped') { SFX.sad(); mood = 'sad'; word('pfft', 0.9, 1.2, PAPER, 0.7); finish(why || 'dropped'); }
}

function press(at) {
  wake();
  if (mode === 'keys' || mode === 'board') return;
  if (mode === 'how') { closeHow(); return; }
  if (mode === 'over') { if (!fresh && performance.now() - shownAt > 450) reset(); return; }
  if (mode === 'ready') {
    mode = 'popped'; cap = popCap(Math.random); cap.key = using; $('rack').hidden = true; clock = 0; setPose('pop'); SFX.pop();
    word('TSSK!', 1.4, 3.6, YEL, 0.9); splat(0, T.mouthY, PAPER, 16, 6);
    $('say').textContent = 'Smack it as it drops to the key!';
    return;
  }
  if (mode !== 'popped' || clock < 0.15) return; // one swing only, and forgive a double tap on the pop
  const err = clock + clamp((at - last) / 1000, 0, 0.05) - cap.sweet;
  const grade = smack(cap, err);
  setPose('swing'); $('hint').hidden = true;
  if (grade === 'whiff') { mode = 'missed'; why = 'whiff'; word(err < 0 ? 'Too soon!' : 'Too late!', 1.2, 4.6, PINK, 0.8); return; }
  mode = 'riding'; $('feet').hidden = false; mood = 'happy';
  if (grade === 'perfect') {
    SFX.perfect(); word('KRAK!', 0.9, 6.6, YEL, 1.7); splat(0, cap.y, YEL, 26, 12);
    freeze = 0.16; if (!calm) { flash = 0.07; shake = 0.4; }
  } else {
    SFX.hit(); word({ good: 'SMACK!', early: 'Early!', late: 'Late!' }[grade], 0.9, 6.2, grade === 'good' ? TEAL : PINK, 1.2);
    splat(0, cap.y, TEAL, 10); freeze = 0.06; shake = 0.15;
  }
}
addEventListener('pointerdown', e => { if (mode === 'how' || mode === 'keys' || mode === 'board' || e.target.closest('button, a, article')) return; e.preventDefault(); press(performance.now()); }, { passive: false });
addEventListener('keydown', e => {
  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !e.target.closest?.('button, a, input')) { e.preventDefault(); press(performance.now()); }
});
$('again').onclick = () => { if (mode === 'over') { reset(); document.activeElement?.blur(); } };
// ---------- top 5 (this browser only) ----------
// fresh is a score from this round that is on the board but not signed yet. Leaving the card any way signs it.
let top5 = [], fresh = null, mine = null, initials = '';
const tidy = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
try {
  initials = tidy(localStorage.capInitials || '');
  const saved = JSON.parse(localStorage.capTop || 'null');
  if (Array.isArray(saved)) top5 = saved.filter(s => s && s.ft > 0).map(s => ({ who: tidy(String(s.who)) || '???', ft: Math.round(s.ft) })).sort((a, b) => b.ft - a.ft).slice(0, 5);
  else if (best >= 1) top5 = [{ who: 'YOU', ft: Math.round(best) }]; // a best from before there was a board
} catch {}
function saveBoard() { try { localStorage.capTop = JSON.stringify(top5); localStorage.capInitials = initials; } catch {} }
function enterBoard(d) {
  const ft = Math.round(d); mine = fresh = null; $('sign').hidden = true;
  let at = top5.findIndex(s => ft > s.ft); if (at < 0) at = top5.length; // a tie goes under the earlier score
  if (ft < 1 || at > 4) return;
  mine = fresh = { who: initials || '???', ft }; top5.splice(at, 0, fresh); top5.length = Math.min(top5.length, 5); saveBoard();
  $('rank').textContent = `Number ${at + 1} on the top 5!`; $('who').value = initials; $('sign').hidden = false;
}
function signBoard() {
  if (!fresh) return;
  const who = tidy($('who').value); if (who) fresh.who = initials = who;
  fresh = null; $('sign').hidden = true; $('who').blur(); saveBoard();
}
function openBoard() {
  signBoard(); mode = 'board'; $('cover').hidden = true; $('board').hidden = false;
  $('scores').replaceChildren(...[0, 1, 2, 3, 4].map(i => {
    const s = top5[i], row = document.createElement('li');
    row.className = s && s === mine ? 'on' : s ? '' : 'empty';
    for (const t of [i + 1, s ? s.who : '---', s ? `${s.ft} ft` : '']) { const c = document.createElement('span'); c.textContent = t; row.append(c); }
    return row;
  }));
  $('next').focus({ preventScroll: true });
}
$('who').oninput = () => { const v = tidy($('who').value); if (v !== $('who').value) $('who').value = v; };
$('sign').onsubmit = e => { e.preventDefault(); if (!tidy($('who').value)) { $('who').focus(); return; } SFX.perfect(); openBoard(); };
$('top').onclick = openBoard; $('next').onclick = closeHow;
addEventListener('pagehide', signBoard);
// How to play opens before the first round, and again from the results card.
function openHow() { signBoard(); mode = 'how'; $('rack').hidden = true; $('cover').hidden = true; $('hint').hidden = true; $('how').hidden = false; drawHow(); }
function closeHow() { wake(); reset(); document.activeElement?.blur(); }
// The key rack: earn keys with credits and pick which one to swing.
const nextKey = () => KEYS.find(k => !owned.includes(k.id));
const canEarn = () => KEYS.some(k => !owned.includes(k.id) && credits >= k.price);
function openKeys() { signBoard(); mode = 'keys'; for (const id of ['cover', 'hint', 'feet']) $(id).hidden = true; $('keys').hidden = false; listKeys(); }
function listKeys() {
  $('bank').textContent = `${credits} credits`;
  $('list').replaceChildren(...KEYS.map(k => {
    const row = document.createElement('li'), pic = document.createElement('canvas'), info = document.createElement('div'), name = document.createElement('b'), does = document.createElement('span'), act = document.createElement('button');
    const has = owned.includes(k.id), on = k === using, short = k.price - credits;
    row.className = on ? 'on' : has || short <= 0 ? '' : 'locked'; pic.dataset.key = k.id; name.textContent = k.name; does.textContent = k.does;
    act.textContent = on ? 'In hand' : has ? 'Use' : short <= 0 ? `Get it: ${k.price}` : `${short} to go`;
    act.disabled = on || (!has && short > 0); act.setAttribute('aria-label', `${k.name}: ${act.textContent}`);
    act.onclick = () => pickKey(k);
    info.append(name, does); row.append(pic, info, act); return row;
  }));
  drawKeys();
}
function pickKey(k) {
  if (!owned.includes(k.id)) { if (credits < k.price) return; credits -= k.price; owned.push(k.id); SFX.perfect(); SFX.credit(); } else SFX.clink();
  using = k; save(); showBest(); listKeys(); $('done').focus();
}
$('rack').onclick = $('rack2').onclick = () => { wake(); openKeys(); };
$('done').onclick = closeHow;
$('go').onclick = closeHow; $('help').onclick = openHow;
$('sound').onclick = () => { muted = !muted; $('sound').textContent = muted ? 'Sound off' : 'Sound on'; };

// ---------- drawing (1 unit = 1 foot, up is negative) ----------
function drawCap() {
  const hot = mode === 'riding' && Math.hypot(cap.vx, cap.vy) >= using.smashSpeed; // on fire: fast enough to break a beer bottle
  if (trail.length > 1) for (const [w, a] of hot ? [[1.1, 0.5], [0.62, 1], [0.3, 1]] : [[0.62, 0.35], [0.36, 1]]) { // comic speed ribbon
    g.lineCap = 'round'; g.globalAlpha = a;
    for (let i = 1; i < trail.length; i++) { g.strokeStyle = hot ? (w > 1 ? '#ff4a1f' : w > 0.5 ? '#ff9a1f' : YEL) : trail[i].wet ? TEAL : w > 0.5 ? YEL : PINK; g.lineWidth = w * i / trail.length; g.beginPath(); g.moveTo(trail[i - 1].x, -trail[i - 1].y); g.lineTo(trail[i].x, -trail[i].y); g.stroke(); }
    g.globalAlpha = 1;
  }
  const flat = cap.mode === 'on' || cap.mode === 'sliding', big = cam.z ** -0.6;
  Art.at(cap.x, -cap.y, () => Art.capFace(brand, flat), flat ? 0 : cap.x * 1.3 + clock * cap.spin, big);
}
function drawWords() {
  for (const w of words) {
    const pop = w.t < 0.08 ? 0.6 + w.t * 7 : 1, sz = w.size * pop;
    g.save(); g.translate(w.x, -w.y - w.t * 0.5); g.rotate(w.tilt); g.globalAlpha = clamp((0.9 - w.t) * 5, 0, 1);
    if (w.size > 1) Art.burst(1.85 * sz, 0.55, w.color === YEL ? PINK : Art.INK);
    text(w.text, 0, 0, sz, w.color); g.restore();
  }
}
function draw() {
  const z = S * cam.z, floor = H * 0.74;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const j = shake > 0 && !calm ? shake * 22 : 0;
  g.translate(W * 0.47 + (Math.random() - 0.5) * j, floor + (Math.random() - 0.5) * j);
  g.scale(z, z); g.translate(-cam.x, cam.y);
  const x0 = cam.x - W * 0.47 / z - 1, x1 = cam.x + W * 0.53 / z + 1;
  Art.wall(cam, x0, x1, now, cap.x, mode === 'riding');
  if (x0 < 2) Art.bartender(pose, now - poseAt, mood, now, using.id);
  Art.counter(x0, x1, cam.z);
  if (x0 < 2) Art.at(0, 0, () => Art.bottle(brand, false));
  for (const it of bar.items) if (it.x + it.w + 1 > x0 && it.x - 1 < x1) Art.item(it, now);
  if (mode === 'riding' && cap.vx > 28) { // speed lines
    g.strokeStyle = PAPER; g.lineWidth = 0.07; g.globalAlpha = clamp((cap.vx - 28) / 70, 0, 0.6);
    for (let i = 0; i < 9; i++) { const lx = x0 + Math.random() * (x1 - x0), ly = -Math.random() * 14; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx - cap.vx * 0.05, ly); g.stroke(); }
    g.globalAlpha = 1;
  }
  drawCap();
  for (const b of bits) { g.fillStyle = b.color; g.beginPath(); g.arc(b.x, -b.y, b.r * (1 - b.t), 0, TAU); g.fill(); }
  drawWords();
  if (flash > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; }
}

// ---------- loop ----------
function frame(at) {
  const real = clamp((at - last) / 1000, 0, 0.05); last = at; now += real;
  flash -= real; shake = Math.max(0, shake - real); slow -= real;
  if (freeze > 0) freeze -= real;
  else {
    const dt = real * (slow > 0 ? 0.35 : 1);
    if (mode === 'popped' || mode === 'missed' || mode === 'riding') {
      left += dt;
      while (left >= 1 / 240 && cap.mode !== 'stopped') { left -= 1 / 240; clock += 1 / 240; step(cap, bar, 1 / 240, onEvent); }
      if (mode === 'riding') { trail.push({ x: cap.x, y: cap.y, wet: cap.mode === 'sliding' }); if (trail.length > 16) trail.shift(); if (cap.x >= (shouted + 1) * 100) { shouted = Math.floor(cap.x / 100); word(`${shouted * 100} feet!`, cap.x + 2.5, 5.6, PAPER, 1.05); SFX.cheer(); } }
    } else trail.shift();
    for (const b of bits) { b.t += dt * 1.6; b.vy -= 20 * dt; b.x += b.vx * dt; b.y = Math.max(0.05, b.y + b.vy * dt); }
    bits = bits.filter(b => b.t < 1);
  }
  for (const w of words) { w.t += real; w.x += (w.vx || 0) * real * (slow > 0 ? 0.35 : 1); }
  words = words.filter(w => w.t < 0.9);
  const riding = cap.x > 0.3, ease = 1 - Math.exp(-real * 7);
  const z = riding ? clamp(1 - cap.vx / 110 - Math.max(0, cap.y - 5) * 0.03, 0.42, 1) : 1;
  cam.z += (z - cam.z) * ease;
  cam.x += ((riding ? cap.x + 1.4 / cam.z : 0) - cam.x) * (riding ? 1 - Math.exp(-real * 30) : ease);
  cam.y += (Math.max(0, cap.y + 2.5 - H * 0.74 / (S * cam.z)) - cam.y) * ease;
  if (mode === 'riding' || mode === 'ending') $('feet').textContent = `${Math.round(cap.x)} ft`;
  if (mode === 'ending' && now > endAt) showCover();
  draw(); requestAnimationFrame(frame);
}
reset(); openHow(); requestAnimationFrame(frame);
window.capSmack = { get mode() { return mode; }, get cap() { return cap; }, get clock() { return clock; }, get bar() { return bar; } }; // for testing
}
