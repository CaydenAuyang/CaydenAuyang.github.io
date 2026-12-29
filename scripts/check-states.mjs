// check-states.mjs: the hero and Where it started in every state they can be in (Dec 12 2026,
// from the break pass on the Dec 11 redesign; rewritten Dec 29 2026 for the lantern hero and the
// odometer).
//
// "npm run check" runs it against a fresh build. To run it alone, with the site previewed in another
// terminal: BASE=http://localhost:4321 node scripts/check-states.mjs
//
// Checks, at 1440 x 900 unless it says otherwise:
//   - the fallback stills (public/world/fallback-hero*.webp) and the link preview (public/og.png)
//     were rendered from the scene that ships: public/world/stills.json records the SHA-256 of
//     public/figure/figure-hi.bin they were made from (scripts/stills.mjs writes it); the lab
//     pages still draw that figure.
//   - motion on: the name is one heading, "Cayden Auyang", for assistive technology; the hero holds
//     while its lantern opens into the photo; the opening's words light up as they scroll by; the
//     odometer ends on the last year with only its line shown
//   - the page's module scripts never run (a browser without modules, or the script failing to
//     load): the hero is one screen, and every word and every year of Where it started is shown
//   - reduced motion and ?snapshot: the same, without scrolling to them
//   - nothing inside Where it started is a landmark (a named <section> is a region)
//   - from the Dec 29 2026 break pass: printing half way down shows the hero closed and every word
//     and year; the opening's words have spaces between them (copying, find, search engines);
//     with the photo missing the lantern keeps its paper; the opened lantern and the odometer stay
//     on screen on small phones held sideways, and the name parts clear of the lantern on short
//     and very wide windows; at 400% zoom the hero's line starts below the header
// It exits with code 1 if anything fails.

import { chromium } from 'playwright-core';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.BASE || 'http://localhost:4321';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const fail = (msg) => {
  failures.push(msg);
  console.log(`  FAIL ${msg}`);
};
const ok = (msg) => console.log(`  ok   ${msg}`);
const check = (cond, msg) => (cond ? ok(msg) : fail(msg));

// ---- The stills match the figure ----
console.log('\nStills and link preview');
{
  const sha = createHash('sha256').update(fs.readFileSync(path.join(root, 'public/figure/figure-hi.bin'))).digest('hex');
  const manifest = path.join(root, 'public/world/stills.json');
  const made = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, 'utf8')) : null;
  check(made?.figure === sha, `public/world/stills.json names the shipped figure-hi.bin (${sha.slice(0, 12)}; it has ${made?.figure?.slice(0, 12) ?? 'no file'}). Re-run npm run stills after a new figure.`);
  for (const file of ['public/world/fallback-hero.webp', 'public/world/fallback-hero-phone.webp', 'public/og.png']) {
    check(made?.files?.includes(file.replace('public/', '')), `${file} was rendered with it`);
  }
}

const browser = await chromium.launch();
/** Each year's line: its opacity and whether it takes up room. */
const years = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.origins__step')].map((e) => {
      const r = e.getBoundingClientRect();
      return { o: Number(getComputedStyle(e).opacity), shown: r.width > 0 && r.height > 0 };
    }),
  );
const words = (page) => page.evaluate(() => [...document.querySelectorAll('.origins__w')].map((e) => Number(getComputedStyle(e).opacity)));
const allShown = (ops) => ops.length > 0 && ops.every((o) => o === 1);
const heroIsOneScreen = (page) => page.evaluate(() => Math.abs(document.querySelector('#hero').offsetHeight - Math.max(window.innerHeight, 520)) < 2);

async function open(url, options = {}, prepare) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (prepare) await prepare(page);
  await page.goto(new URL(url, BASE).href);
  return { context, page, errors };
}
/** Scroll with the page's own smooth scroll out of the way, then let the scrubs catch up. */
async function scrollTo(page, y) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
  await page.waitForTimeout(1600);
}

