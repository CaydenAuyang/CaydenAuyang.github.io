// check-states.mjs: the hero and Where it started in every state they can be in (Dec 12 2026,
// from the break pass on the Dec 11 redesign).
//
// "npm run check" runs it against a fresh build. To run it alone, with the site previewed in another
// terminal: BASE=http://localhost:4321 node scripts/check-states.mjs
//
// Checks, at 1440 x 900 unless it says otherwise:
//   - the fallback stills (public/world/fallback-hero*.webp) and the link preview (public/og.png)
//     were rendered from the figure that ships: public/world/stills.json records the SHA-256 of
//     public/figure/figure-hi.bin they were made from (scripts/stills.mjs writes it). A new figure
//     with old stills shows the old figure in print, in snapshot, without WebGL and until the
//     canvas is up.
//   - motion on: Where it started draws when it comes into view and every step ends up shown;
//     pointing at a step dims the other line
//   - the page's module scripts never run (a browser without modules, or the script failing to
//     load): every step of Where it started is still shown, and its lines drawn
//   - reduced motion and ?snapshot: the steps are shown without scrolling to them
//   - the year groups in Where it started are not landmarks (a named <section> is a region, and a
//     screen reader's landmark list would gain "2024", "2025", "2026")
//   - the name is one heading, "Cayden Auyang", for assistive technology
//   - AUYANG's windows follow a mouse pointer near the name and switch off when it leaves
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
const steps = (page) => page.evaluate(() => [...document.querySelectorAll('.start__step')].map((e) => Number(getComputedStyle(e).opacity)));
const lanes = (page) => page.evaluate(() => [...document.querySelectorAll('.start__lane')].map((e) => getComputedStyle(e, '::before').transform));
const allShown = (ops) => ops.length > 0 && ops.every((o) => o === 1);
const allDrawn = (ts) => ts.length > 0 && ts.every((t) => t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)');

async function open(url, options = {}, prepare) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (prepare) await prepare(page);
  await page.goto(new URL(url, BASE).href);
  return { context, page, errors };
}
async function toPanel(page) {
  await page.locator('#mission-panel').scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 250);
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

  const box = await page.locator('.hero__name-line--lit').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(200);
  const lit = () => page.evaluate(() => [...document.querySelectorAll('.hero__name-line--lit .hero__ch-in')].map((e) => e.style.getPropertyValue('--lx')));
  check((await lit()).every((v) => v && v !== '-9999px'), "AUYANG's windows follow the pointer near the name");
  await page.mouse.move(5, 890);
  await page.waitForTimeout(200);
  check((await lit()).every((v) => v === '-9999px'), 'and switch off when it moves away');

  const regions = await page.evaluate(
    () => document.querySelectorAll('#mission-panel section[aria-labelledby], #mission-panel section[aria-label], #mission-panel [role="region"]').length,
  );
  check(regions === 0, `no landmarks inside Where it started (found ${regions})`);

  const before = await steps(page);
  check(before.length > 0 && before.every((o) => o === 0), 'before Where it started comes into view its steps wait to be drawn');
  await toPanel(page);
  await page.waitForFunction(() => document.querySelector('#mission-panel')?.classList.contains('is-drawn'), null, { timeout: 8000 }).catch(() => {});
  check(allShown(await steps(page)), 'Where it started draws and every step ends up shown');
  check(allDrawn(await lanes(page)), 'and its lines are drawn');
  // The wheel above starts Lenis's smooth scroll; on a slow runner it is still moving the page when
  // the pointer arrives, so the step slides out from under it. Wait for the page to come to rest,
  // then point, and nudge the pointer so hover is worked out against the settled layout.
  await page.waitForFunction(
    () =>
      new Promise((resolve) => {
        const y = window.scrollY;
        setTimeout(() => resolve(window.scrollY === y), 300);
      }),
    null,
    { timeout: 8000 },
  );
  await page.locator('.start__step--ais').first().hover();
  const at = await page.locator('.start__step--ais').first().boundingBox();
  await page.mouse.move(at.x + at.width / 2 + 1, at.y + at.height / 2);
  await page.waitForTimeout(400);
  const dim = await page.evaluate(() => Number(getComputedStyle(document.querySelector('.start__step--wisers')).opacity));
  check(dim < 0.5, `pointing at an AI Simply step dims the Wisers steps (opacity ${dim})`);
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
  await toPanel(page);
  await page.waitForTimeout(2500);
  const ops = await steps(page);
  check(allShown(ops), `every step of Where it started is shown (opacities ${ops.join(', ')})`);
  check(allDrawn(await lanes(page)), 'and its lines are drawn');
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
  check(allShown(await steps(page)), 'every step is shown before it is scrolled to');
  check(allDrawn(await lanes(page)), 'and the lines are drawn');
  await context.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} check(s) failed.` : '\nAll state checks passed.');
process.exit(failures.length ? 1 : 0);
