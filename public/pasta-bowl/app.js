// Screens, saving and sharing. The menu is in menu.js, the words in flavor.js, the drawing in art.js.
const SHARE_BASE = location.origin + location.pathname; // where shared links open. Blank means this same page.
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)');
const dpr = () => Math.min(2, window.devicePixelRatio || 1);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---------- saved on this phone ----------
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const read = () => { const a = store.get('pbBowls'); return (Array.isArray(a) ? a : []).filter(b => b && typeof b.id === 'string').map(b => ({ ...tidy(b), id: b.id })); };
const empty = () => ({ p: '', s: '', t: [], name: '' });
const done = b => !!(b.p && b.s), begun = b => !!(b && (b.p || b.s || b.t.length));
const copy = b => ({ ...b, t: [...b.t] });

// ---------- where we are ----------
const SCREENS = ['start', 'build', 'result', 'server', 'sharing', 'bowls'];
const STEPS = [
  { key: 'p', tab: 'Pasta', ask: 'Pick your pasta', tip: 'Choose one.', items: PASTA },
  { key: 's', tab: 'Sauce', ask: 'Pick your sauce', tip: 'Choose one.', items: SAUCE },
  { key: 't', tab: 'Veggies', ask: 'Pile on veggies and cheese', tip: 'As many as you like, or none.', items: VEGGIES },
  { key: 't', tab: 'Protein', ask: 'Add protein', tip: 'As many as you like, or none.', items: PROTEIN },
  { key: 't', tab: 'Garnish', ask: 'Finish it with a garnish', tip: 'The last touch. As many as you like, or none.', items: GARNISH },
];
let bowl = empty();   // the bowl on screen
let mode = 'draft';   // draft: being built. saved: already on this phone. shared: came from a link
let step = 0, screen = 'start', at = 0;
const keepDraft = () => store.set('pbDraft', mode === 'draft' && begun(bowl) ? { ...bowl, step, screen } : mode === 'draft' ? null : store.get('pbDraft'));
function getDraft() { const d = store.get('pbDraft'), b = tidy(d); if (!begun(b)) return null; if (typeof d.id === 'string') b.id = d.id; return { b, step: STEPS[d.step] ? d.step : 0, screen: d.screen }; }

function show(name, focus = true) {
  screen = name; for (const s of SCREENS) $(s).hidden = s !== name;
  document.body.classList.toggle('plain', name === 'server'); $('mine').hidden = name === 'bowls';
  ({ start: drawStart, build: drawBuild, result: drawResult, server: drawServer, sharing: drawShare, bowls: drawShelf })[name]();
  if (mode === 'draft' && ['build', 'result', 'server'].includes(name)) keepDraft();
  scrollTo(0, 0); if (focus) $(name).querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
}
const clearLink = () => { try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch { /* the link just stays in the address */ } };
const alt = b => `Your bowl: ${parts(b).map(label).join(', ') || 'empty so far'}`;

// ---------- the bowl picture ----------
let falling = {}, frame = 0;
function paint(cv, b, opts) { const f = Art.fit(cv, dpr()); if (f) Art.scene(f[0], f[1], f[2], b, opts); }
function drawBowl(added) {
  cancelAnimationFrame(frame); $('bowl').setAttribute('aria-label', alt(bowl)); falling = {};
  const f = Art.fit($('bowl'), dpr()); if (!f) return; const places = Art.place(bowl.t), draw = () => { f[0].clearRect(0, 0, f[1], f[2]); Art.scene(f[0], f[1], f[2], bowl, { falling, places }); };
  if (!added || still.matches) return draw();
  const t0 = performance.now(); falling[added] = 0;
  (function tick(now) { const k = Math.min(1, Math.max(0, (now - t0) / 260)); falling[added] = k * k; draw(); if (k < 1) frame = requestAnimationFrame(tick); })(t0);
}