// ---- Motion on ----
console.log('\nMotion on');
{
  const { context, page, errors } = await open('/');
  await page.waitForTimeout(3500);
  const h1 = page.getByRole('heading', { level: 1 });
  check((await h1.count()) === 1 && (await h1.first().evaluate((e) => e.getAttribute('id'))) === 'hero-name', 'one h1, the name');
  const names = await page.getByRole('heading', { level: 1, name: 'Cayden Auyang', exact: true }).count();
  check(names === 1, 'the h1 is named "Cayden Auyang"');

  const armed = await page.evaluate(() => document.querySelector('#hero').classList.contains('is-armed'));
  check(armed, 'the hero is armed (taller than the window, its stage held)');
  const closed = await page.evaluate(() => Number(getComputedStyle(document.querySelector('[data-lamp-glow]')).opacity));
  check(closed > 0.9, `at the top the lantern is closed (paper opacity ${closed})`);
  const peek = await page.evaluate(() => Number(getComputedStyle(document.querySelector('.hero__lamp-frame')).opacity));
  check(peek === 0, `and no photo shows round the paper's edge (photo ${peek})`);
  const hold = await page.evaluate(() => document.querySelector('#hero').offsetHeight - window.innerHeight);
  await scrollTo(page, hold * 0.9);
  const lamp = await page.evaluate(() => {
    const r = document.querySelector('[data-hero-lamp]').getBoundingClientRect();
    return { glow: Number(getComputedStyle(document.querySelector('[data-lamp-glow]')).opacity), photo: Number(getComputedStyle(document.querySelector('.hero__lamp-frame')).opacity), h: r.height / window.innerHeight, top: r.top };
  });
  check(lamp.glow < 0.05 && lamp.photo === 1 && lamp.h > 0.5, `near the end of the hold the lantern is open (paper ${lamp.glow.toFixed(2)}, ${Math.round(lamp.h * 100)}% of the window tall)`);
  check(lamp.top > 0, `and it is still on screen, not scrolled away (top ${Math.round(lamp.top)}px)`);

  const regions = await page.evaluate(
    () => document.querySelectorAll('#mission-panel section[aria-labelledby], #mission-panel section[aria-label], #mission-panel [role="region"]').length,
  );
  check(regions === 0, `no landmarks inside Where it started (found ${regions})`);

  const said = await page.evaluate(() => document.querySelector('[data-say]').textContent.trim().replace(/\s+/g, ' '));
  check(/^\S+( \S+){5,}$/.test(said), `the opening's words have spaces between them ("${said}")`);
  const before = await words(page);
  check(before.length > 0 && before.every((o) => o < 0.5), 'before the opening comes into view its words wait dim');
  const say = await page.evaluate(() => document.querySelector('[data-say]').getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.2);
  await scrollTo(page, say);
  check(allShown(await words(page)), 'scrolled up the window, every word of the opening is lit');

  const block = await page.evaluate(() => {
    const e = document.querySelector('[data-years]');
    return { top: e.getBoundingClientRect().top + window.scrollY, h: e.offsetHeight };
  });
  await scrollTo(page, block.top + 10);
  let ys = await years(page);
  check(ys[0]?.o === 1 && ys.slice(1).every((y) => y.o === 0), `at the start of the years only the first line shows (${ys.map((y) => y.o).join(', ')})`);
  await scrollTo(page, block.top + block.h - 900 - 10);
  ys = await years(page);
  const last = ys.length - 1;
  check(ys[last]?.o === 1 && ys.slice(0, last).every((y) => y.o === 0), `at the end only the last year's line shows (${ys.map((y) => y.o).join(', ')})`);
  const frameTop = await page.evaluate(() => document.querySelector('.origins__frame').getBoundingClientRect().top);
  check(Math.abs(frameTop) < 2, `and the odometer is held at the top of the window (${Math.round(frameTop)}px)`);
  check(errors.length === 0, `no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
  await context.close();
}

// ---- The module scripts never run ----
console.log('\nModule scripts never run');
{
  const { context, page } = await open('/', {}, (page) =>
    page.route(new URL('/', BASE).href, async (route) => {
      const res = await route.fetch();
      const html = (await res.text()).replace(/<script type="module"[^>]*>[\s\S]*?<\/script>/g, '');
      await route.fulfill({ response: res, body: html });
    }),
  );
  await page.waitForTimeout(3000);
  check(await heroIsOneScreen(page), 'the hero is one screen');
  await page.locator('#mission-panel').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  check(allShown(await words(page)), 'every word of the opening is shown');
  const ys = await years(page);
  check(ys.length === 3 && ys.every((y) => y.o === 1 && y.shown), `every year of Where it started is shown (${ys.map((y) => y.o).join(', ')})`);
  await context.close();
}

// ---- Printing half way down (motion on) ----
console.log('\nPrinting with motion on');
{
  const { context, page } = await open('/');
  await page.waitForTimeout(2500);
  for (const [where, y] of [
    ['the top', () => 0],
    ['the hero\'s hold', () => window.innerHeight],
    ['the years', () => document.querySelector('[data-years]').getBoundingClientRect().top + window.scrollY + window.innerHeight * 0.7],
  ]) {
    await scrollTo(page, await page.evaluate(y));
    await page.emulateMedia({ media: 'print' });
    await page.waitForTimeout(200);
    const p = await page.evaluate(() => {
      const el = (s) => document.querySelector(s);
      const o = (s) => Number(getComputedStyle(el(s)).opacity);
      return {
        lamp: el('[data-hero-lamp]').getBoundingClientRect().width,
        glow: o('[data-lamp-glow]'),
        photo: o('.hero__lamp-frame'),
        line: Math.min(o('.hero__line'), o('.hero__small')),
        name: [...document.querySelectorAll('.hero__ch')].every((e) => e.getBoundingClientRect().left >= 0 && e.getBoundingClientRect().right <= window.innerWidth),
        whens: [...document.querySelectorAll('.origins__when')].every((e) => e.getBoundingClientRect().width > 40),
        tops: new Set([...document.querySelectorAll('.origins__step')].map((e) => Math.round(e.getBoundingClientRect().top))).size,
      };
    });
    check(p.lamp < 100 && p.glow === 1 && p.photo === 0 && p.line === 1 && p.name, `from ${where}: the hero prints closed, its name and lines whole (lantern ${Math.round(p.lamp)}px, paper ${p.glow}, photo ${p.photo}, lines ${p.line}, name inside ${p.name})`);
    const ys = await years(page);
    check(allShown(await words(page)) && ys.every((y) => y.o === 1) && p.whens && p.tops === 3, `from ${where}: every word and every year prints (${ys.map((y) => y.o).join(', ')})`);
    await page.emulateMedia({ media: null });
  }
  await context.close();
}

// ---- The photo, or the shape it shows through, never arrives ----
console.log('\nThe lantern photo or its shape is missing');
await Promise.all(
  [
    ['photo', /cayden-vertical/],
    ['shape (lantern-mask.png)', /lantern-mask/],
  ].map(async ([what, files]) => {
    const { context, page } = await open('/', {}, (page) => page.route(files, (route) => route.abort()));
    await page.waitForTimeout(2500);
    await scrollTo(page, 950);
    const glow = await page.evaluate(() => Number(getComputedStyle(document.querySelector('[data-lamp-glow]')).opacity));
    check(glow === 1, `no ${what}: the opened lantern keeps its paper instead of opening onto nothing (paper ${glow})`);
    await context.close();
  }),
);

// ---- Awkward window sizes ----
console.log('\nAwkward window sizes');
const awkward = async ([width, height, clear]) => {
  const { context, page } = await open('/', { viewport: { width, height } });
  await page.waitForTimeout(2500);
  await scrollTo(page, height * 1.2 - 5);
  const r = await page.evaluate(() => {
    const box = (s) => document.querySelector(s).getBoundingClientRect();
    return { lamp: box('[data-hero-lamp]').toJSON(), first: box('[data-name-line="0"]').right, second: box('[data-name-line="1"]').left, svh: window.innerHeight };
  });
  check(r.lamp.top >= 0 && r.lamp.bottom <= height, `${width} x ${height}: the opened lantern is whole on screen (${Math.round(r.lamp.top)} to ${Math.round(r.lamp.bottom)}px)`);
  if (clear) check(r.first <= r.lamp.left && r.second >= r.lamp.right, `${width} x ${height}: the name is clear of it (${Math.round(r.first)} | ${Math.round(r.lamp.left)} to ${Math.round(r.lamp.right)} | ${Math.round(r.second)})`);
  await scrollTo(page, await page.evaluate(() => document.querySelector('[data-years]').getBoundingClientRect().top + window.scrollY + 20));
  const odo = await page.evaluate(() => [document.querySelector('.origins__odo').getBoundingClientRect().top, document.querySelector('.site-header').getBoundingClientRect().bottom]);
  check(odo[0] >= odo[1], `${width} x ${height}: the odometer is below the header (${Math.round(odo[0])}px)`);
  await context.close();
};
await Promise.all([
  [667, 375, false],
  [852, 393, true],
  [2560, 1080, true],
].map(awkward));
{
  const { context, page } = await open('/', { viewport: { width: 320, height: 256 }, reducedMotion: 'reduce' });
  await page.waitForTimeout(1500);
  const [line, header] = await page.evaluate(() => [document.querySelector('.hero__line').getBoundingClientRect().top, document.querySelector('.site-header').getBoundingClientRect().bottom]);
  check(line >= header, `320 x 256 (400% zoom): the hero's line starts below the header (${Math.round(line)}px)`);
  await context.close();
}

// ---- Reduced motion and snapshot ----
for (const [label, url, options] of [
  ['Reduced motion', '/', { reducedMotion: 'reduce' }],
  ['Snapshot', '/?snapshot', {}],
  ['Phone, reduced motion', '/', { reducedMotion: 'reduce', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
]) {
  console.log(`\n${label}`);
  const { context, page } = await open(url, options);
  await page.waitForTimeout(1500);
  check(await heroIsOneScreen(page), 'the hero is one screen, nothing held');
  check(allShown(await words(page)), 'every word of the opening is shown');
  const ys = await years(page);
  check(ys.length === 3 && ys.every((y) => y.o === 1 && y.shown), 'every year is shown before it is scrolled to');
  await context.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} check(s) failed.` : '\nAll state checks passed.');
process.exit(failures.length ? 1 : 0);
