/* Proof: develop, lily bed, page wipe. Vanilla + GSAP core. */
(() => {
window.PROOF = 1;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Q = new URLSearchParams(location.search);
const root = document.documentElement;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
};
const INK = 0xff170505, WHITE = 0xffffffff, FATIGUE = 0xff38665a; /* ABGR */

/* 8x8 Bayer thresholds, 0..1 */
const B8 = (() => {
  let m = [[0]];
  for (let n = 1; n < 8; n *= 2) {
    const r = [];
    for (let y = 0; y < n * 2; y++) { r[y] = []; for (let x = 0; x < n * 2; x++) r[y][x] = 4 * m[y % n][x % n] + [[0, 2], [3, 1]][+(y >= n)][+(x >= n)]; }
    m = r;
  }
  return m.flat().map(v => (v + .5) / 64);
})();
const bayer = (x, y) => B8[(y & 7) * 8 + (x & 7)];

/* smooth value noise, for the uneven edge of wet developer */
const NR = Array.from({ length: 1024 }, (_, i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); });
const noise = (x, y) => {
  const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  const n = (a, b) => NR[(a * 31 + b * 57) & 1023];
  return (n(X, Y) * (1 - u) + n(X + 1, Y) * u) * (1 - v) + (n(X, Y + 1) * (1 - u) + n(X + 1, Y + 1) * u) * v;
};

/* Atkinson error diffusion on a 0..1 float plane; 1 where ink falls */
function atkinson(l, w, h) {
  const o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, n = l[i] > .5 ? 1 : 0, q = (l[i] - n) / 8;
    o[i] = 1 - n;
    if (x + 1 < w) l[i + 1] += q;
    if (x + 2 < w) l[i + 2] += q;
    if (y + 1 < h) { if (x) l[i + w - 1] += q; l[i + w] += q; if (x + 1 < w) l[i + w + 1] += q; }
    if (y + 2 < h) l[i + 2 * w] += q;
  }
  return o;
}
function blur(src, w, h, r) {
  const a = Float32Array.from(src), b = new Float32Array(w * h), k = 2 * r + 1;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) { b[y * w + x] = s / k; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < w; x++) {
      let s = 0; for (let y = -r; y <= r; y++) s += b[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) { a[y * w + x] = s / k; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; }
    }
  }
  return a;
}

/* ---------- Develop ----------
   One small canvas of 2px cells lies over the real photograph. Each cell has a
   level 0..6; a cell is cleared when its level passes its Bayer threshold.
   Levels climb one step every 80ms, so grain breaks up in six steps / 480ms. */
