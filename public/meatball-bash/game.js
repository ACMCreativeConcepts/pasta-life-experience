// Meatball Bash: input, sound, round flow and camera. Rules are in physics.js, art in art.js, chefs in cast.js, wall art in walls.js.
{
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const { PLACES, RED, GREEN, YEL, PAPER, SAUCE, text } = Art;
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
  if (!$('tools').hidden) drawTools();
  if (!$('cast').hidden) drawCast();
  if (!$('lobby').hidden) drawLobby();
  if ($('toolName').textContent) Art.toolPicture($('toolPic'), using.id, dpr);
}
const drawTools = () => { for (const c of $('list').querySelectorAll('canvas')) Art.toolPicture(c, c.dataset.tool, dpr); };
const drawHow = () => { for (const n of [1, 2, 3]) Art.panel($('p' + n), n, dpr); };
addEventListener('resize', resize); resize();
// Lettering is painted into the art, so repaint once the fonts arrive.
Promise.all([document.fonts.load('40px Bangers'), document.fonts.load('700 40px "Barlow Condensed"')]).then(() => { Art.clear(); if (!$('how').hidden) drawHow(); if (!$('cast').hidden) drawCast(); }).catch(() => {});

// ---------- saved bits (this browser only) ----------
let names = {}; // what this player calls each chef, by id; empty means the name they came with
const cleanName = s => String(s).replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 12);
const nameOf = c => (names[c.id] || '').trim() || c.name;
let who = CAST[0], picked = false; // the chef on screen, and whether this player has chosen one
let best = 0, plays = 0, credits = 0, owned = ['spoon'], using = TOOLS[0];
try { best = +localStorage.mbBest || 0; plays = +localStorage.mbPlays || 0; credits = +localStorage.mbCredits || 0;
  owned = TOOLS.filter(k => !k.price || (localStorage.mbTools || '').split(',').includes(k.id)).map(k => k.id);
  const w = CAST.find(c => c.id === localStorage.mbWho); if (w) { who = w; picked = true; }
  using = TOOLS.find(k => k.id === localStorage.mbTool && owned.includes(k.id)) || TOOLS[0]; } catch {}
function save() { try { localStorage.mbBest = best; localStorage.mbPlays = plays; localStorage.mbCredits = credits; localStorage.mbTools = owned.join(); localStorage.mbTool = using.id; } catch {} }
try { const kept = JSON.parse(localStorage.mbNames || '{}'); for (const c of CAST) if (typeof kept?.[c.id] === 'string') names[c.id] = cleanName(kept[c.id]); } catch {}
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
  toss() { tone('sine', 160, 620, 0.14, 0.35); hiss(700, 0.16, 0.5); },
  hit() { hiss(1800, 0.12, 0.9); tone('square', 420, 90, 0.12, 0.16); },
  perfect() { hiss(1400, 0.25, 1.2); tone('square', 700, 60, 0.25, 0.2); tone('triangle', 1400, 2100, 0.4, 0.15, 0.05); },
  bounce() { tone('triangle', 900, 600, 0.06, 0.14); },
  kick() { hiss(2600, 0.16, 0.7); tone('sawtooth', 240, 1100, 0.16, 0.12); },
  towels(row = 1) { hiss(1600, 0.22, 0.6); tone('triangle', 260 + 40 * Math.min(row, 4), 900 + 160 * Math.min(row, 4), 0.2, 0.2); },
  pasta(row = 1) { const up = Math.min(row, 4); tone('sine', 120 + 40 * up, 620 + 200 * up, 0.32 + 0.05 * up, 0.34); hiss(500, 0.12, 0.5); if (row > 1) tone('triangle', 900, 1900, 0.3, 0.14, 0.08); },
  sauce() { hiss(900, 0.6, 0.6); tone('sine', 300, 110, 0.2, 0.2); },
  clang() { tone('square', 1250, 1150, 0.35, 0.1); tone('triangle', 2050, 1900, 0.6, 0.2); hiss(3000, 0.08, 0.6); },
  credit() { tone('square', 990, 990, 0.08, 0.08, 0.12); tone('square', 1480, 1480, 0.22, 0.08, 0.2); },
  cheer() { hiss(1100, 0.7, 0.35); hiss(700, 0.5, 0.3); },
  thud() { tone('sine', 150, 45, 0.25, 0.5); hiss(300, 0.15, 0.6); },
  clink() { tone('triangle', 2300, 1900, 0.3, 0.2); },
  smash() { hiss(4200, 0.4, 1.1); hiss(1500, 0.18, 0.8); tone('triangle', 2600, 1500, 0.3, 0.15); tone('triangle', 3300, 2100, 0.35, 0.1, 0.05); },
  sad() { tone('triangle', 330, 290, 0.2, 0.2); tone('triangle', 260, 170, 0.45, 0.2, 0.22); },
};

