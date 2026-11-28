/**
 * Screenshots of every page at the four reference widths.
 *
 *   npm run build && npm run preview      # serves http://localhost:4847
 *   npm run screenshots                   # or: node scripts/screenshots.mjs --url http://localhost:5847 --out <dir>
 *
 * Motion is reduced for the capture so entrances and the spring never catch a half-drawn frame;
 * the pages are otherwise exactly what a visitor gets.
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const BASE = opt('url', 'http://localhost:4847').replace(/\/$/, '');
const OUT = opt('out', 'docs/screenshots');
const ONLY = opt('only', '');
const FULL = args.includes('--full');
const PNG = args.includes('--png');

const PAGES = [
  ['home', '/'],
  ['lineup', '/lineup/'],
  ['schedule', '/schedule/'],
  ['artist', '/artist/the-glassworks/'],
  ['tickets', '/tickets/'],
  ['info', '/info/'],
];
const WIDTHS = [
  [375, 812],
  [768, 1024],
  [1440, 900],
  [1920, 1080],
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [w, h] of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const [name, path] of PAGES) {
      if (ONLY && !ONLY.split(',').includes(name)) continue;
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      // Let lazy portraits print: scroll through the page once, then back to the top.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) {
          scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        scrollTo(0, 0);
        await new Promise((r) => setTimeout(r, 400));
      });
      // JPEG keeps the paper grain without multi-megabyte files; --png for pixel checks.
      const file = `${OUT}/${name}-${w}.${PNG ? 'png' : 'jpg'}`;
      await page.screenshot({ path: file, fullPage: FULL, ...(PNG ? {} : { type: 'jpeg', quality: 78 }) });
      console.log('saved', file);
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}