const STEPS = 6, TICK = 80, MW = 128, MH = 96;
class Dev {
  constructor(el) {
    this.el = el; this.img = el.querySelector('img');
    this.brush = el.dataset.dev === 'brush';
    this.key = 'dev:' + el.dataset.key; this.cell = innerWidth < 821 && devicePixelRatio > 1 ? Math.round(1.5 * devicePixelRatio) / devicePixelRatio : 2;
    this.c = document.createElement('canvas'); this.x = this.c.getContext('2d');
    this.act = null; this.timer = 0;
  }
  async start() {
    try { await this.img.decode(); } catch { if (!this.img.naturalWidth) { this.el.classList.add('ready'); return; } }
    this.build();
    this.el.append(this.c); this.el.classList.add('ready');
    let w = this.el.clientWidth, t;
    new ResizeObserver(() => {
      if (this.el.clientWidth === w) return;
      w = this.el.clientWidth; clearTimeout(t);
      t = setTimeout(() => { this.save(); this.build(); }, 120);
    }).observe(this.el);
    if (this.brush) this.hand(); else this.whole();
  }
  build() {
    const { el, img, cell } = this, W = el.clientWidth, H = el.clientHeight;
    if (!W) return;
    const w = this.w = Math.ceil(W / cell), h = this.h = Math.ceil(H / cell), N = w * h;
    this.c.width = w; this.c.height = h;
    this.c.style.width = w * cell + 'px'; this.c.style.height = h * cell + 'px';
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    const pos = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    const tx = t.getContext('2d', { willReadFrequently: true });
    tx.imageSmoothingQuality = 'high';
    tx.drawImage(img, (w - iw) * pos[0], (h - ih) * pos[1], iw, ih);
    const d = tx.getImageData(0, 0, w, h).data, l = new Float32Array(N);
    for (let i = 0; i < N; i++) l[i] = (d[i * 4] * .35 + d[i * 4 + 1] * .5 + d[i * 4 + 2] * .15) / 255;
    /* tone first: stretch, lift the shadows, then local contrast */
    const srt = Float32Array.from(l).sort(), lo = srt[N * .02 | 0], hi = srt[N * .993 | 0];
    const gm = +(el.dataset.gamma || .5), us = +(el.dataset.local || .8);
    for (let i = 0; i < N; i++) l[i] = Math.pow(clamp((l[i] - lo) / (hi - lo), 0, 1), gm);
    const b = blur(l, w, h, Math.max(3, w / 90 | 0));
    for (let i = 0; i < N; i++) l[i] = clamp(l[i] + us * (l[i] - b[i]), 0, 1);
    const ink = atkinson(l, w, h);
    this.out = tx.createImageData(w, h);
    this.px = new Uint32Array(this.out.data.buffer);
    this.base = new Uint32Array(N);
    for (let i = 0; i < N; i++) this.base[i] = ink[i] ? INK : WHITE;
    this.target = new Uint8Array(N); this.level = new Uint8Array(N); this.act = null;
    /* what was developed earlier in the session */
    const m = this.memory = store.get(this.key);
    if (m === 'all') { this.level.fill(STEPS); this.target.fill(STEPS); }
    else if (m) {
      const k = (a, c) => m.charCodeAt(Math.min(MH - 1, c) * MW + Math.min(MW - 1, a)) - 48;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / w * MW - .5, v = y / h * MH - .5, X = Math.max(0, u | 0), Y = Math.max(0, v | 0), f = clamp(u - X, 0, 1), g = clamp(v - Y, 0, 1);
        this.level[y * w + x] = this.target[y * w + x] = Math.round((k(X, Y) * (1 - f) + k(X + 1, Y) * f) * (1 - g) + (k(X, Y + 1) * (1 - f) + k(X + 1, Y + 1) * f) * g);
      }
    }
    this.paint(0, 0, w, h);
  }
  paint(x0, y0, x1, y1) {
    const { w, px, base, level } = this;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * w + x; px[i] = level[i] > bayer(x, y) * STEPS ? 0 : base[i]; }
    this.x.putImageData(this.out, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }
  /* one dab of developer; cx, cy, r in cells */
  dab(cx, cy, r, first = 2) {
    const { w, h, target, level } = this;
    const x0 = clamp(Math.floor(cx - r), 0, w), x1 = clamp(Math.ceil(cx + r), 0, w), y0 = clamp(Math.floor(cy - r), 0, h), y1 = clamp(Math.ceil(cy + r), 0, h);
    if (x1 <= x0 || y1 <= y0) return;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const dx = x - cx, dy = y - cy, e = Math.sqrt(dx * dx + dy * dy) / r;
      if (e >= 1) continue;
      const d = e + noise(x / 11, y / 11) * .34 + noise(x / 4 + 9, y / 4) * .12 - .1;
      if (d >= 1) continue;
      const v = Math.min(STEPS, Math.ceil((1 - d) * 2.1 * STEPS)), i = y * w + x;
      if (v > target[i]) { target[i] = v; if (level[i] < first) level[i] = Math.min(v, first); }
    }
    this.paint(x0, y0, x1, y1);
    const a = this.act;
    this.act = a ? [Math.min(a[0], x0), Math.min(a[1], y0), Math.max(a[2], x1), Math.max(a[3], y1)] : [x0, y0, x1, y1];
    this.run();
  }
  run() { this.timer ||= setInterval(() => this.tick(), TICK); }
  tick() {
    const a = this.act;
    if (!a) { clearInterval(this.timer); this.timer = 0; this.settle(); return; }
    const { w, target, level } = this; let live = false;
    for (let y = a[1]; y < a[3]; y++) for (let x = a[0]; x < a[2]; x++) { const i = y * w + x; if (level[i] < target[i]) { level[i]++; live = true; } }
    if (live) this.paint(...a); else this.act = null;
  }
  settle() {
    /* nearly there: let the last grain go */
    if (this.brush && store.get(this.key) !== 'all') {
      const t = this.target; let s = 0, n = 0;
      for (let i = 0; i < t.length; i += 7) { s += t[i]; n++; }
      if (s / n > STEPS * .93) return this.all();
    }
    this.save();
  }
  save() {
    if (!this.target || store.get(this.key) === 'all') return;
    const { w, h, target } = this; let s = '';
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) s += target[((y + .5) / MH * h | 0) * w + ((x + .5) / MW * w | 0)];
    if (/[1-6]/.test(s)) store.set(this.key, s);
  }
  all() {
    if (!this.target) return;
    this.target.fill(STEPS); this.act = [0, 0, this.w, this.h];
    store.set(this.key, 'all'); this.tick(); this.run();
  }
  /* a pool that spreads from a point in the same six steps */
  pool(cx, cy, r) {
    let n = 0;
    const go = () => { n++; this.dab(cx, cy, r * Math.pow(n / STEPS, .55), 1); if (n < STEPS) setTimeout(go, TICK); };
    go();
  }
  hand() {
    const { el } = this;
    let last = null, queue = null, raf = 0;
    const at = e => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / this.cell, (e.clientY - r.top) / this.cell]; };
    const stroke = (a, b) => {
      const r = clamp(this.w * .1, 28, 56), n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * .4)));
      for (let i = 1; i <= n; i++) this.dab(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r);
    };
    const flush = () => { raf = 0; if (queue) { stroke(last || queue, queue); last = queue; queue = null; } };
    el.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; queue = at(e); raf ||= requestAnimationFrame(flush); });
    el.addEventListener('pointerleave', () => { last = queue = null; });
    el.addEventListener('click', e => { if (e.detail === 0) this.all(); else this.pool(...at(e), this.w * .26); });
    const demo = Q.get('demo'), seed = el.dataset.seed.split(',').map(Number);
    if (demo === 'full') return this.all();
    if (demo === 'half') {
      const P = [[.0, .1], [.2, .28], [.12, .55], [.28, .66], [.42, .32], [.5, .1], [.58, .4], [.44, .64], [.66, .62]].map(p => [p[0] * this.w, p[1] * this.h]);
      for (let i = 1; i < P.length; i++) stroke(P[i - 1], P[i]);
      return;
    }
    if (!this.memory) setTimeout(() => this.pool(seed[0] * this.w, seed[1] * this.h, this.w * +seed[2]), 700);
  }
  whole() {
    const { el } = this;
    if (el.tagName !== 'BUTTON') return;
    const go = () => { if (store.get(this.key) !== 'all') this.all(); };
    el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') go(); });
    el.addEventListener('click', go);
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) go(); });
    if (Q.get('demo') === 'full') go();
  }
}
const devs = new Map();
document.querySelectorAll('.dev').forEach(el => {
  if (RM) return el.classList.add('ready');
  const d = new Dev(el); devs.set(el, d); d.start();
});