// ---------- start ----------
function drawStart() {
  const d = getDraft(); $('begin').textContent = d ? 'Keep building my bowl' : 'Start building'; $('fresh').hidden = !d; $('surprise').parentNode.classList.toggle('two', !!d);
  if (!d) $('surprise').style.width = '100%'; else $('surprise').style.width = '';
  paint($('hero'), { p: 'a', s: 'a', t: ['o', 'm', 'i'] });
}
function open(b, m, to, st = 0) { cancelAnimationFrame(frame); bowl = copy(b); mode = m; step = st; $('told').textContent = ''; show(to); }
const startNew = () => { clearLink(); store.set('pbDraft', null); open(empty(), 'draft', 'build'); };
$('begin').onclick = () => { clearLink(); const d = getDraft(); if (d) open(d.b, 'draft', 'build', d.step); else startNew(); };
$('fresh').onclick = $('another').onclick = startNew;
$('surprise').onclick = () => {
  clearLink(); const any = a => a[Math.floor(Math.random() * a.length)].c, some = (a, n) => { const l = a.map(i => i.c), o = []; while (o.length < n) o.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]); return o; };
  const b = { p: any(PASTA), s: any(SAUCE), t: [...some(VEGGIES, 2 + Math.floor(Math.random() * 3)), ...some(PROTEIN, Math.random() < 0.85 ? 1 : 0), ...some(GARNISH, 1 + Math.floor(Math.random() * 2))], name: '' }; open(b, 'draft', 'result');
};
$('home').onclick = () => { clearLink(); if (mode === 'draft') keepDraft(); show('start'); };
$('mine').onclick = () => { clearLink(); show('bowls'); };

// ---------- building ----------
const count = i => { const s = STEPS[i]; return s.key === 't' ? bowl.t.filter(c => pick(s.items, c)).length : bowl[s.key] ? 1 : 0; };
function drawTabs() {
  $('tabs').replaceChildren(...STEPS.map((s, i) => { const n = count(i), b = make('button', { onclick: () => go(i) }, s.tab, make('small', { textContent: s.key === 't' ? (n ? `${n} added` : 'Optional') : n ? '✓ Picked' : 'Pick 1' })); if (i === step) b.setAttribute('aria-current', 'step'); return b; }));
  const last = step === STEPS.length - 1, ok = last ? done(bowl) : STEPS[step].key === 't' || count(step) > 0, need = !bowl.p ? 'a pasta' : 'a sauce';
  $('next').disabled = !ok; $('next').textContent = last ? (ok ? 'See my bowl' : `Pick ${need} first`) : ok ? `Next: ${STEPS[step + 1].tab}` : `Pick ${STEPS[step].key === 'p' ? 'a pasta' : 'a sauce'}`;
}
function drawBuild() {
  const s = STEPS[step]; $('ask').textContent = s.ask; $('tip').textContent = s.tip; drawTabs();
  $('list').replaceChildren(...s.items.map(i => {
    const cv = make('canvas'), b = make('button', { onclick: () => choose(i) }, cv, make('span', { textContent: label(i) })); if (i.note) b.append(make('small', { textContent: i.note })); cv.setAttribute('aria-hidden', 'true'); b.dataset.c = i.c; return b;
  }));
  mark(); drawBowl(); for (const b of $('list').children) Art.icon(b.firstChild, s.key, b.dataset.c, dpr());
}
const mark = () => { const s = STEPS[step]; for (const b of $('list').children) b.setAttribute('aria-pressed', s.key === 't' ? bowl.t.includes(b.dataset.c) : bowl[s.key] === b.dataset.c); };
function choose(i) {
  const k = STEPS[step].key; let added = '';
  if (k === 't') { if (bowl.t.includes(i.c)) bowl.t = bowl.t.filter(c => c !== i.c); else { bowl.t.push(i.c); added = i.c; } } else bowl[k] = i.c;
  if (bowl.auto) { bowl.name = ''; delete bowl.auto; }
  mark(); drawTabs(); drawBowl(added); keepDraft();
}
function go(i) { step = i; show('build'); }
$('back').onclick = () => step ? go(step - 1) : show('start');
$('next').onclick = () => step < STEPS.length - 1 ? go(step + 1) : (($('told').textContent = ''), show('result'));

