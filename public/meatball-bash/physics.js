// Meatball Bash rules: no drawing here, so the feel can be tuned and simulated on its own.
// Units are feet and seconds. x runs down the counter, y is height above the counter top.
const T = {
  gravity: 24, rideGravity: 32,          // feet per second squared; the ride uses real gravity
  drag: 0.0016, lift: 0.0005,           // air resistance (grows with speed squared) and spin curve
  radius: 0.36,
  mouthY: 2.7, smackY: 3.4,            // rim of the sauce pot, and the height the spoon swings at
  popMin: 15, popMax: 18,              // toss speed changes every round
  perfect: 0.035, good: 0.11, reach: 0.22, // timing windows, seconds either side
  bounce: 0.72, grip: 0.3,             // height kept on a bounce, and how hard spin bites the counter
  friction: 12, wetFriction: 1, sauceKick: 10,
  smashSpeed: 42, smashKeep: 0.62, smashSpin: 0.45, // speed that breaks a stack of plates, and what the meatball keeps
  smashCredits: 25,                    // first smash pays 25, the second 50, the third 75 and so on
  plateHeights: [1.9, 1.4, 2.4],
  towelUp: 17, towelPush: 19, towelMin: 38, // towels throw it FARTHER: a low hop with a big shove forward
  pastaUp: 25, pastaTop: 42, pastaKeep: 0.72, pastaMin: 18, // a bowl of pasta throws it HIGHER, and the noodles soak up some speed
  combo: 0.18,                         // extra throw for each helper hit in a row
  clearUntil: 60, gapMin: 14, gapMax: 38,
};

// Kitchen tools, cheapest first. Earned with credits from play only; never sold for money.
// Anything a tool leaves out works like the Wooden Spoon.
const FIRST_TOOL = { speed: 1, perfect: T.perfect, good: T.good, smashSpeed: T.smashSpeed, smashKeep: T.smashKeep, pay: 1 };
const TOOLS = [
  { id: 'spoon', name: 'Wooden Spoon', price: 0, does: 'The one every chef starts with.' },
  { id: 'spatula', name: 'Turbo Spatula', price: 100, does: 'Hits 8% harder.', speed: 1.08 },
  { id: 'ladle', name: 'Steady Ladle', price: 250, does: 'Perfect hits are easier to land.', perfect: 0.055, good: 0.13 },
  { id: 'pin', name: 'Rolling Pin', price: 500, does: 'Smashes at lower speed, slows less, pays double.', smashSpeed: 34, smashKeep: 0.78, pay: 2 },
  { id: 'skillet', name: 'Golden Skillet', price: 1000, does: 'Hits 12% harder and makes perfect easier.', speed: 1.12, perfect: 0.05, good: 0.125 },
].map(k => ({ ...FIRST_TOOL, ...k }));

function makeRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Plates break when the meatball is fast enough. Pots and pans are metal, so they always stop it.
const KINDS = {
  towels: { chance: 0.20, w: 1.9, h: 0.75 },
  pasta:  { chance: 0.15, w: 2.5, h: 0.85 },
  sauce:  { chance: 0.27, w: 5, h: 0 },
  plates: { chance: 0.18, w: 1.2, h: 1.9 },
  pot:    { chance: 0.10, w: 1.7, h: 2 },
  pan:    { chance: 0.10, w: 1.9, h: 1.2 },
};

function makeCounter(seed) {
  const rnd = makeRandom(seed), items = [];
  let next = T.clearUntil;
  return {
    items,
    extend(toX) {
      while (next < toX) {
        let roll = rnd(), kind = 'pan';
        for (const k in KINDS) { if ((roll -= KINDS[k].chance) < 0) { kind = k; break; } }
        const w = KINDS[kind].w * (kind === 'sauce' ? 0.8 + rnd() * 0.5 : 1);
        const look = rnd(), it = { kind, x: next, w, h: KINDS[kind].h, look };
        if (kind === 'plates') { it.shape = Math.floor(look * 101) % 3; it.h = T.plateHeights[it.shape]; }
        items.push(it);
        next += w + T.gapMin + rnd() * (T.gapMax - T.gapMin);
      }
    },
  };
}

function toss(rnd) {
  const vy = T.popMin + rnd() * (T.popMax - T.popMin);
  const sweet = (vy + Math.sqrt(vy * vy - 2 * T.gravity * (T.smackY - T.mouthY))) / T.gravity;
  return { x: 0, y: T.mouthY, vx: 0, vy, sweet, spin: 9, top: 0, mode: 'tossed' };
}

// err is seconds from the sweet spot: negative is early, positive is late.
function gradeHit(err, tool = TOOLS[0]) {
  const e = Math.abs(err);
  if (e > T.reach) return 'whiff';
  if (e <= tool.perfect) return 'perfect';
  if (e <= tool.good) return 'good';
  return err < 0 ? 'early' : 'late';
}

function smack(ball, err) {
  const tool = ball.tool || TOOLS[0], grade = gradeHit(err, tool);
  if (grade === 'whiff') return grade;
  const off = err / T.reach, q = 1 - Math.abs(off);
  const speed = (grade === 'perfect' ? 92 : 22 + 40 * q) * tool.speed;
  const deg = grade === 'perfect' ? 21 : 22 - off * (off < 0 ? 50 : 38);
  const a = deg * Math.PI / 180;
  ball.vx = speed * Math.cos(a); ball.vy = speed * Math.sin(a);
  ball.y = Math.max(ball.y, 2.2); ball.spin = 18;
  ball.top = speed * (grade === 'perfect' ? 2.1 : 1 + 0.7 * q); // topspin, as surface speed in ft/s
  ball.mode = 'flying';
  return grade;
}

