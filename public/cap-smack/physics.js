// Cap Smack rules: no drawing here, so the feel can be tuned and simulated on its own.
// Units are feet and seconds. x runs down the bar, y is height above the bar top.
const T = {
  gravity: 24, rideGravity: 32,          // feet per second squared; the ride uses real gravity
  drag: 0.0016, lift: 0.0005,           // air resistance (grows with speed squared) and spin curve
  radius: 0.28,
  mouthY: 2.7, smackY: 3.4,            // bottle mouth, and the height the key swings at
  popMin: 15, popMax: 18,              // pop speed changes every round
  perfect: 0.035, good: 0.11, reach: 0.22, // timing windows, seconds either side
  bounce: 0.74, grip: 0.3,             // height kept on a bounce, and how hard spin bites the bar
  friction: 12, wetFriction: 1,
  smashSpeed: 42, smashKeep: 0.62, smashSpin: 0.45, // speed that breaks a beer bottle, and what the cap keeps
  smashCredits: 25,                    // first smash pays 25, the second 50, the third 75 and so on
  beerHeights: [2.5, 2, 3],            // longneck, stubby, tall
  clearUntil: 60, gapMin: 14, gapMax: 38,
};

// Bar keys, cheapest first. Earned with credits from play only; never sold for money.
// Anything a key leaves out works like the House Key.
const HOUSE_KEY = { speed: 1, perfect: T.perfect, good: T.good, smashSpeed: T.smashSpeed, smashKeep: T.smashKeep, pay: 1 };
const KEYS = [
  { id: 'house', name: 'House Key', price: 0, does: 'The one everybody starts with.' },
  { id: 'blade', name: 'Speed Blade', price: 100, does: 'Hits 8% harder.', speed: 1.08 },
  { id: 'steady', name: 'Steady Eddie', price: 250, does: 'Perfect hits are easier to land.', perfect: 0.055, good: 0.13 },
  { id: 'breaker', name: 'Bottle Breaker', price: 500, does: 'Smashes at lower speed, slows less, pays double.', smashSpeed: 34, smashKeep: 0.78, pay: 2 },
  { id: 'last', name: 'Last Call', price: 1000, does: 'Hits 12% harder and makes perfect easier.', speed: 1.12, perfect: 0.05, good: 0.125 },
].map(k => ({ ...HOUSE_KEY, ...k }));

function makeRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Only beer bottles break. Liquor is thick glass and tins are steel, so they stop any cap.
const KINDS = {
  napkins: { chance: 0.40, w: 1.7, h: 0.4 },
  spill:   { chance: 0.31, w: 5, h: 0 },
  bottle:  { chance: 0.17, w: 0.62, h: 2.5 },
  liquor:  { chance: 0.04, w: 0.85, h: 2.8 },
  shaker:  { chance: 0.04, w: 0.8, h: 2.1 },
  purse:   { chance: 0.04, w: 1.9, h: 1.35 },
};

function makeBar(seed) {
  const rnd = makeRandom(seed), items = [];
  let next = T.clearUntil;
  return {
    items,
    extend(toX) {
      while (next < toX) {
        let roll = rnd(), kind = 'purse';
        for (const k in KINDS) { if ((roll -= KINDS[k].chance) < 0) { kind = k; break; } }
        const w = KINDS[kind].w * (kind === 'spill' ? 0.8 + rnd() * 0.5 : 1);
        const look = rnd(), it = { kind, x: next, w, h: KINDS[kind].h, look };
        if (kind === 'bottle') { it.shape = Math.floor(look * 101) % 3; it.h = T.beerHeights[it.shape]; }
        items.push(it);
        next += w + T.gapMin + rnd() * (T.gapMax - T.gapMin);
      }
    },
  };
}

function popCap(rnd) {
  const vy = T.popMin + rnd() * (T.popMax - T.popMin);
  const sweet = (vy + Math.sqrt(vy * vy - 2 * T.gravity * (T.smackY - T.mouthY))) / T.gravity;
  return { x: 0, y: T.mouthY, vx: 0, vy, sweet, spin: 9, top: 0, mode: 'popped' };
}

// err is seconds from the sweet spot: negative is early, positive is late.
function gradeHit(err, key = KEYS[0]) {
  const e = Math.abs(err);
  if (e > T.reach) return 'whiff';
  if (e <= key.perfect) return 'perfect';
  if (e <= key.good) return 'good';
  return err < 0 ? 'early' : 'late';
}

function smack(cap, err) {
  const key = cap.key || KEYS[0], grade = gradeHit(err, key);
  if (grade === 'whiff') return grade;
  const off = err / T.reach, q = 1 - Math.abs(off);
  const speed = (grade === 'perfect' ? 92 : 22 + 40 * q) * key.speed;
  const deg = grade === 'perfect' ? 21 : 22 - off * (off < 0 ? 50 : 38);
  const a = deg * Math.PI / 180;
  cap.vx = speed * Math.cos(a); cap.vy = speed * Math.sin(a);
  cap.y = Math.max(cap.y, 2.2); cap.spin = 18;
  cap.top = speed * (grade === 'perfect' ? 2.1 : 1 + 0.7 * q); // topspin, as rim speed in ft/s
  cap.mode = 'flying';
  return grade;
}