// ---------- round state ----------
let shouted = 0; // hundreds of feet the crew has called out
let mode, ball, counter, clock, pose, poseAt, mood, trail, bits, words, shake, freeze, slow, flash, endAt, shownAt = 0, why, cam;
let last = performance.now(), left = 0, now = 0;
function reset() {
  mode = 'ready'; counter = makeCounter((Math.random() * 2 ** 32) >>> 0); counter.extend(80);
  ball = { x: 0, y: T.mouthY, vx: 0, vy: 0, spin: 0, mode: 'on' };
  shouted = 0; clock = 0; pose = 'hold'; poseAt = 0; mood = 'cool'; trail = []; bits = []; words = [];
  shake = freeze = slow = flash = 0; endAt = 0; why = ''; left = 0;
  cam = { x: 0, y: 0, z: 1 };
  signBoard();
  $('cover').hidden = $('how').hidden = $('tools').hidden = $('board').hidden = $('cast').hidden = $('lobby').hidden = true; $('toLobby').hidden = false; $('rack').hidden = false; $('feet').hidden = true; $('hint').hidden = false;
  $('say').textContent = 'Tap to toss the meatball'; showBest(); showTool();
}
// The tool in hand stays on screen all round. Before the toss it is also the way to the tool rack.
function showTool() {
  const b = $('rack'); b.disabled = false; b.className = canEarn() ? 'hot' : ''; $('toolName').textContent = using.name;
  b.setAttribute('aria-label', `Tool: ${using.name}. Change tool`); Art.toolPicture($('toolPic'), using.id, dpr);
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
  mode = 'ending'; why = reason; endAt = now + (ball.x > 0.5 ? 0.9 : 1.2);
}
const SAID = {
  pot: 'Clanged off a stockpot', pan: 'Stopped cold by the skillets', plates: 'Went splat on a stack of plates', rolled: 'Ran out of roll',
  whiff: 'Swing and a miss', dropped: 'You never swung',
};
function showCover() {
  mode = 'over'; shownAt = performance.now();
  const d = ball.x, record = d > best && d > 0.5;
  if (record) best = d;
  enterBoard(d);
  plays++; save(); showBest();
  $('tag').textContent = record ? `New best for ${nameOf(who)}!` : `${nameOf(who)}, meatball ${plays}`;
  $('total').textContent = `${Math.round(d)} ft`;
  $('why').textContent = SAID[why];
  const n = ball.smashes || 0; $('smashed').hidden = !n;
  $('smashed').textContent = `${n} plate stack${n > 1 ? 's' : ''} smashed: +${ball.credits} credits`;
  $('stats').hidden = ball.landed == null;
  $('landed').textContent = `${Math.round(ball.landed || 0)} ft`; $('bounces').textContent = ball.bounces || 0; $('cleared').textContent = ball.cleared || 0;
  const nk = nextTool(); $('rack2').textContent = canEarn() ? 'You can get a new tool!' : nk ? `${nk.price - credits} credits to ${nk.name}` : 'Kitchen tools';
  $('rack2').className = canEarn() ? 'hot' : '';
  const spot = PLACES.filter(p => d >= p[0]).pop(), next = PLACES.find(p => d < p[0]);
  $('place').textContent = spot ? spot[1] : next ? `${Math.ceil(next[0] - d)} ft short of the kitchen crew` : '';
  $('feet').hidden = true; $('cover').hidden = false;
}