// Round stats: landed is where the meatball first came down, on the counter or anything standing on it.
// bounces counts every hop after that, and cleared counts the pots, pans and plates it got past.
const land = ball => { ball.landed ??= ball.x; };
const hop = ball => { land(ball); ball.bounces = (ball.bounces || 0) + 1; };

// row counts towels and pasta bowls hit back to back. Touching anything else in between, the counter included, ends the run.
function help(ball, it) {
  it.used = true;
  ball.y = it.h + T.radius;
  ball.row = (ball.row || 0) + 1;
  const boost = 1 + T.combo * (ball.row - 1);
  if (it.kind === 'pasta') {
    ball.vy = Math.min(T.pastaTop, Math.max(T.pastaUp, Math.abs(ball.vy) * 1.2) * boost);
    ball.vx = Math.max(ball.vx * T.pastaKeep, T.pastaMin);
  } else {
    ball.vy = Math.max(T.towelUp, Math.abs(ball.vy) * 0.75);
    ball.vx = Math.max(ball.vx + T.towelPush * boost, T.towelMin);
  }
  ball.mode = 'flying'; hop(ball);
}

function step(ball, counter, dt, emit) {
  if (ball.mode === 'stopped') return;
  const px = ball.x, py = ball.y, tool = ball.tool || TOOLS[0];
  if (ball.mode !== 'sliding') {
    if (ball.mode === 'tossed') ball.vy -= T.gravity * dt;
    else {
      const v = Math.hypot(ball.vx, ball.vy), ax = -T.drag * v * ball.vx + T.lift * ball.top * ball.vy;
      ball.vy += (-T.rideGravity - T.drag * v * ball.vy - T.lift * ball.top * ball.vx) * dt;
      ball.vx += ax * dt;
    }
    ball.y += ball.vy * dt;
  }
  ball.x += ball.vx * dt;

  if (ball.mode === 'tossed') {
    if (ball.y <= T.radius) { ball.y = T.radius; ball.mode = 'stopped'; emit('dropped'); }
    return;
  }
  counter.extend(ball.x + 60);

  let wet = null;
  for (const it of counter.items) {
    if (it.x > ball.x + 2) break;
    const over = ball.x > it.x && ball.x < it.x + it.w;
    if (it.kind === 'sauce') { if (over) wet = it; continue; }
    if (it.kind === 'towels' || it.kind === 'pasta') {
      if (over && !it.used && ball.y - T.radius <= it.h) { help(ball, it); emit(it.kind, it); return; }
      continue;
    }
    // Things that can stop the meatball
    const touching = ball.x + T.radius > it.x && ball.x - T.radius < it.x + it.w;
    if (touching && !it.used) {
      it.low = Math.min(it.low ?? 99, ball.y - T.radius - it.h);
      if (ball.y - T.radius < it.h) {
        it.used = true;
        if (ball.y > it.h - 0.3 && py >= ball.y) { // came down on top of it
          ball.y = it.h + T.radius;
          ball.vy = Math.max(12, Math.abs(ball.vy) * 0.7); ball.vx *= 0.8; ball.row = 0; hop(ball);
          emit('ricochet', it);
          return;
        }
        if (it.kind === 'plates' && Math.hypot(ball.vx, ball.vy) >= tool.smashSpeed) {
          it.broken = true; ball.smashes = (ball.smashes || 0) + 1;
          it.credits = T.smashCredits * ball.smashes * tool.pay; ball.credits = (ball.credits || 0) + it.credits;
          ball.vx *= tool.smashKeep; ball.vy *= tool.smashKeep; ball.top *= T.smashSpin; ball.row = 0;
          emit('smash', it);
          return;
        }
        ball.mode = 'stopped'; ball.x = px; land(ball);
        emit(it.kind, it);
        return;
      }
    }
    if (!touching && !it.broken && !it.cleared && ball.x > it.x) { it.cleared = true; ball.cleared = (ball.cleared || 0) + 1; }
    if (!touching && it.low < 0.8 && !it.used && !it.passed) { it.passed = true; emit('near', it); }
  }

  const splash = () => { if (!wet.used) { wet.used = true; ball.vx += T.sauceKick; ball.sauced = true; emit('sauce', wet); } };
  if (ball.mode === 'flying' && ball.y <= T.radius) {
    ball.y = T.radius; ball.row = 0; land(ball);
    if (wet) {
      // Skips like a stone when it is quick, slides when it is slow.
      splash();
      ball.vy = Math.abs(ball.vy) * 0.55;
      if (ball.vy < 2.5) { ball.vy = 0; ball.mode = 'sliding'; } else hop(ball);
    } else {
      // Friction acts where the meatball touches the counter. If its surface spins faster than it
      // travels, that friction pushes it forward and uses up spin.
      const hit = Math.abs(ball.vy), most = T.grip * (1 + T.bounce) * hit;
      const push = Math.max(-most, Math.min(most, (ball.top - ball.vx) / 3));
      ball.vx += push; ball.top -= push * 2; ball.vy = hit * T.bounce;
      if (ball.vy < 2.5) { ball.vy = 0; ball.mode = 'sliding'; } else { hop(ball); emit('bounce', { push, hit }); }
    }
  } else if (ball.mode === 'sliding') {
    if (wet) splash();
    ball.vx -= (wet ? T.wetFriction : T.friction) * dt;
    if (ball.vx <= 0.3) { ball.vx = 0; ball.mode = 'stopped'; emit('rolled'); }
  }
}

if (typeof module !== 'undefined') module.exports = { T, TOOLS, makeRandom, makeCounter, toss, gradeHit, smack, step, help };