// Round stats: landed is where the cap first came down, on the bar top or anything standing on it.
// bounces counts every hop after that, and cleared counts beer and liquor bottles left standing behind it.
const land = cap => { cap.landed ??= cap.x; };
const hop = cap => { land(cap); cap.bounces = (cap.bounces || 0) + 1; };

function step(cap, bar, dt, emit) {
  if (cap.mode === 'stopped') return;
  const px = cap.x, py = cap.y, key = cap.key || KEYS[0];
  if (cap.mode !== 'sliding') {
    if (cap.mode === 'popped') cap.vy -= T.gravity * dt;
    else {
      const v = Math.hypot(cap.vx, cap.vy), ax = -T.drag * v * cap.vx + T.lift * cap.top * cap.vy;
      cap.vy += (-T.rideGravity - T.drag * v * cap.vy - T.lift * cap.top * cap.vx) * dt;
      cap.vx += ax * dt;
    }
    cap.y += cap.vy * dt;
  }
  cap.x += cap.vx * dt;

  if (cap.mode === 'popped') {
    if (cap.y <= T.radius) { cap.y = T.radius; cap.mode = 'stopped'; emit('dropped'); }
    return;
  }
  bar.extend(cap.x + 60);

  let wet = null;
  for (const it of bar.items) {
    if (it.x > cap.x + 2) break;
    const over = cap.x > it.x && cap.x < it.x + it.w;
    if (it.kind === 'spill') { if (over) wet = it; continue; }
    if (it.kind === 'napkins') {
      if (over && !it.used && cap.y - T.radius <= it.h) {
        it.used = true; it.hitAt = 0;
        cap.y = it.h + T.radius;
        cap.vy = Math.max(19, Math.abs(cap.vy) * 1.05);
        cap.vx = Math.max(cap.vx + 6, 18); cap.mode = 'flying'; hop(cap);
        emit('napkins', it);
        return;
      }
      continue;
    }
    // Things that can stop the cap
    const touching = cap.x + T.radius > it.x && cap.x - T.radius < it.x + it.w;
    if (touching && !it.used) {
      it.low = Math.min(it.low ?? 99, cap.y - T.radius - it.h);
      if (cap.y - T.radius < it.h) {
        it.used = true;
        if (it.kind !== 'purse' && cap.y > it.h - 0.3 && py >= cap.y) {
          cap.y = it.h + T.radius;
          cap.vy = Math.max(12, Math.abs(cap.vy) * 0.7); cap.vx *= 0.8; hop(cap);
          emit('ricochet', it);
          return;
        }
        if (it.kind === 'bottle' && Math.hypot(cap.vx, cap.vy) >= key.smashSpeed) {
          it.broken = true; cap.smashes = (cap.smashes || 0) + 1;
          it.credits = T.smashCredits * cap.smashes * key.pay; cap.credits = (cap.credits || 0) + it.credits;
          cap.vx *= key.smashKeep; cap.vy *= key.smashKeep; cap.top *= T.smashSpin;
          emit('smash', it);
          return;
        }
        cap.mode = 'stopped'; cap.x = px; land(cap);
        emit(it.kind, it);
        return;
      }
    }
    if (!touching && !it.broken && !it.cleared && (it.kind === 'bottle' || it.kind === 'liquor') && cap.x > it.x) { it.cleared = true; cap.cleared = (cap.cleared || 0) + 1; }
    if (!touching && it.low < 0.8 && !it.used && !it.passed) {
      it.passed = true; emit('near', it);
    }
  }

  if (cap.mode === 'flying' && cap.y <= T.radius) {
    cap.y = T.radius; land(cap);
    if (wet) {
      // Skips like a stone when it is quick, slides when it is slow.
      if (!wet.used) { wet.used = true; cap.vx += 9; emit('spill', wet); }
      cap.vy = Math.abs(cap.vy) * 0.55;
      if (cap.vy < 2.5) { cap.vy = 0; cap.mode = 'sliding'; } else hop(cap);
    } else {
      // Friction acts on the rim where it touches the bar. If the rim spins faster than
      // the cap travels, that friction pushes the cap forward and uses up spin.
      const hit = Math.abs(cap.vy), most = T.grip * (1 + T.bounce) * hit;
      const push = Math.max(-most, Math.min(most, (cap.top - cap.vx) / 3));
      cap.vx += push; cap.top -= push * 2; cap.vy = hit * T.bounce;
      if (cap.vy < 2.5) { cap.vy = 0; cap.mode = 'sliding'; } else { hop(cap); emit('bounce', { push, hit }); }
    }
  } else if (cap.mode === 'sliding') {
    if (wet && !wet.used) { wet.used = true; cap.vx += 9; emit('spill', wet); }
    cap.vx -= (wet ? T.wetFriction : T.friction) * dt;
    if (cap.vx <= 0.3) { cap.vx = 0; cap.mode = 'stopped'; emit('rolled'); }
  }
}

if (typeof module !== 'undefined') module.exports = { T, KEYS, makeRandom, makeBar, popCap, gradeHit, smack, step };