/* ---------- Cover beside the hovered title ---------- */
const follow = document.querySelector('.follow');
if (follow && window.gsap && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const X = gsap.quickTo(follow, 'x', { duration: .36, ease: 'power3' }), Y = gsap.quickTo(follow, 'y', { duration: .36, ease: 'power3' });
  document.querySelectorAll('.toc a[data-cover]').forEach(a => {
    const cover = follow.querySelector(`[data-key="${a.dataset.cover}"]`);
    const spot = e => {
      /* clear of every title in the list, so a cover never hides words */
      const right = Math.max(...[...a.closest('.toc').querySelectorAll('.mk')].map(n => n.getBoundingClientRect().right));
      return [Math.min(Math.max(e.clientX + 36, right + 28), innerWidth - 396), clamp(e.clientY - 132, 12, innerHeight - 276)];
    };
    a.addEventListener('pointerenter', e => {
      follow.querySelectorAll('.on').forEach(n => n.classList.remove('on'));
      cover.classList.add('on'); follow.classList.add('on');
      const [x, y] = spot(e); X(x, x); Y(y, y);
      const d = devs.get(cover); if (d && store.get(d.key) !== 'all') setTimeout(() => d.all(), 120);
    });
    a.addEventListener('pointermove', e => { const [x, y] = spot(e); X(x); Y(y); });
    a.addEventListener('pointerleave', () => follow.classList.remove('on'));
  });
}