// ---------- result ----------
const title = () => bowl.name.trim() || 'My Pasta Bowl';
function drawResult() {
  if (!bowl.name && mode === 'draft') { bowl.name = nameIdea(bowl); bowl.auto = true; }
  const d = describe(bowl), b = bars(bowl); $('rname').textContent = title(); $('name').value = bowl.name; $('head').textContent = d.head; $('text').textContent = d.text; $('shown').setAttribute('aria-label', alt(bowl));
  $('bars').replaceChildren(...Object.keys(b).flatMap(k => { const dd = make('dd', {}, ...Array.from({ length: 5 }, (_, i) => make('i', { className: i < b[k] ? 'on' : '' }))); dd.setAttribute('role', 'img'); dd.setAttribute('aria-label', `${b[k]} out of 5`); return [make('dt', { textContent: k }), dd]; }));
  $('parts').replaceChildren(...parts(bowl).map(i => make('li', { textContent: label(i) })));
  $('namer').hidden = mode === 'shared'; if (mode === 'shared') $('told').textContent = 'A friend sent you this bowl. Save it, or change it to make it yours.';
  drawSave(); paint($('shown'), bowl);
}
function drawSave() { const s = mode === 'saved'; $('save').textContent = s ? 'Saved ✓' : bowl.id ? 'Save changes' : 'Save my bowl'; $('save').setAttribute('aria-disabled', s); $('save').style.opacity = s ? 0.75 : ''; }
function named(v) { bowl.name = cleanName(v); delete bowl.auto; $('rname').textContent = title(); if (mode === 'saved') mode = 'draft'; $('told').textContent = ''; drawSave(); keepDraft(); }
$('name').oninput = e => { named(e.target.value); if (e.target.value !== bowl.name && !e.isComposing) e.target.value = bowl.name; };
$('name').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); };
$('idea').onclick = () => { let n = bowl.name; for (let i = 0; i < 9 && n === bowl.name; i++) n = nameIdea(bowl); named(n); bowl.auto = true; $('name').value = bowl.name; };
$('save').onclick = () => {
  if (mode === 'saved') return;
  const all = read(), b = { p: bowl.p, s: bowl.s, t: bowl.t, name: title(), id: bowl.id || `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }, i = all.findIndex(x => x.id === b.id);
  if (i < 0) all.unshift(b); else all[i] = b;
  if (!store.set('pbBowls', all)) { $('told').textContent = 'This phone would not save it. Tap Share to keep the picture or the link.'; return; }
  if (mode === 'draft') store.set('pbDraft', null); clearLink(); bowl = copy(b); mode = 'saved'; drawResult(); $('told').textContent = 'Saved. Find it in My bowls, and show it to your server when you come in.';
};
$('change').onclick = () => { clearLink(); if (mode === 'shared') delete bowl.id; mode = 'draft'; go(0); };
$('serve').onclick = () => show('server'); $('share').onclick = () => show('sharing');
$('sback').onclick = $('shback').onclick = () => show('result');

// ---------- server ----------
function drawServer() {
  $('sname').textContent = title(); const of = l => bowl.t.map(c => pick(l, c)).filter(Boolean).map(i => label(i) + (i.note ? ` (${i.note.toLowerCase()})` : '')).join(', ') || 'None';
  $('order').replaceChildren(...[['Pasta', label(pick(PASTA, bowl.p))], ['Sauce', label(pick(SAUCE, bowl.s))], ['Veggies and cheese', of(VEGGIES)], ['Protein', of(PROTEIN)], ['Garnish', of(GARNISH)]].map(([a, b]) => make('div', {}, make('dt', { textContent: a }), make('dd', { textContent: b }))));
}

// ---------- share ----------
const link = () => `${SHARE_BASE || location.href.split('#')[0]}#${encode({ ...bowl, name: title() })}`;
let file = null;
async function drawShare() {
  const mine = ++at; file = null; $('send').hidden = $('copied').hidden = true; $('url').value = link(); $('pic').alt = `${title()}. ${alt(bowl)}`; $('pic').removeAttribute('src');
  try { await Promise.race([Promise.all([document.fonts.load('40px Bangers'), document.fonts.load('700 40px "Barlow Condensed"')]), new Promise(r => setTimeout(r, 1500))]); } catch { /* plain letters are fine */ }
  if (mine !== at) return; const d = describe(bowl), cv = Art.poster(bowl, title(), d.head, d.text), src = cv.toDataURL('image/jpeg', 0.9); $('pic').src = src;
  try { const bytes = Uint8Array.from(atob(src.split(',')[1]), c => c.charCodeAt(0)); file = new File([bytes], 'my-pasta-bowl.jpg', { type: 'image/jpeg' }); $('send').hidden = !navigator.canShare?.({ files: [file] }); } catch { /* press and hold still works */ }
}
const say = s => { $('copied').textContent = s; $('copied').hidden = false; };
$('send').onclick = async () => { try { await navigator.share({ files: [file], title: title(), text: `${title()}: ${link()}` }); } catch (e) { if (e.name !== 'AbortError') { $('send').hidden = true; say('Sharing is not available here. Press and hold the picture instead.'); } } };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(link()); say('Link copied.'); } catch { $('url').focus(); $('url').select(); say('Press and hold the link to copy it.'); } };
$('url').onfocus = e => e.target.select();

