// render.mjs: renders the hero's sky lanterns (tools/lanterns/render.html) and writes the sprites.
//   node tools/lanterns/render.mjs [--out DIR] [--size 600]
// Writes DIR/raw-<name>.png and DIR/raw-<name>-mask.png; pack.py crops and packs them.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(process.env.PW_GLOBAL ?? '', 'playwright'))); }

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('--out', path.join(ROOT, 'tools/lanterns/out')));
const SIZE = Number(arg('--size', 600));

// Paper colours: [little light, some, a lot, white-hot]. Sky lanterns are thin rice paper; lit
// from inside, white paper glows amber to cream, red paper glows red-orange to gold.
export const VARIANTS = [
  { name: 'amber', tint: [[0.26, 0.07, 0.02], [0.95, 0.45, 0.1], [1.0, 0.74, 0.32], [1.0, 0.95, 0.8]], yaw: 0.35, roll: 0.02, seed: 1 },
  { name: 'red', tint: [[0.2, 0.03, 0.015], [0.82, 0.16, 0.05], [1.0, 0.5, 0.14], [1.0, 0.86, 0.55]], yaw: 0.05, roll: -0.03, seed: 2 },
  { name: 'gold', tint: [[0.3, 0.1, 0.025], [1.0, 0.58, 0.16], [1.0, 0.82, 0.42], [1.0, 0.97, 0.86]], yaw: 0.6, roll: 0.035, seed: 3 },
  { name: 'orange', tint: [[0.24, 0.05, 0.015], [0.93, 0.33, 0.07], [1.0, 0.64, 0.24], [1.0, 0.92, 0.72]], yaw: -0.25, roll: -0.015, seed: 4 },
];

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const server = createServer(async (req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { const b = await readFile(p); res.writeHead(200, { 'content-type': types[path.extname(p)] ?? 'application/octet-stream' }).end(b); }
  catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const port = server.address().port;

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', (m) => m.type() === 'error' && console.error('page:', m.text()));
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.goto(`http://127.0.0.1:${port}/tools/lanterns/render.html`);
await page.waitForFunction(() => window.ready === true);
// The four sky lanterns, then the one that opens into the photo: the amber one, drawn bigger.
const jobs = [...VARIANTS.map((v) => ({ ...v, px: SIZE })), { ...VARIANTS[0], name: 'lamp', px: SIZE * 2 }];
for (const v of jobs) {
  const { color, mask } = await page.evaluate((o) => window.renderLantern(o), { ...v, width: v.px, height: Math.round(v.px * 1.25) });
  await writeFile(path.join(OUT, `raw-${v.name}.png`), Buffer.from(color.split(',')[1], 'base64'));
  await writeFile(path.join(OUT, `raw-${v.name}-mask.png`), Buffer.from(mask.split(',')[1], 'base64'));
  console.log('rendered', v.name);
}
await browser.close();
server.close();