/* ---------- Lily bed: two plates drawn as vector, each dithered ---------- */
function bed(box) {
  const cell = innerWidth < 821 ? 2 : 3, W = Math.ceil(box.clientWidth / cell), H = Math.ceil(box.clientHeight / cell), U = H / 200, TAU = Math.PI * 2;
  let seed = 11;
  const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647; };
  const plate = () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'; return x;
  };
  const K = plate(), G = plate(), both = f => { f(K); f(G); }, g = v => `rgba(0,0,0,${v})`;
  const line = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };
  /* a tapered blade along a bent centreline */
  const blade = (len, wid, curl, a, b, bend = 2) => {
    const L = [], R = [], C = [], n = 24, norm = Math.pow(a / (a + b), a) * Math.pow(b / (a + b), b);
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = len * (t - Math.abs(curl) * .22 * Math.pow(t, bend)), y = curl * len * Math.pow(t, bend) * .55;
      const tx = 1 - Math.abs(curl) * .22 * bend * Math.pow(t, bend - 1), ty = curl * .55 * bend * Math.pow(t, bend - 1), m = Math.hypot(tx, ty), w = wid * Math.pow(t, a) * Math.pow(1 - t, b) / norm / 2;
      C.push([x, y]); L.push([x - ty / m * w, y + tx / m * w]); R.push([x + ty / m * w, y - tx / m * w]);
    }
    const p = line(L.concat(R.reverse())); p.closePath();
    return { p, C, c: line(C) };
  };
  const place = (x, y, rot, f, sy = 1, tilt = 0) => both(c => { c.save(); c.translate(x, y); c.rotate(tilt); c.scale(1, sy); c.rotate(rot); f(c); c.restore(); });
  const tepal = (x, y, rot, len, wid, curl, dark = 0, sy, tilt, bend) => {
    const b = blade(len, wid, curl, .75, .92, bend);
    place(x, y, rot, c => {
      c.fillStyle = '#fff'; c.fill(b.p);
      c.save(); c.clip(b.p);
      const r = c.createLinearGradient(0, 0, len, 0);
      if (c === K) { r.addColorStop(0, g(.6 + dark)); r.addColorStop(.28, g(.12 + dark)); r.addColorStop(.6, g(dark * .5)); r.addColorStop(1, g(.04 + dark * .7)); }
      else { r.addColorStop(0, g(.9)); r.addColorStop(.36, g(.2)); r.addColorStop(.7, g(0)); r.addColorStop(1, g(.1)); }
      c.fillStyle = r; c.fillRect(-wid, -len * 1.4, len * 1.5, len * 2.8);
      if (c === K) { c.strokeStyle = g(.22); c.lineWidth = wid * .28; c.translate(0, wid * .4); c.stroke(b.c); }
      c.restore();
      if (c !== K) return;
      c.strokeStyle = g(1); c.lineWidth = Math.max(1.3, len * .022); c.stroke(b.p);
      c.lineWidth = Math.max(1, len * .014); c.stroke(line(b.C.slice(2, 19)));
      c.fillStyle = g(1);
      for (let i = 0; i < 8; i++) { const q = b.C[4 + (i >> 1)]; c.beginPath(); c.arc(q[0], q[1] + (i % 2 ? 1 : -1) * wid * (.11 + .055 * (i % 3)), Math.max(.8, len * .013), 0, TAU); c.fill(); }
    }, sy, tilt);
  };
  const stamens = (x, y, dir, len, spread, n) => {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - .5, a = dir + u * spread, l = len * (1 - Math.abs(u) * .25);
      const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l + Math.abs(u) * len * .12, mx = x + Math.cos(dir + u * spread * .5) * l * .6, my = y + Math.sin(dir + u * spread * .5) * l * .6;
      const f = new Path2D(); f.moveTo(x, y); f.quadraticCurveTo(mx, my, ex, ey);
      both(c => { c.strokeStyle = '#fff'; c.lineWidth = Math.max(3, len * .09); c.stroke(f); });
      K.strokeStyle = g(1); K.lineWidth = Math.max(1.1, len * .026); K.stroke(f);
      both(c => { c.save(); c.translate(ex, ey); c.rotate(a + Math.PI / 2 + u * .8); c.fillStyle = c === K ? g(1) : '#fff'; c.beginPath(); c.ellipse(0, 0, len * .13, len * .05, 0, 0, TAU); c.fill(); c.restore(); });
    }
  };
  /* open flower, three-quarter view: three outer tepals, three inner */
  const open = (x, y, s, tilt) => {
    const o = rnd(-.12, .12), third = TAU / 3, sy = .76;
    [0, 1, 2].forEach(i => tepal(x, y, Math.PI / 2 + i * third + o + third / 2, s * 1.06, s * .33, i % 2 ? .5 : -.5, .13, sy, tilt, 2.6));
    [0, 1, 2].forEach(i => tepal(x, y, Math.PI / 2 + i * third + o, s * 1.04, s * .46, i % 2 ? .42 : -.36, 0, sy, tilt, 2.6));
    both(c => { c.fillStyle = g(c === K ? .8 : 1); c.beginPath(); c.ellipse(x, y, s * .08, s * .06, tilt, 0, TAU); c.fill(); });
    stamens(x, y, -Math.PI / 2 + tilt + .25, s * .6, 2.5, 6);
  };
  /* trumpet, side view: the shape the monogram borrows */
  const trumpet = (x, y, s, rot) => {
    const u = -Math.PI / 2 + rot;
    tepal(x, y, u - .1, s * 1.06, s * .26, -.5, .2, 1, 0, 3); tepal(x, y, u + .1, s * 1.06, s * .26, .5, .2, 1, 0, 3);
    stamens(x + Math.cos(u) * s * .5, y + Math.sin(u) * s * .5, u, s * .66, .95, 3);
    tepal(x, y, u - .3, s * 1.1, s * .32, -1.25, .1, 1, 0, 3.4); tepal(x, y, u + .3, s * 1.1, s * .32, 1.25, .1, 1, 0, 3.4);
    tepal(x, y, u, s * .86, s * .4, .16, 0, 1, 0, 3);
  };
  const leaf = (x, y, rot, len, wid, curl, tone) => {
    const b = blade(len, wid, curl, .5, .9);
    place(x, y, rot, c => {
      c.fillStyle = '#fff'; c.fill(b.p);
      if (c === G) { c.fillStyle = g(tone); c.fill(b.p); return; }
      c.save(); c.clip(b.p); c.strokeStyle = g(.45); c.lineWidth = wid * .5; c.translate(0, wid * .35); c.stroke(b.c); c.restore();
      c.strokeStyle = g(.95); c.lineWidth = 1.1; c.stroke(b.c);
    });
  };
  const stem = (x0, y0, x1, y1, w, leaves) => {
    const mx = (x0 + x1) / 2 + (x0 - x1) * .35, my = (y0 + y1) / 2;
    for (let i = 0; i < leaves; i++) {
      const t = .1 + i / leaves * .72, q = 1 - t, side = i % 2 ? 1 : -1;
      leaf(q * q * x0 + 2 * q * t * mx + t * t * x1, q * q * y0 + 2 * q * t * my + t * t * y1, -Math.PI / 2 + side * rnd(.5, .95), rnd(44, 68) * (1 - t * .35) * U, rnd(6, 10) * U, side * rnd(.3, .8), rnd(.55, 1));
    }
    const p = new Path2D(); p.moveTo(x0, y0); p.quadraticCurveTo(mx, my, x1, y1);
    both(c => { c.strokeStyle = '#fff'; c.lineWidth = w + 2.4; c.stroke(p); });
    G.strokeStyle = g(1); G.lineWidth = w; G.stroke(p);
    K.save(); K.translate(w * .4, 0); K.strokeStyle = g(.85); K.lineWidth = Math.max(1, w * .3); K.stroke(p); K.restore();
  };

  /* flood, undergrowth, then flowers back to front */
  const fl = G.createLinearGradient(0, H * .3, 0, H); fl.addColorStop(0, g(0)); fl.addColorStop(.5, g(.3)); fl.addColorStop(1, g(.8)); G.fillStyle = fl; G.fillRect(0, 0, W, H);
  for (let x = -10; x < W + 10; x += 7 * U) leaf(x + rnd(-4, 4), H + 6, -Math.PI / 2 + rnd(-.45, .45), rnd(.34, .66) * H, rnd(7, 12) * U, rnd(-.6, .6), rnd(.35, .85));
  const n = Math.max(3, Math.round(W / (62 * U))), step = W / n, ys = [.34, .56, .27, .6, .4, .3, .58, .36], kinds = 'otobotobtoob', F = [];
  for (let i = 0; i < n; i++) F.push({ x: step * (i + .5) + rnd(-.12, .12) * step, y: H * ys[i % 8], k: kinds[(i * 5 + 1) % 12], r: rnd(-.35, .35), i });
  F.sort((a, b) => a.y - b.y);
  F.forEach(f => stem(f.x + rnd(-14, 14) * U, H + 4, f.x, f.y + (f.k === 'o' ? 0 : 22) * U, 3.4 * U, 6));
  F.forEach(f => {
    if (f.i % 2) { const d = f.i % 4 > 1 ? 1 : -1, bx = f.x + d * 27 * U, by = f.y + 56 * U; stem(f.x, f.y + 92 * U, bx, by, 2 * U, 0); tepal(bx, by, -Math.PI / 2 + d * .3, 36 * U, 13 * U, d * .12, .06); }
    if (f.k === 'o') open(f.x, f.y, rnd(44, 52) * U, f.r * .7);
    else trumpet(f.x, f.y + 24 * U, (f.k === 't' ? rnd(56, 64) : 46) * U, f.r);
  });

  const read = c => { const d = c.getImageData(0, 0, W, H).data, l = new Float32Array(W * H); for (let i = 0; i < l.length; i++) l[i] = d[i * 4] / 255; return atkinson(l, W, H); };
  const k = read(K), gr = read(G), out = new ImageData(W, H), px = new Uint32Array(out.data.buffer);
  for (let i = 0; i < px.length; i++) px[i] = k[i] ? INK : gr[i] ? FATIGUE : 0;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.style.cssText = `width:${W * cell}px;height:${H * cell}px`;
  c.getContext('2d').putImageData(out, 0, 0); box.replaceChildren(c);
}
const bedBox = document.querySelector('.bed');
if (bedBox) {
  bed(bedBox); let w = innerWidth, t;
  addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(() => bed(bedBox), 160); });
}