const STOPS = { plates: 'SPLAT!', pot: 'CLANG!', pan: 'BONG!' };
function onEvent(e, it) {
  if (e === 'bounce') {
    SFX.bounce(); splat(ball.x, 0.1, ball.sauced ? SAUCE : PAPER, 4, 4);
    if (it.push > 3) { SFX.kick(); word('ZIP!', ball.x + 1.5, 2.2, YEL, 1); splat(ball.x, 0.1, YEL, 12, 11); if (!calm) shake = 0.15; }
  }
  if (e === 'towels' || e === 'pasta') {
    const bowl = e === 'pasta', row = ball.row; it.hitAt = now; bowl ? SFX.pasta(row) : SFX.towels(row);
    const say = bowl ? 'BOING!' : 'WHOOSH!';
    if (row > 1) { word(`${row === 2 ? 'DOUBLE' : row === 3 ? 'TRIPLE' : 'MEGA'} ${say}`, ball.x + 1, 3, YEL, 1.25); words.at(-1).vx = ball.vx * 0.8; splat(ball.x, 0.5, YEL, 20, 11); if (!calm) shake = 0.15; }
    else word(say, ball.x, bowl ? 2.4 : 1.9, bowl ? YEL : GREEN);
    if (bowl) { splat(ball.x, 0.8, '#ffe08a', 14, 9); splat(ball.x, 0.8, SAUCE, 9, 8); } else splat(ball.x, 0.5, PAPER, 9);
  }
  if (e === 'sauce') { SFX.sauce(); word('SPLOOSH!', ball.x + 1, 1.7, RED); splat(ball.x, 0.2, SAUCE, 18); }
  if (e === 'ricochet') { it.kind === 'plates' ? SFX.clink() : SFX.clang(); word('TINK!', ball.x, it.h + 1.4, YEL); splat(ball.x, it.h, YEL, 6); }
  if (e === 'smash') {
    credits += it.credits; save(); showBest(); SFX.credit(); slow = 0.22;
    word(`+${it.credits} credits`, ball.x + 1.5, it.h + 4.4, GREEN, 0.95); words.at(-1).vx = ball.vx * 0.9;
    SFX.smash(); it.hitAt = now; word('KRSSH!', ball.x + 0.5, it.h + 2.2, YEL, 1.5);
    splat(ball.x, ball.y, PAPER, 34, 16); splat(ball.x, ball.y, Art.PLATES[it.shape][1][1], 22, 11); splat(ball.x, ball.y, SAUCE, 10, 9);
    freeze = 0.07; if (!calm) shake = 0.3;
  }
  if (e === 'near') { word('PHEW!', ball.x + 0.8, ball.y + 1.2, PAPER, 0.8); slow = 0.35; }
  if (STOPS[e]) {
    SFX.thud(); if (e === 'plates') SFX.clink(); else SFX.clang();
    word(STOPS[e], ball.x - 0.4, it.h + 1.3, RED, 1.3);
    splat(ball.x, ball.y, SAUCE, 22, 9); shake = 0.3; freeze = 0.08; finish(e);
  }
  if (e === 'rolled') finish('rolled');
  if (e === 'dropped') { SFX.sad(); mood = 'sad'; word('plop', 0.9, 1.2, PAPER, 0.7); finish(why || 'dropped'); }
}

