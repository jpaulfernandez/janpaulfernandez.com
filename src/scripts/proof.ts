/**
 * The one shared script: the page wipe, set type, and the life cycle of the
 * dithered photographs. Runs once and stays across client-side navigations;
 * whatever belongs to a page is made in start() and released in
 * astro:before-swap.
 */
import { gsap } from 'gsap';
import { Dev } from './develop';
import { snapCell } from '../lib/dither';

const root = document.documentElement;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* The swap itself can cost a few frames. A gap longer than 80ms counts as one
 * frame, so the sheet never jumps half way off. */
gsap.ticker.lagSmoothing(80, 16);

/* Read by the inline script in BaseLayout's <head>, which drops `.js` when
 * this file is late; if it was, put the class back. */
(window as { PROOF?: boolean }).PROOF = true;
root.classList.add('js');

/* ------------------------------------------------------------ photographs */

let devs: Dev[] = [];

function start() {
  document.querySelectorAll<HTMLElement>('.dev').forEach((el) => {
    if (!reduced()) return devs.push(new Dev(el));
    el.classList.add('ready');
    if (el instanceof HTMLButtonElement) el.setAttribute('aria-disabled', 'true');
  });
  fitBed();
}

/* The lily bed is pixel art: a whole number of device pixels to each cell. */
function fitBed() {
  const bed = document.querySelector<HTMLElement>('.bed');
  const n = bed?.classList.contains('bed-full') && innerWidth > 820 ? 3 : 2;
  bed?.style.setProperty('--px', `${snapCell(n, devicePixelRatio)}px`);
}

/* Browser zoom fires resize too. */
addEventListener('resize', () => {
  fitBed();
  devs.forEach((d) => d.rescale());
});

/* --------------------------------------------------------------- set type */

const seen = (path: string) => {
  try {
    const k = 'seen:' + path, was = sessionStorage.getItem(k);
    sessionStorage.setItem(k, '1');
    return Boolean(was);
  } catch {
    return true;
  }
};

function setType(delay: number) {
  const lines = document.querySelectorAll('.ln > span');
  root.classList.remove('settype');
  if (!lines.length) return;
  gsap.fromTo(lines, { yPercent: 112 }, {
    yPercent: 0, duration: 0.48, ease: 'power3.out', stagger: 0.06, delay, clearProps: 'all',
  });
}

/* ------------------------------------------------------------------- wipe */

/* .sheet is one persisted element in the layout; its dithered bands stand
 * 180px clear of either edge, so it parks that much further out. */
const BAND = 180;
const sheet = () => document.querySelector('.sheet');
let phase: 'idle' | 'cover' | 'clear' = 'idle';
let covered: Promise<void> = Promise.resolve();
let limit = 0;

function lift() {
  clearTimeout(limit);
  gsap.killTweensOf(sheet());
  gsap.set(sheet(), { visibility: 'hidden' });
  phase = 'idle';
}

function cover() {
  if (phase === 'cover') return covered;
  lift();
  phase = 'cover';
  limit = window.setTimeout(lift, 6000);
  const done = new Promise<void>((resolve) => {
    gsap.fromTo(sheet(), { visibility: 'visible', yPercent: 100, y: BAND }, {
      yPercent: 0, y: 0, duration: 0.24, ease: 'power2.in', onComplete: resolve,
    });
  });
  /* A hidden tab has no frames; never hold a navigation for one. */
  covered = Promise.race([done, wait(500)]);
  return covered;
}

function clear() {
  clearTimeout(limit);
  phase = 'clear';
  gsap.to(sheet(), {
    yPercent: -100, y: -BAND, duration: 0.24, ease: 'power2.out', overwrite: true, onComplete: lift,
  });
}

let traverse = false;

document.addEventListener('astro:before-preparation', (e) => {
  traverse = e.navigationType === 'traverse';
  /* No sheet on Back and Forward, under reduced motion, for a link to the
   * page you are on, or behind the photo viewer (it is in the top layer). */
  if (traverse || reduced() || e.from.pathname === e.to.pathname || document.querySelector('dialog[open]')) {
    return lift();
  }
  const load = e.loader;
  e.loader = async () => {
    await Promise.all([load(), cover()]);
  };
});

document.addEventListener('astro:before-swap', () => {
  devs.forEach((d) => d.stop());
  devs = [];
  gsap.killTweensOf('.ln > span');
});

document.addEventListener('astro:after-swap', () => {
  root.classList.add('js'); /* the swap replaced the attributes on <html> */
  const first = !seen(location.pathname);
  start();
  if (phase === 'cover') clear();
  if (first && !traverse && !reduced()) setType(0.08);
});

/* Back to a page the browser kept whole after leaving the site. */
addEventListener('pageshow', (e) => { if (e.persisted) lift(); });

/* ------------------------------------------------------------- first page */

start();
if (root.classList.contains('settype')) {
  Promise.race([document.fonts.ready, wait(400)]).then(() => {
    if (root.classList.contains('settype')) setType(0);
  });
}

document.addEventListener('keydown', (e) => {
  const menu = document.querySelector<HTMLDetailsElement>('.menu[open]');
  if (!menu || e.key !== 'Escape') return;
  menu.open = false;
  menu.querySelector('summary')?.focus();
});
