/**
 * The dither: pure functions over flat pixel planes, no DOM. The class that
 * draws them on a canvas is in src/scripts/develop.ts.
 */

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** `n` CSS px, moved to the nearest whole number of device pixels. Anything
 * fractional scales the canvas unevenly and shows a plaid lattice. */
export const snapCell = (n: number, dpr: number) => Math.max(1, Math.round(n * dpr)) / dpr;

/* 8x8 Bayer thresholds, 0..1 */
const B8 = (() => {
  let m = [[0]];
  const quad = [[0, 2], [3, 1]];
  for (let n = 1; n < 8; n *= 2) {
    const r: number[][] = [];
    for (let y = 0; y < n * 2; y++) {
      r[y] = [];
      for (let x = 0; x < n * 2; x++) r[y][x] = 4 * m[y % n][x % n] + quad[+(y >= n)][+(x >= n)];
    }
    m = r;
  }
  return m.flat().map((v) => (v + 0.5) / 64);
})();
export const bayer = (x: number, y: number) => B8[(y & 7) * 8 + (x & 7)];

/* Smooth value noise, for the uneven edge of wet developer. */
const NR = Array.from({ length: 1024 }, (_, i) => {
  const s = Math.sin(i * 127.1 + 3.7) * 43758.5453;
  return s - Math.floor(s);
});
const noise = (x: number, y: number) => {
  const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  const n = (a: number, b: number) => NR[(a * 31 + b * 57) & 1023];
  return (n(X, Y) * (1 - u) + n(X + 1, Y) * u) * (1 - v) + (n(X, Y + 1) * (1 - u) + n(X + 1, Y + 1) * u) * v;
};

/** How far (0..steps) a dab at cx,cy of radius r develops the cell x,y. */
export function develop(x: number, y: number, cx: number, cy: number, r: number, steps: number) {
  const dx = x - cx, dy = y - cy, e = Math.sqrt(dx * dx + dy * dy) / r;
  if (e >= 1) return 0;
  const d = e + noise(x / 11, y / 11) * 0.34 + noise(x / 4 + 9, y / 4) * 0.12 - 0.1;
  return d >= 1 ? 0 : Math.min(steps, Math.ceil((1 - d) * 2.1 * steps));
}

/** Atkinson error diffusion on a 0..1 plane (changed in place); 1 where ink falls. */
export function atkinson(l: Float32Array, w: number, h: number) {
  const o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, n = l[i] > 0.5 ? 1 : 0, q = (l[i] - n) / 8;
    o[i] = 1 - n;
    if (x + 1 < w) l[i + 1] += q;
    if (x + 2 < w) l[i + 2] += q;
    if (y + 1 < h) {
      if (x) l[i + w - 1] += q;
      l[i + w] += q;
      if (x + 1 < w) l[i + w + 1] += q;
    }
    if (y + 2 < h) l[i + 2 * w] += q;
  }
  return o;
}

/* Two passes of a box blur, near enough to a gaussian. */
function blur(src: Float32Array, w: number, h: number, r: number) {
  const a = Float32Array.from(src), b = new Float32Array(w * h), k = 2 * r + 1;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      let s = 0;
      for (let x = -r; x <= r; x++) s += a[y * w + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) {
        b[y * w + x] = s / k;
        s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += b[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = s / k;
        s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x];
      }
    }
  }
  return a;
}

/** Tone before dither: stretch, lift the shadows (gamma), then local contrast,
 * so a dark stage shot does not go solid ink. Returns a new plane. */
export function tone(src: Float32Array, w: number, h: number, gamma: number, local: number) {
  const n = w * h, sorted = Float32Array.from(src).sort();
  const lo = sorted[(n * 0.02) | 0], range = sorted[(n * 0.993) | 0] - lo || 1;
  const l = src.map((v) => Math.pow(clamp((v - lo) / range, 0, 1), gamma));
  const b = blur(l, w, h, Math.max(3, (w / 90) | 0));
  return l.map((v, i) => clamp(v + local * (v - b[i]), 0, 1));
}