function press(at) {
  wake();
  if (mode === 'tools' || mode === 'board' || mode === 'cast' || mode === 'lobby') return;
  if (mode === 'how') { closeHow(); return; }
  if (mode === 'over') { if (!fresh && performance.now() - shownAt > 450) reset(); return; }
  if (mode === 'ready') {
    mode = 'tossed'; ball = toss(Math.random); ball.tool = using; $('rack').disabled = true; clock = 0; setPose('toss'); SFX.toss();
    word('BLOOP!', 1.5, 3.6, YEL, 0.9); splat(0, T.mouthY, SAUCE, 16, 6);
    $('say').textContent = 'Smack it as it drops to your tool!';
    return;
  }
  if (mode !== 'tossed' || clock < 0.15) return; // one swing only, and forgive a double tap on the toss
  const err = clock + clamp((at - last) / 1000, 0, 0.05) - ball.sweet;
  const grade = smack(ball, err);
  setPose('swing'); $('hint').hidden = true;
  if (grade === 'whiff') { mode = 'missed'; why = 'whiff'; word(err < 0 ? 'Too soon!' : 'Too late!', 1.2, 4.6, RED, 0.8); return; }
  mode = 'riding'; $('feet').hidden = false; mood = 'happy';
  if (grade === 'perfect') {
    SFX.perfect(); word('KRAK!', 0.9, 6.6, YEL, 1.7); splat(0, ball.y, YEL, 26, 12);
    freeze = 0.16; if (!calm) { flash = 0.07; shake = 0.4; }
  } else {
    SFX.hit(); word({ good: 'SMACK!', early: 'Early!', late: 'Late!' }[grade], 0.9, 6.2, grade === 'good' ? GREEN : RED, 1.2);
    splat(0, ball.y, GREEN, 10); freeze = 0.06; shake = 0.15;
  }
}
addEventListener('pointerdown', e => { if (mode === 'how' || mode === 'tools' || mode === 'board' || mode === 'cast' || mode === 'lobby' || e.target.closest('button, a, article')) return; e.preventDefault(); press(performance.now()); }, { passive: false });
addEventListener('keydown', e => {
  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !e.target.closest?.('button, a, input')) { e.preventDefault(); press(performance.now()); }
});
$('again').onclick = () => { if (mode === 'over') { reset(); document.activeElement?.blur(); } };
// ---------- top 5 (this browser only) ----------
// fresh is a score from this round that is on the board but not signed yet. Leaving the card any way signs it.
let top5 = [], fresh = null, mine = null, initials = '';
const tidy = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
try {
  initials = tidy(localStorage.mbInitials || '');
  const saved = JSON.parse(localStorage.mbTop || 'null');
  if (Array.isArray(saved)) top5 = saved.filter(s => s && s.ft > 0).map(s => ({ who: tidy(String(s.who)) || '???', ft: Math.round(s.ft) })).sort((a, b) => b.ft - a.ft).slice(0, 5);
  else if (best >= 1) top5 = [{ who: 'YOU', ft: Math.round(best) }]; // a best from before there was a board
} catch {}
function saveBoard() { try { localStorage.mbTop = JSON.stringify(top5); localStorage.mbInitials = initials; } catch {} }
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
  signBoard(); mode = 'board'; $('cover').hidden = $('lobby').hidden = true; $('toLobby').hidden = false; $('board').hidden = false;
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
function openHow() { signBoard(); mode = 'how'; $('rack').hidden = $('lobby').hidden = true; $('toLobby').hidden = false; $('cover').hidden = true; $('hint').hidden = true; $('how').hidden = false; drawHow(); }
function closeHow() { wake(); if (!picked) { openCast(); return; } reset(); document.activeElement?.blur(); }
// The lobby: the first screen, and one tap away from everywhere else. Leaving mid-round drops that round.
function drawLobby() { Art.portrait($('star'), who.id, dpr, true, using.id); }
function openLobby() {
  reset(); mode = 'lobby';
  for (const id of ['hint', 'rack', 'toLobby']) $(id).hidden = true;
  $('record').textContent = best >= 1 ? `${nameOf(who)} is up. Best: ${Math.round(best)} ft` : `${nameOf(who)} is up`;
  $('mTools').className = canEarn() ? 'hot' : '';
  $('lobby').hidden = false; $('lobby').scrollTop = 0; drawLobby(); $('start').focus({ preventScroll: true });
}
$('toLobby').onclick = () => { wake(); openLobby(); };
$('start').onclick = () => { if (picked || plays) closeHow(); else { wake(); openHow(); } }; // a new player sees how to play first
$('mCast').onclick = () => { wake(); openCast(); };
$('mTools').onclick = () => { wake(); openTools(); };
$('mTop').onclick = () => { wake(); openBoard(); };
$('mHow').onclick = () => { wake(); openHow(); };
// Pick your chef: opens once after the first how to play, and from the results card.
let looking = who;
function openCast() { signBoard(); mode = 'cast'; looking = who; for (const id of ['cover', 'hint', 'feet', 'how', 'rack', 'lobby']) $(id).hidden = true; $('toLobby').hidden = false; $('cast').hidden = false; showCast(); }
function showCast() {
  for (const b of $('faces').children) b.setAttribute('aria-pressed', b.dataset.id === looking.id);
  $('castName').value = names[looking.id] || ''; $('castName').placeholder = looking.name; $('castLine').textContent = looking.line; showNames(); drawCast();
}
function showNames() { $('play').textContent = `Play as ${nameOf(looking)}`; for (const b of $('faces').children) b.lastChild.textContent = nameOf(CAST.find(c => c.id === b.dataset.id)); }
$('castName').oninput = e => {
  if (e.isComposing) return; // let accents and other keyboards finish the letter first
  const v = cleanName($('castName').value); if (v !== $('castName').value) $('castName').value = v;
  names[looking.id] = v; try { localStorage.mbNames = JSON.stringify(names); } catch {} showNames();
};
$('castName').addEventListener('compositionend', () => $('castName').dispatchEvent(new Event('input')));
$('naming').onsubmit = e => { e.preventDefault(); $('castName').blur(); };
function drawCast() { Art.portrait($('poster'), looking.id, dpr, true, using.id); for (const b of $('faces').children) Art.portrait(b.firstChild, b.dataset.id, dpr, false); }
$('faces').append(...CAST.map(c => {
  const b = document.createElement('button'), pic = document.createElement('canvas'), n = document.createElement('span');
  b.dataset.id = c.id; n.textContent = c.name; b.append(pic, n); b.onclick = () => { wake(); looking = c; SFX.clink(); showCast(); }; return b;
}));
$('play').onclick = () => { who = looking; picked = true; try { localStorage.mbWho = who.id; } catch {} SFX.perfect(); closeHow(); };
$('swap').onclick = () => { wake(); openCast(); };
// The tool rack: earn tools with credits and pick which one to swing.
const nextTool = () => TOOLS.find(k => !owned.includes(k.id));
const canEarn = () => TOOLS.some(k => !owned.includes(k.id) && credits >= k.price);
function openTools() { signBoard(); mode = 'tools'; for (const id of ['cover', 'hint', 'feet', 'lobby']) $(id).hidden = true; $('toLobby').hidden = false; $('tools').hidden = false; listTools(); }
function listTools() {
  $('bank').textContent = `${credits} credits`;
  $('list').replaceChildren(...TOOLS.map(k => {
    const row = document.createElement('li'), pic = document.createElement('canvas'), info = document.createElement('div'), name = document.createElement('b'), does = document.createElement('span'), act = document.createElement('button');
    const has = owned.includes(k.id), on = k === using, short = k.price - credits;
    row.className = on ? 'on' : has || short <= 0 ? '' : 'locked'; pic.dataset.tool = k.id; name.textContent = k.name; does.textContent = k.does;
    act.textContent = on ? 'In hand' : has ? 'Use' : short <= 0 ? `Get it: ${k.price}` : `${short} to go`;
    act.disabled = on || (!has && short > 0); act.setAttribute('aria-label', `${k.name}: ${act.textContent}`);
    act.onclick = () => pickTool(k);
    info.append(name, does); row.append(pic, info, act); return row;
  }));
  drawTools();
}
function pickTool(k) {
  if (!owned.includes(k.id)) { if (credits < k.price) return; credits -= k.price; owned.push(k.id); SFX.perfect(); SFX.credit(); } else SFX.clink();
  using = k; save(); showBest(); listTools(); $('done').focus();
}
$('rack').onclick = $('rack2').onclick = () => { wake(); openTools(); };
$('done').onclick = closeHow;
$('go').onclick = closeHow; $('help').onclick = openHow;
$('sound').onclick = () => { muted = !muted; $('sound').textContent = muted ? 'Sound off' : 'Sound on'; };

