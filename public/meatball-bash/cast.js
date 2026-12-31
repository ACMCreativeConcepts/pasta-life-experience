// The chefs players choose from. All three are original characters and play exactly the same.
// Painted look: real proportions, warm light from the right, violet shade on the left.
// Drawings are in feet like the rest of the art: x = 0 is the middle of the body, y = 0 the counter top.
// build: arm size. wide: coat width. trim: coat piping, neckerchief and cuffs [dark, light]. apron: [dark, light].
const WHITES = ['#fffaf0', '#c3b8ce'];
const CAST = [
  { id: 'gia', name: 'Chef Gia', line: 'Tastes everything. Apologizes for nothing.', skin: ['#eaab74', '#b9764c', '#83463c', '#4e2230'], hair: 'long', hat: 'bandana', build: 0.88, wide: 0.9, sleeve: WHITES, trim: ['#a81a16', '#f0402e'], apron: ['#2a1420', '#5a2f3c'],
    look: { shape: 'roxy', iris: '#5a3a1c', brow: ['#2a1420', 0.05], lip: ['#9c1f35', '#d13a4a'], lash: 1, shadow: '#d9622a', nails: '#ff3d2e', fist: 0.94 }, sky: ['#ff8a1f', '#ffc21f'] },
  { id: 'sal', name: 'Big Sal', line: 'Forty years of Sunday sauce.', skin: ['#ffdcb8', '#f0bd95', '#bd7a68', '#80444c'], hair: 'silver', hat: 'toque', build: 1.15, wide: 1.1, sleeve: WHITES, trim: ['#1c6b3a', '#3ecf6a'], apron: ['#8a1a16', '#d8362a'],
    look: { shape: 'dez', iris: '#4a7a9a', brow: ['#a39aa6', 0.09], lip: ['#a0564c', '#c47a68'], ear: 1, fist: 1.08 }, sky: ['#c4241c', '#f0482e'] },
  { id: 'nico', name: 'Nico', line: 'Line cook by day. Loud by night.', skin: ['#b8734a', '#7a4630', '#51282a', '#30141f'], hair: 'mohawk', hat: 'headband', build: 1, wide: 0.98, sleeve: ['#4a4458', '#1d1828'], trim: ['#b8860f', '#ffd21f'], apron: ['#1c5c38', '#36a85c'], black: 1, ink: '#ffd21f',
    look: { shape: 'remy', iris: '#5a3418', brow: ['#140c14', 0.075], lip: ['#6e2f34', '#9c524c'], ear: 1, ring: 1, fist: 0.96 }, sky: ['#1c8a4c', '#4cd67a'] },
];

// The cheering kitchen crew, in the same painted style. shirt: [light, dark]; hold: what they wave.
const CREW = [
  { hair: 'beanie', skin: ['#ffd0a0', '#e0a47a', '#ad6b58', '#6f3a44'], shirt: ['#fffaf0', '#b9afc8'], gear: ['#a81a16', '#f0402e'], wear: 'apron', hold: 'pan', look: { shape: 'dez', iris: '#3a6a8a', brow: ['#7a3a1c', 0.08], lip: ['#94483c', '#bd6a58'], ear: 1, stubble: 1 } },
  { hair: 'afro', skin: ['#b8734a', '#7a4630', '#51282a', '#30141f'], shirt: ['#ffd21f', '#b8800f'], gear: ['#1c5c38', '#36a85c'], wear: 'apron', hold: 'spoon', look: { shape: 'roxy', iris: '#4a2c1c', brow: ['#1a1018', 0.055], lip: ['#8c1f35', '#c93a4a'], lash: 1, nails: '#ffd21f' } },
  { hair: 'bun', skin: ['#ffc494', '#d9966a', '#a35c50', '#663040'], shirt: ['#fff6e4', '#b5a8b4'], gear: ['#1c2a40', '#4a6a8c'], wear: 'apron', hold: 'fork', look: { shape: 'remy', iris: '#4a8a5a', brow: ['#6a1a2c', 0.055], lip: ['#a0263f', '#d6485c'], ear: 1, lash: 1, freckles: 1, nails: '#d6485c' } },
  { hair: 'stache', hat: 'toque', skin: ['#f3bd86', '#cb8c60', '#95543f', '#5f2c33'], shirt: ['#fffaf0', '#b9afc8'], gear: ['#a81a16', '#f0402e'], wear: 'braces', hold: 'towel', look: { shape: 'dez', iris: '#4a2c1c', brow: ['#1c1218', 0.085], lip: ['#8a4438', '#b0624c'], ear: 1, stubble: 1 } },
  { hair: 'afro', hat: 'toque', skin: ['#9a5c3a', '#5d3626', '#3f2024', '#24101a'], shirt: ['#fffaf0', '#b9afc8'], gear: ['#8a4a0f', '#e08a2a'], wear: 'apron', hold: 'pan', look: { shape: 'remy', iris: '#3a2418', brow: ['#140c14', 0.075], lip: ['#6e2f34', '#9c524c'], ear: 1 } },
  { hair: 'long', hat: 'bandana', skin: ['#ffd3a8', '#e2a981', '#b26d5f', '#74384a'], shirt: ['#6fdc8e', '#1c6b3a'], gear: ['#2a1420', '#5a2f3c'], wear: 'apron', hold: 'towel', look: { shape: 'roxy', iris: '#3f9c94', brow: ['#4a2f38', 0.05], lip: ['#a34a55', '#cf7272'], lash: 1, freckles: 1, nails: '#3ecf6a' } },
];

