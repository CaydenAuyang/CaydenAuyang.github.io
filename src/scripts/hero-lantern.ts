// hero-lantern.ts: the hero's scroll (Hero.astro, Dec 29 2026). Motion on and not snapshot only
// (html.js-intro); in every other case the hero is one still screen and nothing here runs.
//
// It arms the hero (.is-armed: taller than the window, the stage sticky), then scrubs one GSAP
// timeline over the hold: the lantern high in the sky drifts to the middle and grows, its paper
// fades and the photo shows through in its shape, while the name parts to the sides and the
// line and the small line fade away. The lantern is laid out at its opened size and scaled down,
// so the photo is drawn sharp at the end. Sizes and places are worked out again on every refresh
// (a resize, a turn of the phone), so the timeline always runs between the right two states.

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const html = document.documentElement;
const hero = document.querySelector<HTMLElement>('[data-scene="hero"]');
const stage = hero?.querySelector<HTMLElement>('[data-hero-stage]');
const lamp = hero?.querySelector<HTMLElement>('[data-hero-lamp]');

if (hero && stage && lamp && html.classList.contains('js-intro')) {
  gsap.registerPlugin(ScrollTrigger);
  const bob = lamp.querySelector<HTMLElement>('.hero__lamp-bob');
  const glow = lamp.querySelector<HTMLElement>('[data-lamp-glow]');
  const halo = lamp.querySelector<HTMLElement>('[data-lamp-halo]');
  const frame = lamp.querySelector<HTMLElement>('.hero__lamp-frame');
  const lines = Array.from(hero.querySelectorAll<HTMLElement>('[data-name-line]'));
  const fades = Array.from(hero.querySelectorAll<HTMLElement>('[data-hero-fade]'));
  const sky = hero.querySelector<HTMLElement>('[data-hero-sky]');
  const text = hero.querySelector<HTMLElement>('.hero__text');

  // Until the photo and the shape it shows through (the CSS mask: a mask that fails hides
  // everything) are here, or if either never comes, the lantern keeps its paper (.is-paper).
  const photo = lamp.querySelector<HTMLImageElement>('.hero__lamp-photo');
  const shape = new Image();
  const here = (img: HTMLImageElement | null) => !!img?.complete && img.naturalWidth > 0;
  const paper = () => frame?.classList.toggle('is-paper', !(here(photo) && here(shape)));
  for (const img of [photo, shape]) {
    img?.addEventListener('load', paper);
    img?.addEventListener('error', paper);
  }
  shape.src = '/world/lantern-mask.png';
  paper();

  // The lantern's resting place and size come from its CSS (Hero.astro) before it is armed.
  let rest = { x: 0, y: 0, w: 48, h: 61 };
  const measureRest = () => {
    lamp.style.cssText = '';
    gsap.set(lamp, { clearProps: 'transform' });
    const s = stage.getBoundingClientRect();
    const r = lamp.getBoundingClientRect();
    rest = { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };
  /** The opened lantern: centered, most of the stage's height, in the lantern's 1 : 1.34 shape. */
  const open = () => {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const stack = html.dataset.layout === 'stack';
    let h = H * (stack ? 0.54 : 0.68);
    let w = h / 1.34;
    if (w > W * 0.86) {
      w = W * 0.86;
      h = w * 1.34;
    }
    return { w, h, x: (W - w) / 2, y: H * (stack ? 0.39 : 0.47) - h / 2 };
  };

  let geo = { o: open(), scale: 0.1, x0: 0, y0: 0 };
  const layout = () => {
    measureRest();
    const o = open();
    // Laid out at the opened size; scaled about its center down to the resting lantern.
    const scale = rest.h / o.h;
    geo = { o, scale, x0: rest.x + rest.w / 2 - (o.x + o.w / 2), y0: rest.y + rest.h / 2 - (o.y + o.h / 2) };
    Object.assign(lamp.style, { left: `${o.x}px`, top: `${o.y}px`, width: `${o.w}px`, height: `${o.h}px` });
  };

  /**
   * How far a half of the name moves aside, in % of its own width: 42, or as much more as it takes
   * to clear the opened lantern where the name doesn't fill the width (phones sideways, very wide
   * windows). Offsets, not boxes: they don't count the transform it already has.
   */
  const aside = (i: 0 | 1) => {
    const line = lines[i];
    if (!line?.offsetWidth) return 0;
    if (html.dataset.layout === 'stack') return i ? 64 : -64;
    const left = (text?.offsetLeft ?? 0) + line.offsetLeft;
    const { x, w } = geo.o;
    const clear = i ? x + w + 24 - left : left + line.offsetWidth + 24 - x;
    const percent = Math.max(42, (100 * clear) / line.offsetWidth);
    return i ? percent : -percent;
  };

  hero.classList.add('is-armed');
  layout();

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      // As long as the stage holds: it can be taller than the window (Hero.astro, stack).
      end: () => `+=${hero.offsetHeight - stage.offsetHeight}`,
      scrub: 0.8,
      invalidateOnRefresh: true,
      onRefreshInit: layout,
    },
  });
  tl.fromTo(
    lamp,
    { x: () => geo.x0, y: () => geo.y0, scale: () => geo.scale },
    { x: 0, y: 0, scale: 1, duration: 0.62, ease: 'power2.inOut' },
    0.06,
  )
    // The bob dies down as it opens, so the photo holds still.
    .fromTo(bob, { '--bob': '6%' }, { '--bob': '0.4%', duration: 0.5 }, 0.1)
    // The paper burns through to the photo from the flame up.
    .fromTo(frame, { opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.3)
    .fromTo(glow, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.3)
    .fromTo(halo, { opacity: 1, scale: 1 }, { opacity: 0.55, scale: 0.72, duration: 0.5 }, 0.2)
    // The name parts to the sides, clear of the opened lantern; the lines go first.
    .to(fades, { opacity: 0, y: -24, duration: 0.18, stagger: 0.04 }, 0)
    .fromTo(lines[0] ?? {}, { xPercent: 0 }, { xPercent: () => aside(0), duration: 0.6, ease: 'power2.inOut' }, 0.04)
    .fromTo(lines[1] ?? {}, { xPercent: 0 }, { xPercent: () => aside(1), duration: 0.6, ease: 'power2.inOut' }, 0.04)
    // The lanterns drift up a little as the camera seems to rise with them.
    .fromTo(sky ?? {}, { yPercent: 0 }, { yPercent: -10, duration: 1 }, 0)
    // Hold the opened photo for the last stretch.
    .to({}, { duration: 0.2 }, 0.8);

  // Reduced motion switched on mid-visit: back to the still hero.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  reduce.addEventListener?.('change', () => {
    if (!reduce.matches) return;
    tl.scrollTrigger?.kill();
    tl.progress(0).kill();
    hero.classList.remove('is-armed');
    lamp.style.cssText = '';
    gsap.set([lamp, glow, halo, frame, bob, sky, ...lines, ...fades].filter(Boolean), { clearProps: 'all' });
    ScrollTrigger.refresh();
  });
}
