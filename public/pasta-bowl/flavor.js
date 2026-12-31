// Turns a bowl into words. A bowl is { p: pasta letter, s: sauce letter, t: [topping letters], name }.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./menu.js'));

const parts = b => [pick(PASTA, b.p), pick(SAUCE, b.s), ...b.t.map(c => pick(TOPPINGS, c))].filter(Boolean);
const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
const cap = s => s[0].toUpperCase() + s.slice(1);
const total = b => parts(b).reduce((sum, i) => sum.map((v, k) => v + i.m[k]), [0, 0, 0, 0]);

// Four bars, 0 to 5.
function bars(b) {
  const [creamy, heat, fresh, hearty] = total(b), top = v => Math.min(5, Math.round(v));
  return { Creamy: top(creamy), Heat: top(heat), Fresh: top(fresh * 0.7), Hearty: top(hearty * 0.8) };
}
function ranked(b) {
  const sum = {}; for (const i of parts(b)) for (const w in i.words) sum[w] = (sum[w] || 0) + i.words[w] * (GARNISH.includes(i) ? 0.4 : TOPPINGS.includes(i) ? 0.6 : 1); // the sauce leads
  return Object.keys(sum).sort((x, y) => sum[y] - sum[x]);
}
function describe(b) {
  const pasta = pick(PASTA, b.p), sauce = pick(SAUCE, b.s), heat = total(b)[1], w = ranked(b).slice(0, 2);
  const kick = heat >= 6 ? 'seriously hot' : heat >= 4 ? 'properly spicy' : heat ? 'a little kick' : '';
  const head = kick === 'a little kick' ? `${list(w)}, with a little kick` : list([...w, kick].filter(Boolean));
  const tops = b.t.map(c => pick(TOPPINGS, c)).filter(i => i && !GARNISH.includes(i)).sort((x, y) => y.rank - x.rank), stars = tops.slice(0, 3), rest = tops.slice(3);
  let text = `${pasta.say} in ${sauce.say}.`;
  if (stars.length) text += ` ${cap(stars.length === 3 ? `${stars[0].say}, ${stars[1].say}, and ${stars[2].say}` : stars.map(i => i.say).join(', and '))}.`;
  if (rest.length) text += rest.length > 5 ? ` Then ${rest.length} more toppings pile on, because why not.` : ` Plus ${list(rest.map(low))} for good measure.`;
  const finish = GARNISH.filter(i => b.t.includes(i.c)); if (finish.length) text += ` Finished with ${list(finish.map(i => i.say))}.`;
  const m = bars(b);
  text += ' ' + (heat >= 4 ? 'Keep a cold drink close.' : tops.length > 9 ? 'Bring a friend and a big fork.' : m.Creamy >= 4 && m.Hearty >= 4 ? 'Pure comfort. Plan a nap.' : m.Creamy >= 4 ? 'You will want to scrape the bowl.' : m.Hearty >= 4 ? 'Come hungry.' : m.Fresh >= 4 ? 'Big flavor that still feels light.' : tops.length || finish.length ? 'Twirl, bite, repeat.' : 'Simple, and that is the point.');
  return { head: `${cap(head)}.`, text };
}

// ---------- names ----------
const FIRST = { creamy: ['Velvet', 'Smooth', 'Silk'], rich: ['Gold', 'Heavy', 'Big Money'], tangy: ['Red', 'Loud', 'Electric'], smoky: ['Midnight', 'Smoke', 'Backyard'], herby: ['Green', 'Garden', 'Basil'], fresh: ['Fresh', 'Sunny', 'Farm Stand'],
  sweet: ['Sweet', 'Candy Paint', 'Golden Hour'], savory: ['Sunday', 'Boss', 'Uptown'], garlicky: ['Garlic', 'Bold', 'No Kisses'], earthy: ['Forest', 'Deep', 'Underground'], bright: ['Neon', 'Lemon', 'Daylight'], nutty: ['Wild', 'Green', 'Garden'], hot: ['Hot', 'Fire', 'Red Alert'] };
const LAST = ['Drip', 'Mural', 'Remix', 'Riot', 'Anthem', 'Freestyle', 'Tag', 'Twirl', 'Encore', 'Masterpiece', 'Wildstyle', 'Bowl'];
function nameIdea(b, n = Math.floor(Math.random() * 1e6)) {
  const w = total(b)[1] >= 3 && n % 2 ? 'hot' : ranked(b)[Math.floor(n / 7) % 2] || ranked(b)[0] || 'savory', f = FIRST[w];
  return `${f[n % f.length]} ${LAST[Math.floor(n / 3) % LAST.length]}`;
}

// ---------- links: bowl-<pasta><sauce><toppings>-<Name-With-Hyphens> ----------
const NAME_MAX = 28;
const cleanName = s => String(s).normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .,!?&'’-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, NAME_MAX);
function encode(b) {
  const n = cleanName(b.name || '').normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').trim().replace(/ +/g, '-');
  return `bowl-${b.p}${b.s}${b.t.join('')}${n ? `-${n}` : ''}`;
}
function decode(s) {
  const m = /^#?bowl-([a-z])([a-z])([a-z]*)(?:-([A-Za-z0-9-]*))?$/.exec(s || ''); if (!m) return null;
  return tidy({ p: m[1], s: m[2], t: [...m[3]], name: (m[4] || '').replace(/-+/g, ' ') });
}
// Anything from storage or a link goes through here. A bowl whose pasta or sauce is gone comes back unfinished.
function tidy(b) {
  if (!b || typeof b !== 'object') return null;
  const t = Array.isArray(b.t) ? b.t : [];
  return { p: pick(PASTA, b.p) ? b.p : '', s: pick(SAUCE, b.s) ? b.s : '', t: [...new Set(t)].filter(c => pick(TOPPINGS, c)), name: cleanName(b.name || '') };
}
if (typeof module !== 'undefined') module.exports = { bars, describe, nameIdea, encode, decode, tidy, cleanName, NAME_MAX, parts };