// ---------- drawing (1 unit = 1 foot, up is negative) ----------
function drawBall() {
  const hot = mode === 'riding' && Math.hypot(ball.vx, ball.vy) >= using.smashSpeed; // on fire: fast enough to break a stack of plates
  if (trail.length > 1) for (const [w, a] of hot ? [[1.25, 0.5], [0.75, 1], [0.36, 1]] : [[0.72, 0.35], [0.42, 1]]) { // comic speed ribbon
    g.lineCap = 'round'; g.globalAlpha = a;
    for (let i = 1; i < trail.length; i++) { g.strokeStyle = hot ? (w > 1 ? '#ff4a1f' : w > 0.5 ? '#ff9a1f' : YEL) : trail[i].sauced ? (w > 0.5 ? '#ff7a4a' : SAUCE) : w > 0.5 ? YEL : PAPER; g.lineWidth = w * i / trail.length; g.beginPath(); g.moveTo(trail[i - 1].x, -trail[i - 1].y); g.lineTo(trail[i].x, -trail[i].y); g.stroke(); }
    g.globalAlpha = 1;
  }
  Art.at(ball.x, -ball.y, () => Art.ball(!!ball.sauced), ball.mode === 'on' ? 0 : ball.x * 1.3 + clock * (ball.mode === 'sliding' ? 0 : ball.spin), cam.z ** -0.5);
}
function drawWords() {
  for (const w of words) {
    const pop = w.t < 0.08 ? 0.6 + w.t * 7 : 1, sz = w.size * pop;
    g.save(); g.translate(w.x, -w.y - w.t * 0.5); g.rotate(w.tilt); g.globalAlpha = clamp((0.9 - w.t) * 5, 0, 1);
    if (w.size > 1) Art.burst(1.85 * sz, 0.55, w.color === YEL ? RED : Art.INK);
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
  Art.wall(cam, x0, x1, now, ball.x, mode === 'riding');
  if (x0 < 2) Art.chef(pose, now - poseAt, mood, now, using.id, who.id);
  Art.counter(x0, x1, cam.z);
  if (mode === 'ready') drawBall(); // resting in the sauce
  if (x0 < 2) Art.saucePot();
  for (const it of counter.items) if (it.x + it.w + 1 > x0 && it.x - 1 < x1) Art.item(it, now);
  if (mode === 'riding' && ball.vx > 28) { // speed lines
    g.strokeStyle = PAPER; g.lineWidth = 0.07; g.globalAlpha = clamp((ball.vx - 28) / 70, 0, 0.6);
    for (let i = 0; i < 9; i++) { const lx = x0 + Math.random() * (x1 - x0), ly = -Math.random() * 14; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx - ball.vx * 0.05, ly); g.stroke(); }
    g.globalAlpha = 1;
  }
  if (mode !== 'ready') drawBall();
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
    if (mode === 'tossed' || mode === 'missed' || mode === 'riding') {
      left += dt;
      while (left >= 1 / 240 && ball.mode !== 'stopped') { left -= 1 / 240; clock += 1 / 240; step(ball, counter, 1 / 240, onEvent); }
      if (mode === 'riding') { trail.push({ x: ball.x, y: ball.y, sauced: ball.sauced }); if (trail.length > 16) trail.shift(); if (ball.x >= (shouted + 1) * 100) { shouted = Math.floor(ball.x / 100); word(shouted % 2 ? `Go ${nameOf(who)}!` : `${shouted * 100} feet!`, ball.x + 2.5, 5.6, PAPER, 1.05); SFX.cheer(); } }
    } else trail.shift();
    for (const b of bits) { b.t += dt * 1.6; b.vy -= 20 * dt; b.x += b.vx * dt; b.y = Math.max(0.05, b.y + b.vy * dt); }
    bits = bits.filter(b => b.t < 1);
  }
  for (const w of words) { w.t += real; w.x += (w.vx || 0) * real * (slow > 0 ? 0.35 : 1); }
  words = words.filter(w => w.t < 0.9);
  const riding = ball.x > 0.3, ease = 1 - Math.exp(-real * 7);
  const z = riding ? clamp(1 - ball.vx / 110 - Math.max(0, ball.y - 5) * 0.03, 0.42, 1) : 1;
  cam.z += (z - cam.z) * ease;
  cam.x += ((riding ? ball.x + 1.4 / cam.z : 0) - cam.x) * (riding ? 1 - Math.exp(-real * 30) : ease);
  cam.y += (Math.max(0, ball.y + 2.5 - H * 0.74 / (S * cam.z)) - cam.y) * ease;
  if (mode === 'riding' || mode === 'ending') $('feet').textContent = `${Math.round(ball.x)} ft`;
  if (mode === 'ending' && now > endAt) showCover();
  draw(); requestAnimationFrame(frame);
}
openLobby(); requestAnimationFrame(frame);
window.meatballBash = { get mode() { return mode; }, get ball() { return ball; }, get clock() { return clock; }, get counter() { return counter; } }; // for testing
}
