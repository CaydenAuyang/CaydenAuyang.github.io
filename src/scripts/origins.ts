// origins.ts: Where it started's years and two lines of light (StartPanel.astro). Like the titles'
// neon ignition (ignite.ts) it runs only under html.js-ignite (motion on, not snapshot); in every
// other case the panel ships drawn and lit, and nothing runs on it.
//
// Drawing: the moment the years' top comes a fifth of the way up the window, the panel gets
// .is-drawing: the CSS strikes the numerals, draws the tracks year by year and brings the steps up
// in list order. Until then it carries .is-armed, which the CSS needs before it hides anything, so
// if this script never runs the panel stays drawn and lit. When the last step is up it gets
// .is-drawn, the resting state, where a light runs along each line every few seconds (CSS). Once
// per page. While the panel is off screen or the tab is hidden it gets .is-paused, which holds that
// light still. Under reduced motion (or if that
// setting changes) it is simply drawn.

const html = document.documentElement;
const panel = document.querySelector<HTMLElement>('[data-origins]');
const years = panel?.querySelector<HTMLElement>('.start__years');

if (panel && years && html.classList.contains('js-ignite')) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;
  let onScreen = false;

  const pause = () => panel.classList.toggle('is-paused', !onScreen || document.hidden || reduce.matches);
  const drawn = () => {
    window.clearTimeout(timer);
    panel.classList.remove('is-drawing', 'is-armed');
    panel.classList.add('is-drawn');
    pause();
  };
  if (!reduce.matches) panel.classList.add('is-armed');
  const draw = () => {
    if (reduce.matches) return drawn();
    panel.classList.add('is-drawing');
    // The last step starts at 300 ms + its row x --step and takes 520 ms; the last year's track
    // and numeral are done well before that.
    const style = getComputedStyle(panel);
    const step = parseFloat(style.getPropertyValue('--step')) || 120;
    const rows = parseInt(style.getPropertyValue('--rows'), 10) || 7;
    timer = window.setTimeout(drawn, 300 + (rows - 1) * step + 520 + 60);
  };

  if (!('IntersectionObserver' in window)) drawn();
  else {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        draw();
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    io.observe(years);
    new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      pause();
    }).observe(panel);
  }
  document.addEventListener('visibilitychange', pause);
  reduce.addEventListener?.('change', () => (reduce.matches ? drawn() : pause()));
}
