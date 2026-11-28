/**
 * Records docs/pulse.gif: the flyer's inks drifting with the cursor and a fast scroll, the
 * loop playing into the halftone sun, the line-up print preview and starring a set.
 *
 *   npm run build && npm run preview
 *   node scripts/record-gif.mjs [--url http://localhost:4847]
 *
 * Frames are screenshots from Playwright's Chromium, palette-quantised with gifenc.
 */
import { writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import gifenc from 'gifenc';
import { PNG } from 'pngjs';

const { GIFEncoder, quantize, applyPalette } = gifenc;
const i = process.argv.indexOf('--url');
const BASE = (i >= 0 ? process.argv[i + 1] : 'http://localhost:4847').replace(/\/$/, '');
const W = 1280;
const H = 800;
const SCALE = 0.5; // the GIF is 640×400
const FRAME_MS = 90;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
const gif = GIFEncoder();
let frames = 0;

async function frame(delay = FRAME_MS) {
  const png = PNG.sync.read(await page.screenshot({ type: 'png' }));
  const palette = quantize(png.data, 128, { format: 'rgb444' });
  const index = applyPalette(png.data, palette, 'rgb444');
  gif.writeFrame(index, png.width, png.height, { palette, delay });
  frames++;
}
async function hold(n) {
  for (let k = 0; k < n; k++) await frame();
}
const settle = () => page.evaluate(() => document.fonts.ready);

try {
  // 1. The flyer: the cursor pulls the plates out of register.
  await page.goto(`${BASE}/`);
  await settle();
  await page.waitForTimeout(1200);
  await page.mouse.move(W * 0.2, H * 0.3);
  await hold(3);
  for (let k = 0; k <= 10; k++) {
    await page.mouse.move(W * (0.2 + k * 0.06), H * (0.3 + Math.sin(k / 2) * 0.15));
    await frame();
  }
  // 2. A fast flick: plates tear apart and the headline squashes, then springs back.
  for (let k = 0; k < 6; k++) {
    await page.mouse.wheel(0, 260);
    await frame(60);
  }
  await hold(4);
  // 3. The loop: press play, the sun listens.
  await page.locator('.loop').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.locator('.loop [data-play]').click();
  await hold(22);
  await page.locator('.loop [data-play]').click();
  // 4. Line-up: hover names to pull their prints.
  await page.goto(`${BASE}/lineup/`);
  await settle();
  await page.waitForTimeout(600);
  await page.evaluate(() => scrollTo(0, 320));
  await page.waitForTimeout(300);
  for (const slug of ['nova-kairo', 'siren-unit', 'the-glassworks', 'ultraviolet-choir']) {
    const box = await page.locator(`.poster [data-preview="${slug}"]`).boundingBox();
    if (!box) continue;
    await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.5, { steps: 4 });
    await page.waitForTimeout(250);
    await hold(5);
  }
  // 5. Schedule: star two sets and see the clash.
  await page.goto(`${BASE}/schedule/`);
  await settle();
  await page.evaluate(() => scrollTo(0, 300));
  await page.waitForTimeout(400);
  await hold(3);
  await page.getByRole('button', { name: 'Add Siren Unit to my schedule' }).first().click();
  await hold(4);
  await page.getByRole('button', { name: 'Add Tamsin Oyelaran to my schedule' }).first().click();
  await hold(8);
} finally {
  await browser.close();
}

gif.finish();
await writeFile('docs/pulse.gif', gif.bytes());
console.log(`docs/pulse.gif: ${frames} frames, ${(gif.bytes().length / 1024 / 1024).toFixed(1)} MB`);