/* ---------- Page wipe ---------- */
const CELL = 6, BAND = 30;
let sheet;
function makeSheet() {
  if (!sheet) { sheet = document.createElement('canvas'); sheet.className = 'sheet'; sheet.setAttribute('aria-hidden', 'true'); document.body.append(sheet); }
  const w = Math.ceil(innerWidth / CELL), v = Math.ceil(innerHeight / CELL), h = v + BAND * 2;
  sheet.width = w; sheet.height = h; sheet.style.width = w * CELL + 'px'; sheet.style.height = h * CELL + 'px';
  const o = new ImageData(w, h), px = new Uint32Array(o.data.buffer);
  for (let y = 0; y < h; y++) {
    const a = y < BAND ? (y + .5) / BAND : y >= h - BAND ? (h - y - .5) / BAND : 1;
    for (let x = 0; x < w; x++) if (a > bayer(x, y)) px[y * w + x] = FATIGUE;
  }
  sheet.getContext('2d').putImageData(o, 0, 0);
  return { below: v * CELL, cover: -BAND * CELL, above: -h * CELL };
}
const hide = () => sheet && gsap.set(sheet, { visibility: 'hidden', opacity: 1 });
const setType = delay => {
  const ln = document.querySelectorAll('.ln>span');
  if (!root.classList.contains('settype')) return;
  gsap.set(ln, { yPercent: 112 }); root.classList.remove('settype');
  gsap.to(ln, { yPercent: 0, duration: .48, ease: 'power3.out', stagger: .06, delay, clearProps: 'all' });
};
if (window.gsap) {
  const fonts = Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]);
  if (Q.has('sheet')) { const p = makeSheet(), f = +Q.get('sheet'); root.classList.remove('settype'); gsap.set(sheet, { visibility: 'visible', y: p.below + (p.cover - p.below) * f }); }
  else if (root.classList.contains('wiping')) {
    const p = makeSheet(); gsap.set(sheet, { visibility: 'visible', y: p.cover }); root.classList.remove('wiping');
    if (RM) gsap.to(sheet, { opacity: 0, duration: .12, onComplete: hide });
    else fonts.then(() => { gsap.to(sheet, { y: p.above, duration: .36, ease: 'power2.out', onComplete: hide }); setType(.08); });
  } else fonts.then(() => setType(0));

  let going = false;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    if (a.getAttribute('href') === '#') return e.preventDefault();
    if (a.origin !== location.origin || !a.pathname.endsWith('.html')) return;
    e.preventDefault();
    if (going || a.pathname === location.pathname) return;
    going = true;
    const p = makeSheet(), go = () => { store.set('wipe', '1'); location.href = a.href; };
    if (RM) gsap.fromTo(sheet, { visibility: 'visible', y: p.cover, opacity: 0 }, { opacity: 1, duration: .12, onComplete: go });
    else gsap.fromTo(sheet, { visibility: 'visible', y: p.below }, { y: p.cover, duration: .24, ease: 'power2.in', onComplete: go });
  });
  /* Back and Forward: no sheet, the page is simply there */
  addEventListener('pageshow', e => { if (e.persisted) { going = false; hide(); } });
} else root.classList.remove('settype', 'wiping');

document.addEventListener('keydown', e => {
  const m = document.querySelector('.menu[open]');
  if (m && e.key === 'Escape') { m.open = false; m.querySelector('summary').focus(); }
});
})();
