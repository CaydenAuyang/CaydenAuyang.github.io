// origins.ts: Where it started's motion (Origins.astro, Dec 29 2026). Like the titles' neon
// ignition (ignite.ts) it runs only under html.js-ignite (motion on, not snapshot); in every other
// case the section ships as plain text, everything shown, and nothing runs on it.
//
// It arms the section (.is-armed), which the CSS needs before it dims or hides anything, then:
//   - the opening's first sentence lights up word by word as it scrolls from the bottom of the
//     window to the middle (each word's --lit, scrubbed);
//   - the years hold still (a sticky frame) while the odometer's last digit rolls from one year to
//     the next and each year's line takes over from the last as its digit lands.
// Reduced motion switched on mid-visit puts everything back as plain text.

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const html = document.documentElement;
const root = document.querySelector<HTMLElement>('[data-origins]');

if (root && html.classList.contains('js-ignite')) {
  gsap.registerPlugin(ScrollTrigger);
  const say = root.querySelector<HTMLElement>('[data-say]');
  const words = Array.from(root.querySelectorAll<HTMLElement>('.origins__w'));
  const years = root.querySelector<HTMLElement>('[data-years]');
  const digits = root.querySelector<HTMLElement>('[data-digits]');
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));

  root.classList.add('is-armed');

  const sayTl = gsap.timeline({
    scrollTrigger: { trigger: say, start: 'top 85%', end: 'bottom 45%', scrub: 0.4 },
  });
  sayTl.fromTo(words, { '--lit': 0.16 }, { '--lit': 1, ease: 'none', stagger: 0.12, duration: 0.4 });

  const n = steps.length;
  const odo = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: years, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
  });
  if (digits && n > 1) {
    gsap.set(steps.slice(1), { opacity: 0, y: 24 });
    odo.to({}, { duration: 0.35 });
    for (let i = 1; i < n; i++) {
      odo
        .to(digits, { yPercent: (-100 * i) / n, duration: 1, ease: 'power3.inOut' })
        .to(steps[i - 1], { opacity: 0, y: -24, duration: 0.35 }, '<0.1')
        .to(steps[i], { opacity: 1, y: 0, duration: 0.4 }, '<0.35')
        .to({}, { duration: 0.35 });
    }
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  reduce.addEventListener?.('change', () => {
    if (!reduce.matches) return;
    [sayTl, odo].forEach((tl) => {
      tl.scrollTrigger?.kill();
      tl.progress(0).kill();
    });
    root.classList.remove('is-armed');
    gsap.set([...words, ...steps, digits].filter(Boolean), { clearProps: 'all' });
    ScrollTrigger.refresh();
  });
}