function makeCast(ctx, at) {
  const OUT = '#160d22', RIM = '#ffb067';
  const p = s => new Path2D(s);
  const lin = (x0, y0, x1, y1, ...c) => { const f = ctx().createLinearGradient(x0, y0, x1, y1); c.forEach((k, i) => f.addColorStop(i / (c.length - 1), k)); return f; };
  function fill(path, color, lw = 0.05, stroke = OUT) { const g = ctx(); g.fillStyle = color; g.fill(path); if (lw) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke(path); } }
  function pen(s, color, lw) { const g = ctx(); g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke(p(s)); }
  function clip(path, fn) { const g = ctx(); g.save(); g.clip(path); fn(); g.restore(); }
  const dot = (x, y, r, c, ry = r) => { const g = ctx(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, Math.PI * 2); g.fill(); };

  // ---------- faces: turned a little to the right, centre at 0,0, chin near y = 0.97 ----------
  const FACES = {
    roxy: 'M-.6 -.4C-.63 0 -.56 .3 -.42 .55C-.27 .78 -.02 .97 .16 .97C.32 .97 .47 .76 .55 .52C.6 .36 .67 .16 .66 .02C.65 -.08 .59 -.14 .6 -.24C.64 -.4 .66 -.62 .52 -.82C.3 -1.05 -.2 -1.08 -.42 -.88C-.55 -.75 -.6 -.6 -.6 -.4Z',
    dez: 'M-.62 -.4C-.65 0 -.62 .3 -.55 .52C-.45 .76 -.12 1.03 .12 1.04C.34 1.04 .5 .92 .57 .66C.62 .46 .69 .2 .68 .04C.67 -.08 .61 -.14 .62 -.24C.66 -.42 .67 -.64 .52 -.84C.3 -1.05 -.2 -1.08 -.43 -.88C-.57 -.75 -.62 -.6 -.62 -.4Z',
    remy: 'M-.6 -.4C-.63 0 -.59 .28 -.49 .52C-.36 .78 -.05 1 .15 1C.34 1 .49 .82 .56 .57C.61 .4 .69 .18 .68 .03C.67 -.08 .6 -.14 .61 -.24C.65 -.42 .66 -.62 .52 -.82C.3 -1.05 -.2 -1.08 -.42 -.88C-.55 -.75 -.6 -.6 -.6 -.4Z',
  };
  function eye(x, y, w, h, iris, mood, lash) {
    const open = mood === 'sad' ? 0.62 : mood === 'happy' ? 0.8 : 0.88, t = h * open;
    const e = p(`M${x - w} ${y + h * 0.18}C${x - w * 0.5} ${y - t * 1.25} ${x + w * 0.45} ${y - t * 1.3} ${x + w} ${y}C${x + w * 0.5} ${y + h * 0.75} ${x - w * 0.5} ${y + h * 0.8} ${x - w} ${y + h * 0.18}Z`);
    fill(e, '#fff3e6', 0);
    clip(e, () => {
      dot(x + w * 0.2, y - h * 0.08, h * 0.88, OUT); dot(x + w * 0.2, y - h * 0.05, h * 0.74, iris); dot(x + w * 0.2, y - h * 0.08, h * 0.36, OUT);
      const g = ctx(); g.fillStyle = '#3a184055'; g.fillRect(x - w, y - h * 1.4, w * 2, h * 0.85); dot(x + w * 0.42, y - h * 0.34, h * 0.2, '#fff');
    });
    pen(`M${x - w} ${y + h * 0.18}C${x - w * 0.5} ${y - t * 1.25} ${x + w * 0.45} ${y - t * 1.3} ${x + w} ${y}`, OUT, lash ? 0.06 : 0.045);
    if (lash) pen(`M${x - w} ${y + h * 0.18}L${x - w - 0.07} ${y - h * 0.35}M${x - w * 0.75} ${y - h * 0.35}L${x - w * 0.95} ${y - h * 0.95}`, OUT, 0.035);
    pen(`M${x - w * 0.7} ${y + h * 0.62}C${x - w * 0.2} ${y + h * 0.92} ${x + w * 0.4} ${y + h * 0.85} ${x + w * 0.8} ${y + h * 0.45}`, '#16082260', 0.02);
  }
  function face(c, mood) {
    const k = c.look, [hi, base, sh, deep] = c.skin, f = p(FACES[k.shape]), sad = mood === 'sad', glad = mood === 'happy';
    // ear, mostly behind the cheek
    if (k.ear) { const ear = p('M-.55 -.2C-.72 -.33 -.8 -.12 -.74 .06C-.7 .22 -.6 .32 -.53 .25Z'); fill(ear, lin(-0.8, 0, -0.5, 0, sh, base), 0.045); pen('M-.68 -.12C-.7 0 -.64 .06 -.62 .16', deep, 0.03); }
    fill(f, lin(-0.62, 0.2, 0.66, -0.25, sh, base, hi), 0.055);
    clip(f, () => {
      // planes of shade: temple, under the cheekbone, eye sockets, side of the nose, under the lip
      fill(p('M-.8 -1.2L-.34 -1.1C-.5 -.6 -.42 -.3 -.38 -.1C-.36 .12 -.2 .3 -.1 .46C-.12 .62 -.08 .84 .16 1.1L-.8 1.2Z'), sh + 'c8', 0);
      fill(p('M-.8 -.2C-.5 .1 -.46 .4 -.3 .62C-.2 .8 0 .92 .2 1.1L-.8 1.1Z'), deep + '78', 0);
      fill(p('M-.34 -.28C-.2 -.38 .04 -.36 .14 -.2C.1 -.06 -.02 .04 -.16 .04C-.28 .02 -.36 -.1 -.34 -.28Z'), sh + '90', 0);
      fill(p('M.3 -.24C.4 -.34 .58 -.32 .64 -.2C.6 -.04 .46 0 .38 -.02Z'), sh + '70', 0);
      fill(p('M.2 -.26C.16 -.1 .12 .1 .1 .24C.14 .33 .24 .33 .34 .32C.26 .26 .24 .1 .27 -.2Z'), sh + 'b0', 0);
      fill(p('M.05 .7C.14 .75 .3 .75 .38 .69C.34 .8 .12 .82 .05 .7Z'), sh + 'a0', 0);
      // light: forehead, cheekbone, bridge and tip of the nose, chin
      fill(p('M.1 -.8C.3 -.86 .5 -.76 .54 -.58C.52 -.44 .3 -.46 .14 -.52Z'), hi + '80', 0);
      fill(p('M.44 .06C.54 0 .64 .02 .64 .08C.6 .24 .5 .32 .42 .32C.4 .22 .38 .14 .44 .06Z'), hi + 'b0', 0);
      pen('M.3 -.18C.3 -.04 .34 .1 .35 .2', '#fff0c8a0', 0.05); dot(0.34, 0.22, 0.045, '#fff6dcc0', 0.035);
      dot(-0.16, 0.28, 0.17, '#e8325a16', 0.1); dot(0.5, 0.27, 0.12, '#e8325a16', 0.09); dot(-0.14, 0.27, 0.11, '#e8325a14', 0.07);
      pen('M.68 .04C.66 .3 .6 .5 .54 .66C.46 .84 .34 .97 .16 1', RIM, 0.07);
      if (k.stubble) {
        const g = ctx(); fill(p('M-.6 .2C-.4 .36 -.3 .42 -.12 .42C.1 .36 .36 .36 .48 .42L.66 .3L.6 1.2L-.7 1.2Z'), '#2a1a2c48', 0);
        g.fillStyle = '#22141f80'; for (let i = 0; i < 90; i++) g.fillRect(-0.55 + (i * 0.371) % 1.1, 0.46 + (i * 0.217) % 0.55, 0.018, 0.018);
      }
      if (k.freckles) for (const [x, y] of [[-0.12, 0.16], [-0.03, 0.2], [-0.2, 0.22], [0.46, 0.18], [0.53, 0.14], [0.05, 0.14]]) dot(x, y, 0.016, '#8a4038b0'); // freckles
    });
    // nose
    pen('M.24 -.16C.3 .02 .36 .12 .39 .22C.4 .3 .33 .33 .26 .32', deep, 0.035); pen('M.1 .24C.08 .3 .13 .34 .18 .32', deep, 0.035); dot(0.2, 0.32, 0.04, deep, 0.02); dot(0.33, 0.315, 0.025, deep, 0.015);
    // eyes and brows
    if (k.shades) {
      for (const [d, l] of [['M-.34 -.26L.14 -.28C.16 -.02 .06 .1 -.1 .1C-.26 .1 -.34 -.04 -.34 -.26Z', 0], ['M.27 -.28L.66 -.27C.66 -.04 .6 .08 .47 .08C.34 .08 .27 -.04 .27 -.28Z', 1]]) { const q = p(d); fill(q, lin(0, -0.28, 0.1, 0.1, '#1a1030', '#3a1c50', k.shades), 0.05); clip(q, () => pen(l ? 'M.34 -.3L.3 -.1' : 'M-.2 -.32L-.28 -.02', '#ffffff90', 0.045)); }
      pen('M.13 -.24L.28 -.25M-.33 -.24L-.6 -.16', OUT, 0.05);
    } else {
      if (k.shadow) { pen('M-.28 -.18C-.18 -.31 .02 -.32 .12 -.19', k.shadow + '90', 0.07); pen('M.34 -.2C.42 -.3 .54 -.29 .6 -.2', k.shadow + '90', 0.06); }
      eye(-0.08, -0.12, 0.18, 0.11, k.iris, mood, k.lash); eye(0.46, -0.13, 0.13, 0.1, k.iris, mood, 0);
    }
    const b = k.brow, up = glad ? -0.05 : 0, si = sad ? -0.09 : 0.02, so = sad ? 0.05 : 0;
    pen(`M-.32 ${-0.3 + up + so}C-.2 ${-0.42 + up} -.04 ${-0.42 + up + si} .1 ${-0.33 + up + si}`, b[0], b[1]); pen(`M.32 ${-0.33 + up + si}C.42 ${-0.42 + up + si} .54 ${-0.41 + up} .62 ${-0.31 + up + so}`, b[0], b[1] * 0.9);
    // mouth
    const lip = k.lip;
    if (glad) {
      const m = p('M-.06 .47C.08 .49 .3 .49 .47 .42C.44 .62 .32 .73 .2 .73C.08 .72 -.03 .62 -.06 .47Z'); fill(m, '#4a0f22', 0.035);
      clip(m, () => { fill(p('M-.1 .4L.5 .36L.45 .52C.3 .57 .1 .57 -.02 .53Z'), '#fff6ea', 0); dot(0.22, 0.74, 0.14, '#d1506a', 0.07); });
      pen('M-.06 .47C.06 .45 .16 .43 .21 .45C.27 .42 .38 .42 .47 .42', lip[0], 0.045); pen('M.02 .66C.1 .76 .3 .77 .4 .62', lip[1], 0.055); pen('M-.12 .4C-.14 .46 -.12 .5 -.09 .52', deep + 'a0', 0.03);
    } else {
      const d = sad ? 0.05 : 0, r = sad ? 0.03 : -0.045; // a bit of a smirk when calm
      fill(p(`M-.03 ${0.53 + d}C.08 .47 .15 .44 .2 .46C.26 .43 .34 .46 .43 ${0.51 + r + d}C.32 .53 .1 .54 -.03 ${0.53 + d}Z`), lip[0], 0); fill(p(`M0 ${0.54 + d}C.12 .54 .3 .53 .42 ${0.52 + r + d}C.36 .64 .1 .66 0 ${0.54 + d}Z`), lip[1], 0);
      pen(`M-.05 ${0.53 + d}C.1 .54 .3 .53 .45 ${0.5 + r + d}`, '#2e0a1a', 0.03); pen('M.18 .59L.3 .58', '#ffd8c890', 0.03);
    }
  }

  const curls = (list, light, dark) => { for (const [x, y, r] of list) { pen(`M${x - r} ${y}C${x - r} ${y - r * 1.2} ${x + r} ${y - r * 1.2} ${x + r * 0.8} ${y + r * 0.3}`, light, 0.045); pen(`M${x - r * 0.6} ${y + r * 0.8}C${x} ${y + r * 1.2} ${x + r} ${y + r * 0.8} ${x + r} ${y}`, dark, 0.045); } };
  const CREWHAIR = {
    beanie: { front() {
      fill(p('M-.62 -.4L-.6 .1L-.5 .12L-.44 -.5Z'), '#8a441f', 0.03);
      const beard = p('M-.6 .12C-.45 .3 -.3 .42 -.14 .4C.05 .32 .4 .32 .52 .4L.66 .2C.66 .6 .52 1.12 .14 1.16C-.3 1.12 -.56 .7 -.6 .12Z'); fill(beard, lin(-0.6, 0.6, 0.6, 0.4, '#5e2a18', '#a8501f', '#e88a3c'), 0.045);
      fill(p('M-.04 .5C.1 .46 .32 .46 .44 .48C.4 .64 .06 .66 -.04 .5Z'), '#fff6ea', 0.035); // grin through the beard
      pen('M-.4 .5C-.35 .75 -.2 .9 -.05 1M.0 .78C.1 .9 .25 .92 .36 .8M-.2 .55C-.18 .7 -.1 .8 0 .86', '#ffbe78a0', 0.035);
      const h = p('M-.72 -.42C-.86 -1.1 -.5 -1.62 .05 -1.6C.6 -1.6 .84 -1.1 .74 -.46C.3 -.6 -.3 -.58 -.72 -.42Z'); fill(h, lin(-0.7, -0.6, 0.7, -1.2, '#8a2f14', '#e8702a', '#ffb45a'), 0.055);
      clip(h, () => { for (let i = 0; i < 9; i++) pen(`M${-0.62 + i * 0.16} -.5C${-0.62 + i * 0.15} -1 ${-0.4 + i * 0.11} -1.4 ${-0.1 + i * 0.05} -1.6`, '#7a28149a', 0.03); });
      fill(p('M-.78 -.36C-.4 -.56 .4 -.6 .8 -.42L.8 -.7C.4 -.88 -.4 -.84 -.8 -.64Z'), lin(-0.8, 0, 0.8, 0, '#b5532a', '#ffa24a', '#ffd08a'), 0.05);
    } },
    afro: { back() {
      const h = p('M-.5 .5C-1 .55 -1.3 .2 -1.22 -.15C-1.5 -.5 -1.35 -1 -1.02 -1.15C-.95 -1.6 -.4 -1.85 0 -1.72C.45 -1.88 .95 -1.6 1.02 -1.15C1.35 -.95 1.42 -.5 1.18 -.2C1.25 .15 1 .45 .62 .4Z'); fill(h, lin(-1.2, 0, 1.2, -1.2, '#120a16', '#2c1a2c', '#6a3a48'), 0.06);
      clip(h, () => curls([[-1, -0.4, 0.2], [-0.95, 0.1, 0.2], [-0.8, -0.95, 0.22], [-0.35, -1.4, 0.22], [0.2, -1.45, 0.22], [0.7, -1.2, 0.22], [1, -0.7, 0.2], [1.02, -0.1, 0.2]], '#b0665a90', '#08040c90'));
    }, front() {
      const h = p('M-.64 -.1C-.75 -.5 -.62 -.8 -.42 -.86C-.2 -.76 .2 -.84 .56 -.68C.68 -.5 .7 -.35 .64 -.2C.9 -.5 .85 -1.1 .5 -1.3C0 -1.5 -.7 -1.3 -.86 -.8C-.92 -.5 -.8 -.2 -.64 -.1Z'); fill(h, lin(-0.8, -0.6, 0.7, -1.2, '#160c1a', '#32203a', '#7a4650'), 0.04);
      clip(h, () => curls([[-0.5, -0.95, 0.16], [-0.1, -1.05, 0.17], [0.32, -1, 0.17]], '#c0766090', '#08040c80')); dot(-0.58, 0.44, 0.1, OUT); dot(-0.58, 0.44, 0.07, '#ffd04a');
    } },
    long: { back() {
      const h = p('M.62 -.6C.85 -1.3 .3 -1.55 -.1 -1.48C-.75 -1.5 -1.05 -.95 -1 -.4C-.98 .3 -1.2 .9 -1.05 1.6C-.75 1.85 -.3 1.75 -.1 1.5L.5 1.4C.95 1.5 1.05 1 .9 .6C.8 .2 .85 -.3 .62 -.6Z'); fill(h, lin(-1.1, 1, 0.9, -1, '#1c0c22', '#4a1f38', '#8a3a48'), 0.06);
      clip(h, () => { for (const d of ['M-.85 -.6C-.8 .2 -1 .9 -.8 1.7', 'M-.68 0C-.72 .7 -.8 1.1 -.55 1.7', 'M.75 .2C.85 .7 .8 1.1 .7 1.5']) pen(d, '#d0705a80', 0.05); });
    }, front() {
      const h = p('M-.6 .5C-.72 .1 -.7 -.3 -.5 -.55C-.2 -.62 .1 -.8 .22 -1.02C.34 -.8 .52 -.62 .62 -.5C.72 -.2 .72 0 .7 .2C.88 -.2 .9 -.95 .55 -1.25C.1 -1.55 -.65 -1.4 -.84 -.8C-.96 -.4 -.85 .2 -.6 .5Z'); fill(h, lin(-0.9, 0, 0.8, -1.2, '#2a1028', '#5e2a40', '#b0524c'), 0.05);
      clip(h, () => { for (const d of ['M-.72 .1C-.82 -.4 -.6 -.95 .15 -1.15', 'M-.62 -.3C-.55 -.7 -.2 -.95 .15 -1.05', 'M.3 -1.05C.6 -.9 .75 -.5 .76 -.1']) pen(d, '#ff9a6a90', 0.04); });
    } },
    silver: { front() {
      fill(p('M-.62 .06C-.68 -.1 -.74 -.4 -.68 -.66L-.4 -.72C-.46 -.5 -.46 -.3 -.5 -.1Z'), '#a59cb0', 0.03);
      const beard = p('M-.6 .05C-.5 .28 -.32 .42 -.14 .4C.05 .32 .4 .32 .52 .4L.67 .15C.68 .6 .58 1.2 .12 1.34C-.36 1.24 -.6 .7 -.6 .05Z'); fill(beard, lin(-0.6, 0.8, 0.65, 0.3, '#8a7f9c', '#d9d2dc', '#fff8f0'), 0.05);
      clip(beard, () => { for (const d of ['M-.45 .4C-.4 .8 -.2 1.05 0 1.2', 'M-.28 .5C-.22 .8 -.05 1 .08 1.15', 'M.5 .5C.48 .8 .35 1.02 .2 1.2', 'M.05 .75C.08 .95 .12 1.05 .14 1.2']) pen(d, '#7a6f8ca0', 0.035); });
      fill(p('M-.02 .5C.1 .47 .32 .47 .42 .49C.38 .62 .06 .64 -.02 .5Z'), '#7a2a38', 0.03); fill(p('M-.16 .46C-.04 .32 .12 .32 .21 .38C.3 .32 .44 .33 .55 .44C.42 .48 .3 .46 .21 .45C.1 .46 -.02 .5 -.16 .46Z'), '#efe8ee', 0.035);
      const h = p('M-.7 -.5C-.9 -1 -.6 -1.4 -.2 -1.4C.3 -1.55 .8 -1.3 .76 -.92C.74 -.72 .68 -.6 .6 -.55C.45 -.78 .1 -.82 -.14 -.76C-.36 -.72 -.45 -.6 -.5 -.45Z'); fill(h, lin(-0.7, -0.6, 0.7, -1.2, '#8a7f9c', '#d9d2dc', '#fffaf0'), 0.05);
      clip(h, () => { for (let i = 0; i < 5; i++) pen(`M${0.64 - i * 0.04} ${-0.72 - i * 0.07}C.3 ${-1 - i * 0.07} -.2 ${-1 - i * 0.07} -.6 ${-0.6 - i * 0.12}`, '#7a6f8c90', 0.028); });
    } },
    mohawk: { front() {
      fill(p('M-.62 0C-.7 -.3 -.72 -.6 -.58 -.82C-.3 -1.1 .3 -1.1 .56 -.8L.6 -.6C.3 -.78 -.2 -.78 -.4 -.6C-.48 -.4 -.48 -.2 -.5 -.05Z'), '#1a0e1690', 0);
      const h = p('M-.62 -.75C-.95 -.9 -1 -1.3 -.8 -1.55C-.75 -1.35 -.66 -1.3 -.58 -1.28C-.62 -1.6 -.4 -1.9 -.18 -1.98C-.22 -1.75 -.1 -1.62 0 -1.58C.08 -1.85 .35 -2 .55 -1.95C.42 -1.75 .48 -1.6 .56 -1.52C.7 -1.62 .88 -1.6 .95 -1.5C.8 -1.4 .72 -1 .5 -.72C.2 -.86 -.3 -.88 -.62 -.75Z'); fill(h, lin(-0.8, -0.8, 0.8, -1.7, '#0a5a74', '#15c6c4', '#b8fff0'), 0.055);
      clip(h, () => { for (const d of ['M-.5 -.85C-.65 -1.1 -.7 -1.3 -.72 -1.45', 'M-.2 -.9C-.35 -1.2 -.35 -1.5 -.24 -1.85', 'M.1 -.9C.05 -1.2 .15 -1.6 .42 -1.85', 'M.36 -.85C.4 -1.1 .55 -1.35 .8 -1.5']) pen(d, '#e8fffa90', 0.045); });
      pen('M-.7 .22L-.7 .24', '#e9f1f7', 0.09);
    } },
    bun: { back() {
      const h = p('M-.75 -1.05C-1.15 -1.2 -1.2 -1.75 -.8 -1.9C-.4 -2 -.1 -1.7 -.2 -1.35Z'); fill(h, lin(-1.1, -1.2, -0.2, -1.8, '#4a0f28', '#9c2440', '#e0584c'), 0.055); clip(h, () => { pen('M-1 -1.4C-.9 -1.75 -.5 -1.8 -.35 -1.5M-.85 -1.25C-.8 -1.5 -.6 -1.55 -.5 -1.35', '#ff9a7a90', 0.045); });
    }, front() {
      const h = p('M-.6 .3C-.66 0 -.68 -.3 -.5 -.55C-.2 -.78 .3 -.85 .6 -.5C.66 -.3 .68 -.1 .66 .1C.86 -.3 .85 -1 .5 -1.22C.1 -1.48 -.6 -1.38 -.8 -.85C-.9 -.4 -.78 .1 -.6 .3Z'); fill(h, lin(-0.8, 0, 0.75, -1.2, '#5a1430', '#a82844', '#f0684c'), 0.05);
      clip(h, () => { for (const d of ['M-.7 -.1C-.78 -.6 -.5 -1.1 .1 -1.2', 'M-.55 -.5C-.4 -.85 0 -1 .4 -.95', 'M.1 -1.25C.5 -1.15 .72 -.8 .72 -.4']) pen(d, '#ffb08a90', 0.04); });
    } },
    stache: {
      front() {
        fill(p('M-.6 .06C-.66 -.1 -.72 -.4 -.66 -.66L-.4 -.72C-.46 -.5 -.46 -.3 -.48 -.12Z'), '#2a1a22c0', 0); // fade
        const h = p('M-.68 -.5C-.86 -.95 -.62 -1.3 -.25 -1.36C.2 -1.5 .72 -1.32 .76 -.98C.78 -.82 .7 -.66 .6 -.6C.5 -.76 .3 -.84 .1 -.8C-.12 -.76 -.36 -.74 -.46 -.52C-.5 -.4 -.62 -.4 -.68 -.5Z');
        fill(h, lin(-0.7, -0.6, 0.7, -1.3, '#0e0a16', '#1d1626', '#4a3550'), 0.05);
        clip(h, () => { for (let i = 0; i < 7; i++) pen(`M${0.62 - i * 0.05} ${-0.72 - i * 0.04}C${0.35 - i * 0.06} ${-0.98 - i * 0.05} ${-0.2 - i * 0.03} ${-1 - i * 0.05} ${-0.6 - i * 0.02} ${-0.55 - i * 0.1}`, i % 2 ? '#8a6a90' : '#ffb06770', 0.022); });
        const m = p('M-.08 .47C0 .38 .12 .36 .21 .4C.3 .35 .42 .37 .49 .45C.4 .45 .3 .44 .21 .46C.12 .44 .02 .45 -.08 .47Z'); fill(m, '#1c1218', 0.03); // moustache
        fill(p('M.12 .72C.18 .7 .28 .7 .32 .72L.28 .86C.24 .9 .18 .9 .15 .86Z'), '#1c1218d0', 0);
        pen('M-.7 .22L-.7 .24', '#ffd04a', 0.08);
      },
    },
  };

  // ---------- hats, over the hair ----------
  const HATS = {
    toque() {
      const puff = p('M-.8 -.92C-1.3 -1.05 -1.28 -1.72 -.82 -1.78C-.74 -2.24 -.14 -2.36 .1 -2.04C.42 -2.36 1.02 -2.14 1 -1.72C1.42 -1.58 1.3 -1.06 .8 -.96C.35 -1.14 -.35 -1.12 -.8 -.92Z');
      fill(puff, lin(-1.2, -1, 1.1, -1.8, '#a79bb8', '#ece4ee', '#fffdf6'), 0.055);
      clip(puff, () => { pen('M-.5 -1.05C-.62 -1.4 -.6 -1.6 -.78 -1.76M-.08 -1.1C-.12 -1.5 -.02 -1.8 .1 -2.02M.42 -1.08C.5 -1.4 .7 -1.62 .98 -1.72', '#8d80a090', 0.05); pen('M1.02 -1.66C1.22 -1.5 1.16 -1.2 .86 -1.04', RIM, 0.06); });
      const band = p('M-.76 -.44C-.3 -.66 .35 -.7 .78 -.52L.82 -1.0C.35 -1.18 -.35 -1.16 -.82 -.92Z');
      fill(band, lin(-0.8, 0, 0.8, 0, '#b3a8c2', '#f4eef2', '#fffdf6'), 0.055);
    },
    bandana(c) {
      const [dk, lt] = c.trim || c.gear, red = c.trim ? [dk, lt] : ['#a81a16', '#f0402e'];
      fill(p('M-.74 -.62C-1.05 -.7 -1.3 -.5 -1.38 -.2C-1.2 -.28 -1.1 -.26 -1.02 -.16C-.96 -.3 -.84 -.42 -.7 -.48Z'), red[0], 0.05);
      const h = p('M-.78 -.4C-.98 -1.1 -.62 -1.6 0 -1.58C.6 -1.62 .95 -1.12 .76 -.54C.3 -.72 -.3 -.68 -.78 -.4Z');
      fill(h, lin(-0.8, -0.6, 0.8, -1.3, red[0], red[1], '#ff8a6a'), 0.055);
      clip(h, () => { for (const [x, y] of [[-0.6, -0.75], [-0.25, -0.88], [0.15, -0.9], [0.52, -0.82], [-0.45, -1.15], [-0.05, -1.25], [0.35, -1.2], [0.68, -1.1], [0.1, -1.5]]) { dot(x, y, 0.055, '#fff6e4'); } pen('M-.78 -.5C-.3 -.78 .3 -.82 .78 -.64', '#00000030', 0.05); });
    },
    headband(c) {
      const h = p('M-.72 -.42C-.3 -.64 .3 -.7 .7 -.56L.74 -.82C.3 -.96 -.35 -.92 -.78 -.68Z'); fill(h, lin(-0.7, 0, 0.7, 0, ...c.trim), 0.05);
      fill(p('M-.74 -.6C-1 -.62 -1.16 -.46 -1.24 -.2L-1 -.28L-.94 -.1C-.9 -.3 -.82 -.42 -.72 -.46Z'), c.trim[0], 0.045);
    },
  };


  // ---------- chef's coat ----------
  const flip = (w, fn) => { const g = ctx(); g.save(); g.scale(w, 1); fn(); g.restore(); };
  function body(c) {
    const [hi, base, sh, deep] = c.skin, [lt, dk] = c.sleeve, [t0, t1] = c.trim, edge = c.black ? '#0e0b16' : '#9d90b2';
    flip(c.wide, () => {
      const arm = p('M-.8 -3.72C-1.15 -3.5 -1.34 -2.9 -1.3 -2.1C-1.18 -1.4 -.95 -.9 -.68 -.42L-.24 -.72C-.46 -1.2 -.64 -1.65 -.7 -2.1L-.55 -3.2Z'); // the resting arm, on the shaded side
      fill(arm, lin(-1.35, -2, -0.4, -2, edge, dk), 0.055); clip(arm, () => pen('M-1.2 -2.15C-1 -2 -.9 -2.1 -.7 -2.2M-1.1 -1.75C-.95 -1.65 -.8 -1.7 -.65 -1.85', '#14082a40', 0.05));
    });
    const w = 0.33 * c.wide + 0.04, n = p(`M${-w} -4.9L${-w - 0.02} -4L-.75 -3.72L.8 -3.72L${w + 0.02} -4L${w - 0.04} -4.7Z`); fill(n, lin(-w, 0, w, 0, sh, base, hi), 0.05); clip(n, () => fill(p(`M${-w - 0.1} -5L${w + 0.2} -4.75C.3 -4.25 0 -4.05 ${-w - 0.2} -3.9Z`), deep + 'b0', 0));
    flip(c.wide, () => {
      const coat = p('M-.45 -4C-.85 -3.86 -1.08 -3.66 -1.06 -3.2L-.98 -2.3L-1.02 .1L1.05 .1L1 -2.3L1.1 -3.2C1.1 -3.66 .92 -3.86 .52 -4C.3 -3.72 -.22 -3.72 -.45 -4Z');
      fill(coat, lin(-1, 0, 1.05, -0.8, edge, dk, lt, lt), 0.055);
      clip(coat, () => {
        fill(p('M-1.3 -4.2L-.7 -4.2C-.86 -3 -.66 -1.6 -.8 .2L-1.3 .2Z'), '#14082a38', 0);
        pen('M-.7 -2.9C-.78 -2.5 -.68 -2.2 -.74 -1.8M.8 -2.9C.72 -2.5 .84 -2.2 .76 -1.8', '#14082a38', 0.05);
        pen('M.62 -3.86C.66 -3.4 .62 -2.6 .6 .1M-.38 -3.5C-.46 -3 -.42 -2 -.42 .1', OUT, 0.1); pen('M.62 -3.86C.66 -3.4 .62 -2.6 .6 .1M-.38 -3.5C-.46 -3 -.42 -2 -.42 .1', t1, 0.055); // piping down the flap
        for (const y of [-3.05, -2.55, -2.05]) for (const x of [-0.2, 0.38]) { dot(x, y, 0.085, OUT); dot(x, y, 0.06, t1); dot(x + 0.02, y - 0.02, 0.02, '#ffffffc0'); }
        pen('M1.04 -3.5C1.02 -2.9 .96 -2.3 1 .1', RIM, 0.07);
      });
      const ap = p('M-1 -1.55C-.3 -1.42 .4 -1.42 1.02 -1.58L1.1 .1L-1.08 .1Z'); fill(ap, lin(-0.9, 0, 1, -0.8, c.apron[0], c.apron[1]), 0.055);
      clip(ap, () => { pen('M-.4 -1.4C-.48 -1 -.4 -.5 -.5 .1M.46 -1.4C.4 -1 .5 -.5 .42 .1', '#00000040', 0.06); fill(p('M.62 -.95C.7 -1.08 .86 -1.02 .84 -.86C.94 -.76 .82 -.62 .7 -.68C.56 -.6 .48 -.78 .62 -.95Z'), '#ff3d2e', 0); }); // a sauce splat
      pen('M-1 -1.52C-.3 -1.39 .4 -1.39 1.02 -1.55', OUT, 0.17); pen('M-1 -1.52C-.3 -1.39 .4 -1.39 1.02 -1.55', c.apron[1], 0.1);
      fill(p('M-.62 -1.5L-.24 -1.45L-.18 -.5L-.66 -.56Z'), lin(-0.6, 0, -0.1, 0, '#cfc4d8', '#fffaf0'), 0.04); pen('M-.64 -.72L-.2 -.67M-.64 -.82L-.2 -.77', t1, 0.035); // side towel
      fill(p('M-.5 -4.12L-.72 -3.84L-.4 -3.44L.02 -3.66Z'), lin(-0.7, 0, 0, 0, dk, lt), 0.045); fill(p('M.54 -4.12L.76 -3.82L.46 -3.42L.06 -3.66Z'), lt, 0.045);
      fill(p('M-.4 -4.12C-.16 -3.86 .26 -3.86 .46 -4.14L.4 -3.84C.26 -3.66 -.18 -3.66 -.36 -3.84Z'), lin(-0.4, 0, 0.4, 0, t0, t1), 0.045); fill(p('M.02 -3.74L-.2 -3.36L.04 -3.44L.26 -3.34Z'), t1, 0.045); dot(0.03, -3.72, 0.09, OUT); dot(0.03, -3.72, 0.06, t1); // neckerchief
    });
  }

  function figure(id, mood) {
    const c = CAST.find(k => k.id === id), h = CREWHAIR[c.hair], x = 0.06, y = -5.18, tilt = mood === 'sad' ? 0.07 : mood === 'happy' ? -0.05 : -0.01;
    at(x, y, () => h.back?.(), tilt); body(c); at(x, y, () => { face(c, mood); h.front(); HATS[c.hat]?.(c); }, tilt);
  }

  // ---------- the swinging arm, drawn live ----------
  function taper(ax, ay, bx, by, ra, rb, grow, color) {
    const g = ctx(), a = Math.atan2(by - ay, bx - ax), q = Math.PI / 2; ra += grow; rb += grow;
    g.fillStyle = color; g.beginPath(); g.arc(ax, ay, ra, a + q, a - q); g.arc(bx, by, rb, a - q, a + q); g.closePath(); g.fill();
  }
  function reach(id, sx, sy, ex, ey, hx, hy) {
    const c = CAST.find(k => k.id === id), [hi, base, sh] = c.skin, big = c.build, A = 0.27 * big, B = 0.21 * big, C = 0.14 * big;
    const segs = [[sx, sy, ex, ey, A, B], [ex, ey, hx, hy, B, C]];
    const lx = sx + (ex - sx) * 0.3, ly = sy + (ey - sy) * 0.3;
    taper(lx, ly, ex, ey, A * 0.94, B, 0.055, OUT); taper(...segs[1], 0.055, OUT);
    for (const s of segs) taper(...s, 0, sh);
    for (const [x, y, u, v, r, t] of segs) { taper(x + 0.03, y - r * 0.22, u + 0.03, v - t * 0.22, r * 0.76, t * 0.76, 0, base); taper(x + 0.05, y - r * 0.5, u + 0.05, v - t * 0.5, r * 0.3, t * 0.3, 0, hi); }
    const g = ctx(), m = (a, b, k) => a + (b - a) * k;
    if (c.ink) for (const k of [0.4, 0.52, 0.64]) { const a = Math.atan2(hy - ey, hx - ex) + 0.9, x = m(ex, hx, k), y = m(ey, hy, k); g.strokeStyle = c.ink + 'c8'; g.lineWidth = 0.06; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.cos(a) * 0.12, y - Math.sin(a) * 0.12); g.lineTo(x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12); g.stroke(); }
    const a = Math.atan2(ey - sy, ex - sx), len = Math.hypot(ex - sx, ey - sy) * 0.94, R = A * 1.12, E = A * 1.2; // coat sleeve, rolled at the elbow
    at(sx, sy, () => {
      const s = p(`M0 ${-R}C${len * 0.4} ${-R * 1.12} ${len * 0.8} ${-E} ${len} ${-E}L${len * 1.02} ${E * 0.95}C${len * 0.7} ${E} ${len * 0.3} ${R} 0 ${R}C${-R * 1.1} ${R * 0.9} ${-R * 1.1} ${-R * 0.9} 0 ${-R}Z`);
      fill(s, lin(0, E, 0, -E, c.sleeve[1], c.sleeve[0], c.sleeve[0]), 0);
      clip(s, () => pen(`M${len * 0.35} ${-R * 0.2}C${len * 0.45} 0 ${len * 0.4} ${R * 0.4} ${len * 0.5} ${R}M${len * 0.7} ${-R * 0.3}C${len * 0.78} 0 ${len * 0.7} ${R * 0.4} ${len * 0.78} ${R}`, '#14082a38', 0.05));
      pen(`M${len * 0.12} ${-R * 1.03}C${len * 0.4} ${-R * 1.12} ${len * 0.8} ${-E} ${len} ${-E}L${len * 1.02} ${E * 0.95}C${len * 0.7} ${E} ${len * 0.4} ${R} ${len * 0.3} ${R}`, OUT, 0.055);
      fill(p(`M${len * 0.86} ${-E * 1.12}L${len * 1.06} ${-E * 1.1}L${len * 1.08} ${E * 1.05}L${len * 0.88} ${E * 1.08}Z`), lin(0, E, 0, -E, ...c.trim), 0.05); // cuff
    }, a);
  }

  function fist(c, x, y, ang) { // four fingers wrapped round the key, thumb on top
    const [hi, base, sh, deep] = c.skin, look = c.look, s = look.fist || 0.9;
    at(x, y, () => {
      fill(p('M-.24 -.2C-.1 -.28 .16 -.27 .25 -.17C.31 -.05 .3 .13 .22 .22C.08 .29 -.14 .28 -.24 .2C-.31 .08 -.31 -.1 -.24 -.2Z'), lin(-0.2, 0.25, 0.2, -0.25, sh, base, hi), 0.055);
      pen('M-.11 -.03L-.12 .2M.01 -.04L.01 .22M.13 -.04L.13 .2', deep, 0.032); fill(p('M-.24 -.12C-.1 -.22 .1 -.2 .24 -.1C.28 -.03 .24 .02 .17 .01C.04 -.05 -.1 -.05 -.22 0Z'), lin(-0.2, 0, 0.25, -0.1, base, hi), 0.035);
      if (look.nails) for (const k of [-0.17, -0.05, 0.07, 0.18]) dot(k, 0.2, 0.035, look.nails);
      if (look.ring) { pen('M-.26 .02L-.26 .12', '#14111f', 0.09); dot(0.07, 0.03, 0.035, '#c9d4e4'); }
    }, ang * 0.5, s);
  }
  // One crew member, facing down the bar. y = 0 is the bar top; prop draws whatever they are waving.
  function crew(i, cheer, prop) {
    const c = CREW[i], [hi, base, sh, deep] = c.skin, h = CREWHAIR[c.hair], sleeve = [c.shirt[1], c.shirt[0]], wide = c.look.shape === 'dez' ? 1.08 : 0.94;
    const limb2 = (s, pts, r0, r1, r2, skinFrom) => { // upper arm in the sleeve, forearm bare
      const [a, b, d] = pts; taper(...a, ...b, r0, r1, 0.05, OUT); taper(...b, ...d, r1, r2, 0.05, OUT);
      taper(...b, ...d, r1, r2, 0, s < 0 ? deep : sh); taper(b[0] + 0.03, b[1], d[0] + 0.03, d[1], r1 * 0.72, r2 * 0.75, 0, s < 0 ? sh : base); if (s > 0) taper(b[0] + 0.07, b[1], d[0] + 0.05, d[1], r1 * 0.3, r2 * 0.3, 0, hi);
      if (skinFrom) { taper(...a, ...b, r0, r1 * 1.12, 0, sleeve[0]); taper(a[0] + 0.03, a[1] - 0.03, b[0] + 0.03, b[1] - 0.03, r0 * 0.7, r1 * 0.75, 0, s < 0 ? sleeve[0] : sleeve[1]); }
    };
    const at2 = [0.02, -3.52], tilt = cheer ? -0.06 : 0.02;
    at(...at2, () => h.back?.(), tilt, 0.84);
    for (const s of [-1, 1]) limb2(s, cheer ? [[s * 0.82 * wide, -2.15], [s * 1.32, -2.95], [s * 1.16, -4.2]] : [[s * 0.84 * wide, -2.1], [s * 1.06 * wide, -1.1], [s * 0.95, 0.1]], 0.23 * wide, 0.19 * wide, 0.13, true);
    const nk = p('M-.27 -3.1L-.29 -2.5L-.5 -2.3L.52 -2.3L.3 -2.5L.29 -3Z'); fill(nk, lin(-0.3, 0, 0.3, 0, sh, base, hi), 0.045); clip(nk, () => fill(p('M-.4 -3.2L.5 -3C.2 -2.65 0 -2.55 -.4 -2.45Z'), deep + 'b0', 0));
    const w = wide, body = p(`M-.3 -2.62C${-0.6 * w} -2.5 ${-0.98 * w} -2.42 ${-1 * w} -2.02L${-0.86 * w} .12L${0.86 * w} .12L${1 * w} -2.02C${0.98 * w} -2.42 ${0.6 * w} -2.5 .32 -2.62C.2 -2.36 -.18 -2.36 -.3 -2.62Z`);
    fill(body, lin(-0.95, 0, 0.95, -0.8, c.shirt[1], c.shirt[1], c.shirt[0], c.shirt[0]), 0.055);
    clip(body, () => {
      pen('M-.55 -1.9C-.6 -1.3 -.5 -.8 -.58 0M.6 -1.9C.52 -1.4 .62 -.9 .56 0', '#14082a50', 0.05);
      if (c.wear === 'apron') { pen('M-.46 -1.6L-.3 -2.6M.5 -1.6L.34 -2.6', OUT, 0.17); pen('M-.46 -1.6L-.3 -2.6M.5 -1.6L.34 -2.6', c.gear[1], 0.09); const a = p('M-.6 -1.72C-.2 -1.6 .24 -1.6 .64 -1.74L.76 .2L-.74 .2Z'); fill(a, lin(-0.6, 0, 0.7, -0.6, c.gear[0], c.gear[0], c.gear[1]), 0.05); pen('M-.56 -1.68C-.2 -1.56 .24 -1.56 .6 -1.7', '#ffffff38', 0.035); fill(p('M-.26 -.98L.36 -1L.38 -.5L-.24 -.48Z'), '#ffffff1c', 0.035); pen('M-.08 -.98L-.1 -1.24M.06 -.98L.08 -1.18', '#f4f52c', 0.055); }
      if (c.wear === 'vest') { for (const [d, l] of [['M-1.2 -2.7L-.42 -2.58L-.04 -1.35L-.04 .2L-1.2 .2Z', 0], ['M1.2 -2.7L.44 -2.58L.08 -1.35L.08 .2L1.2 .2Z', 1]]) fill(p(d), l ? lin(0.1, 0, 0.95, -0.6, c.gear[0], c.gear[1]) : lin(-0.95, 0, 0, 0, c.gear[0], c.gear[0]), 0.05); pen('M-.4 -2.5L-.62 -2.1L-.1 -1.3M.42 -2.5L.66 -2.1L.14 -1.3', '#ffffff30', 0.035); for (const y of [-1.0, -0.62, -0.24]) { dot(0.2, y, 0.055, OUT); dot(0.2, y, 0.036, '#ffd04a'); } }
      if (c.wear === 'braces') { for (const s of [-1, 1]) { pen(`M${s * 0.5} .2L${s * 0.42} -2.6`, OUT, 0.22); pen(`M${s * 0.5} .2L${s * 0.42} -2.6`, c.gear[s > 0 ? 1 : 0], 0.14); dot(s * 0.47, -0.9, 0.06, '#ffd04a'); } pen('M.02 -2.35L.02 .1', '#14082a50', 0.035); }
      fill(p('M-1.2 -2.7L-.5 -2.7C-.75 -1.8 -.6 -.8 -.7 .2L-1.2 .2Z'), '#14082a48', 0); pen(`M${0.95 * w} -2.2L${0.82 * w} 0`, RIM + 'd0', 0.05);
    });
    if (c.wear === 'apron') pen('M-.3 -2.6C-.16 -2.34 .2 -2.34 .32 -2.6', OUT, 0.05);
    else { fill(p('M-.32 -2.72L-.5 -2.42L-.16 -2.22L.01 -2.42Z'), c.shirt[1], 0.04); fill(p('M.34 -2.72L.52 -2.42L.2 -2.22L.01 -2.42Z'), c.shirt[0], 0.04); const t = '#1c8a4c'; fill(p('M.01 -2.3L-.27 -2.44L-.27 -2.14ZM.01 -2.3L.3 -2.44L.3 -2.14Z'), t, 0.04); dot(0.01, -2.29, 0.055, t); }
    at(...at2, () => { face(c, cheer ? 'happy' : 'cool'); h.front(); HATS[c.hat]?.(c); }, tilt, 0.84);
    if (cheer) { fist(c, -1.16, -4.3, 0); at(1.16, -4.4, () => prop(c.hold), 0.1); fist(c, 1.16, -4.3, 0); }
  }
  return { figure, reach, fist, crew, lin };
}