// ---------- my bowls ----------
function drawShelf() {
  const all = read().filter(done); $('none').hidden = all.length > 0; $('where').hidden = !all.length;
  $('shelf').replaceChildren(...all.map(b => {
    const cv = make('canvas'), row = make('div', { className: 'row' }), nm = b.name || 'My Pasta Bowl'; cv.setAttribute('aria-hidden', 'true');
    const buttons = () => row.replaceChildren(make('button', { textContent: 'Show my server', onclick: () => open(b, 'saved', 'server') }), make('button', { textContent: 'Delete', ariaLabel: `Delete ${nm}`, onclick: () => { row.replaceChildren(make('button', { textContent: 'Yes, delete', className: 'sure', onclick: () => { store.set('pbBowls', read().filter(x => x.id !== b.id)); if (bowl.id === b.id) { delete bowl.id; } drawShelf(); $('bowls').querySelector('h1').focus(); } }), make('button', { textContent: 'Keep it', onclick: () => { buttons(); row.lastChild.focus(); } })); row.lastChild.focus(); } }));
    buttons();
    return make('li', {}, cv, make('div', {}, make('button', { className: 'open', onclick: () => open(b, 'saved', 'result') }, make('b', { textContent: nm }), make('span', { textContent: `${pick(PASTA, b.p).short}, ${label(pick(SAUCE, b.s))}${b.t.length ? `, ${b.t.length} topping${b.t.length > 1 ? 's' : ''}` : ''}` })), row));
  }));
  all.forEach((b, i) => paint($('shelf').children[i].firstChild, b));
}

// ---------- go ----------
function fromLink() { const b = decode(location.hash); if (!b || !done(b)) return false; open(b, 'shared', 'result'); return true; }
addEventListener('hashchange', fromLink);
let wide = innerWidth, tall = innerHeight, wait = 0;
addEventListener('resize', () => { if (innerWidth === wide && Math.abs(innerHeight - tall) < 130) return; wide = innerWidth; tall = innerHeight; clearTimeout(wait); wait = setTimeout(() => { if (screen === 'start') drawStart(); if (screen === 'build') { drawBowl(); for (const b of $('list').children) Art.icon(b.firstChild, STEPS[step].key, b.dataset.c, dpr()); } if (screen === 'result') paint($('shown'), bowl); if (screen === 'bowls') read().filter(done).forEach((b, i) => paint($('shelf').children[i].firstChild, b)); }, 120); });
$('name').maxLength = NAME_MAX;
if (!fromLink()) { const d = getDraft(); if (d && ['build', 'result', 'server'].includes(d.screen)) open(d.b, 'draft', d.screen !== 'build' && !done(d.b) ? 'build' : d.screen, d.step); else show('start', false); }
