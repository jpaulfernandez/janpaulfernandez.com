import { describe, expect, it } from 'vitest';
import { atkinson, bayer, develop, snapCell, tone } from './dither';

describe('snapCell', () => {
  it('returns a whole number of device pixels per cell', () => {
    for (const dpr of [1, 1.25, 1.5, 2, 2.625, 3]) {
      for (const n of [1.5, 2, 3]) {
        const device = snapCell(n, dpr) * dpr;
        expect(device).toBeCloseTo(Math.round(device), 6);
        expect(device).toBeGreaterThanOrEqual(1);
      }
    }
  });
  it('never rounds down to nothing when the page is zoomed far out', () => {
    expect(snapCell(1.5, 0.25)).toBe(4);
  });
});

describe('bayer', () => {
  it('holds 64 distinct thresholds inside 0..1 and repeats every 8 cells', () => {
    const seen = new Set<number>();
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) seen.add(bayer(x, y));
    expect(seen.size).toBe(64);
    expect(Math.min(...seen)).toBeGreaterThan(0);
    expect(Math.max(...seen)).toBeLessThan(1);
    expect(bayer(9, 10)).toBe(bayer(1, 2));
  });
});

describe('atkinson', () => {
  it('puts ink on black, none on white, and some on grey', () => {
    const n = 16 * 16;
    const share = (v: number) =>
      atkinson(new Float32Array(n).fill(v), 16, 16).reduce((a, b) => a + b, 0) / n;
    expect(share(0)).toBe(1);
    expect(share(1)).toBe(0);
    expect(share(0.5)).toBeGreaterThan(0.3);
    expect(share(0.5)).toBeLessThan(0.7);
  });
});

describe('tone', () => {
  it('survives a flat image without dividing by zero', () => {
    const out = tone(new Float32Array(64).fill(0.4), 8, 8, 0.5, 0.8);
    expect([...out].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)).toBe(true);
  });
});

describe('develop', () => {
  it('is strongest at the centre of a dab and nothing outside it', () => {
    expect(develop(50, 50, 50, 50, 20, 6)).toBe(6);
    expect(develop(80, 50, 50, 50, 20, 6)).toBe(0);
  });
});
