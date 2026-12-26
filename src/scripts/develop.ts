/**
 * Dither and develop. A small canvas of ink-on-white cells lies over the real
 * photograph; developing clears cells in six stepped frames through a Bayer
 * mask. What has been developed is remembered for the session.
 *
 *   <… class="dev" data-dev="brush" data-key="…" data-seed="x,y,r">  by hand (Home hero)
 *   <… class="dev" data-dev="whole" data-key="…">                    all at once
 *
 * Optional: data-gamma, data-local (tone, see lib/dither.ts). For "whole" the
 * trigger is the element itself, or the nearest [data-dev-host] around it.
 */
import { atkinson, bayer, clamp, develop, snapCell, tone } from '../lib/dither';

const INK = 0xff170505, WHITE = 0xffffffff; /* ABGR */
/* Each cell has a level 0..6 and is cleared when that passes its threshold.
 * Levels climb one step every 80ms: 480ms in all. */
const STEPS = 6, TICK = 80;
/* The remembered map of a hand-developed photograph, one character per cell. */
const MW = 128, MH = 96;

const store = {
  get(k: string) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { sessionStorage.setItem(k, v); } catch {} },
};

type Box = [number, number, number, number];
type Point = [number, number];

export class Dev {
  private img: HTMLImageElement;
  private brush: boolean;
  private key: string;
  private c = document.createElement('canvas');
  private x = this.c.getContext('2d')!;
  private cell = 2;
  private dpr = 0;
  private w = 0;
  private h = 0;
  private width = 0;
  private out!: ImageData;
  private px!: Uint32Array;
  private base!: Uint32Array;
  private level!: Uint8Array;
  private target?: Uint8Array;
  private act: Box | null = null;
  private ticker = 0;
  private timers = new Set<number>();
  private rest = 0;
  private near: IntersectionObserver;
  private resize?: ResizeObserver;
  private stopped = false;

  constructor(private el: HTMLElement) {
    this.img = el.querySelector('img')!;
    this.brush = el.dataset.dev === 'brush';
    this.key = 'dev:' + el.dataset.key;
    /* Set up when the photograph comes within one viewport, not before. */
    this.near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      this.near.disconnect();
      this.start();
    }, { rootMargin: '100% 0px' });
    this.near.observe(el);
  }

  /** Leaving the page: keep what was developed, let everything else go. */
  stop() {
    this.stopped = true;
    this.near.disconnect();
    this.resize?.disconnect();
    clearInterval(this.ticker);
    clearTimeout(this.rest);
    this.timers.forEach(clearTimeout);
    this.save();
  }

  /** Browser zoom or another screen: the cells no longer sit on whole pixels. */
  rescale() {
    if (this.dpr && this.dpr !== devicePixelRatio) this.rebuild();
  }

  private later(fn: () => void, ms: number) {
    const t = window.setTimeout(() => { this.timers.delete(t); fn(); }, ms);
    this.timers.add(t);
    return t;
  }

  private async start() {
    this.img.loading = 'eager';
    try { await this.img.decode(); } catch {}
    if (this.stopped) return;
    if (!this.img.naturalWidth) return this.el.classList.add('ready');
    this.build();
    this.el.append(this.c);
    this.el.classList.add('ready');
    let t = 0;
    this.resize = new ResizeObserver(() => {
      if (this.el.clientWidth === this.width) return;
      clearTimeout(t);
      t = this.later(() => this.rebuild(), 120);
    });
    this.resize.observe(this.el);
    if (this.brush) this.hand(); else this.whole();
  }

  private rebuild() { this.save(); this.build(); }

  private build() {
    const { el, img } = this, W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    this.width = W;
    this.dpr = devicePixelRatio;
    const cell = (this.cell = snapCell(innerWidth > 820 ? 2 : 1.5, this.dpr));
    const w = (this.w = Math.ceil(W / cell)), h = (this.h = Math.ceil(H / cell)), N = w * h;
    this.c.width = w;
    this.c.height = h;
    this.c.style.width = w * cell + 'px';
    this.c.style.height = h * cell + 'px';

    /* The photograph as the page crops it, one pixel per cell. */
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    const pos = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const t = document.createElement('canvas');
    t.width = w;
    t.height = h;
    const tx = t.getContext('2d', { willReadFrequently: true })!;
    tx.imageSmoothingQuality = 'high';
    tx.drawImage(img, (w - iw) * pos[0], (h - ih) * pos[1], iw, ih);
    const d = tx.getImageData(0, 0, w, h).data, l = new Float32Array(N);
    for (let i = 0; i < N; i++) l[i] = (d[i * 4] * 0.35 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.15) / 255;
    const ink = atkinson(tone(l, w, h, +(el.dataset.gamma || 0.5), +(el.dataset.local || 0.8)), w, h);

    this.out = tx.createImageData(w, h);
    this.px = new Uint32Array(this.out.data.buffer);
    this.base = Uint32Array.from(ink, (v) => (v ? INK : WHITE));
    this.level = new Uint8Array(N);
    this.target = new Uint8Array(N);
    this.act = null;
    this.recall();
    this.paint(0, 0, w, h);
  }

  /** What was developed earlier in the session. */
  private recall() {
    const m = store.get(this.key), { w, h, level } = this, target = this.target!;
    if (m === 'all') {
      level.fill(STEPS);
      target.fill(STEPS);
      this.done();
    } else if (m) {
      const k = (a: number, c: number) => m.charCodeAt(Math.min(MH - 1, c) * MW + Math.min(MW - 1, a)) - 48;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = (x / w) * MW - 0.5, v = (y / h) * MH - 0.5;
        const X = Math.max(0, u | 0), Y = Math.max(0, v | 0), f = clamp(u - X, 0, 1), g = clamp(v - Y, 0, 1);
        level[y * w + x] = target[y * w + x] = Math.round(
          (k(X, Y) * (1 - f) + k(X + 1, Y) * f) * (1 - g) + (k(X, Y + 1) * (1 - f) + k(X + 1, Y + 1) * f) * g
        );
      }
    }
  }

  private save() {
    if (!this.target || store.get(this.key) === 'all') return;
    const { w, h, target } = this;
    let s = '';
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      s += target[(((y + 0.5) / MH) * h | 0) * w + (((x + 0.5) / MW) * w | 0)];
    }
    if (/[1-6]/.test(s)) store.set(this.key, s);
  }

  /** Nothing left for the button to do. */
  private done() {
    if (this.el instanceof HTMLButtonElement) this.el.setAttribute('aria-disabled', 'true');
  }

  private paint(x0: number, y0: number, x1: number, y1: number) {
    const { w, px, base, level } = this;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * w + x;
      px[i] = level[i] > bayer(x, y) * STEPS ? 0 : base[i];
    }
    this.x.putImageData(this.out, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }

  /** One dab of developer; cx, cy and r in cells. */
  private dab(cx: number, cy: number, r: number, first = 2) {
    const { w, h, level } = this, target = this.target!;
    const x0 = clamp(Math.floor(cx - r), 0, w), x1 = clamp(Math.ceil(cx + r), 0, w);
    const y0 = clamp(Math.floor(cy - r), 0, h), y1 = clamp(Math.ceil(cy + r), 0, h);
    if (x1 <= x0 || y1 <= y0) return;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const v = develop(x, y, cx, cy, r, STEPS), i = y * w + x;
      if (v > target[i]) {
        target[i] = v;
        if (level[i] < first) level[i] = Math.min(v, first);
      }
    }
    this.paint(x0, y0, x1, y1);
    const a = this.act;
    this.act = a
      ? [Math.min(a[0], x0), Math.min(a[1], y0), Math.max(a[2], x1), Math.max(a[3], y1)]
      : [x0, y0, x1, y1];
    this.run();
  }

  private run() {
    clearTimeout(this.rest);
    this.ticker ||= window.setInterval(() => this.tick(), TICK);
  }

  private tick() {
    const a = this.act;
    if (!a) {
      clearInterval(this.ticker);
      this.ticker = 0;
      return this.settle();
    }
    const { w, level } = this, target = this.target!;
    let live = false;
    for (let y = a[1]; y < a[3]; y++) for (let x = a[0]; x < a[2]; x++) {
      const i = y * w + x;
      if (level[i] < target[i]) { level[i]++; live = true; }
    }
    if (live) this.paint(...a); else this.act = null;
  }

  /** Mostly developed and left alone for a second: let the last grain go. */
  private settle() {
    this.save();
    if (!this.brush || store.get(this.key) === 'all') return;
    const t = this.target!;
    let s = 0, n = 0;
    for (let i = 0; i < t.length; i += 7) { s += t[i]; n++; }
    if (s / n > STEPS * 0.8) this.rest = window.setTimeout(() => this.all(), 1000);
  }

  private all() {
    if (!this.target || store.get(this.key) === 'all') return;
    store.set(this.key, 'all');
    this.target.fill(STEPS);
    this.act = [0, 0, this.w, this.h];
    this.done();
    this.tick();
    this.run();
  }

  /** A pool that spreads from a point in the same six steps. */
  private pool(cx: number, cy: number, r: number) {
    let n = 0;
    const go = () => {
      n++;
      this.dab(cx, cy, r * Math.pow(n / STEPS, 0.55), 1);
      if (n < STEPS) this.later(go, TICK);
    };
    go();
  }

  private hand() {
    const { el } = this;
    let last: Point | null = null, queue: Point | null = null, raf = 0;
    const at = (e: MouseEvent): Point => {
      const r = el.getBoundingClientRect();
      return [(e.clientX - r.left) / this.cell, (e.clientY - r.top) / this.cell];
    };
    const stroke = (a: Point, b: Point) => {
      const r = clamp(this.w * 0.1, 28, 56);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 0.4)));
      for (let i = 1; i <= n; i++) this.dab(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, r);
    };
    const flush = () => {
      raf = 0;
      if (queue && !this.stopped) stroke(last ?? queue, queue);
      last = queue;
      queue = null;
    };
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      queue = at(e);
      raf ||= requestAnimationFrame(flush);
    });
    el.addEventListener('pointerleave', () => { last = queue = null; });
    /* A finger leaves a pool as it lands, even when it came to scroll. */
    const drop = (e: MouseEvent) => this.pool(...at(e), this.w * 0.34);
    el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') drop(e); }, { passive: true });
    el.addEventListener('click', (e) => {
      if (e.detail === 0) this.all();
      else if ((e as PointerEvent).pointerType !== 'touch') drop(e);
    });
    /* On arrival one patch develops by itself. */
    if (el.dataset.seed && !store.get(this.key)) {
      const [x, y, r] = el.dataset.seed.split(',').map(Number);
      this.later(() => this.pool(x * this.w, y * this.h, this.w * r), 700);
    }
  }

  private whole() {
    const host = this.el.closest<HTMLElement>('[data-dev-host]') ?? this.el;
    const go = () => { if (!this.stopped) this.all(); };
    /* Move, not enter: the pointer may already be here when the image is ready. */
    host.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') go(); });
    host.addEventListener('click', go);
    host.addEventListener('focusin', (e) => { if ((e.target as Element).matches(':focus-visible')) go(); });
  }
}
