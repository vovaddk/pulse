import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/lineup/', '/schedule/', '/artist/mira-okonkwo-lind/', '/tickets/', '/info/', '/404.html'];

test.describe('axe (WCAG 2.2 AA)', () => {
  for (const path of PAGES) {
    test(`${path} has no violations @mobile`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('plates stay in register and nothing animates', async ({ page }) => {
    await page.goto('/');
    await page.mouse.move(200, 200);
    await page.mouse.wheel(0, 1800);
    await page.waitForTimeout(200);
    const drift = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--drift').trim());
    expect(Number(drift)).toBe(0);
    // Colour fades on controls are allowed; anything that moves, scales or rotates is not.
    const running = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => a.playState === 'running')
          .filter((a) => !(a instanceof CSSTransition && /color/.test(a.transitionProperty))).length,
    );
    expect(running).toBe(0);
  });
});

test.describe('photosensitivity', () => {
  /**
   * WCAG 2.3.1: no more than three flashes in any one second. We play the loop and sample the
   * audio visual every frame for four seconds, measuring ink coverage (the share of the canvas
   * covered by dots). A "flash" here is a pair of opposing coverage swings of at least 10% of the
   * canvas; the visual must stay well under three of those per second.
   */
  test('the audio visual never flashes more than 3 times a second', async ({ page }) => {
    await page.goto('/');
    await page.locator('.loop [data-play]').click();
    await page.locator('.loop').scrollIntoViewIfNeeded();
    const result = await page.evaluate(async () => {
      const c = document.querySelector<HTMLCanvasElement>('canvas[data-sun="loop"]')!;
      const ctx = c.getContext('2d')!;
      const cov: number[] = [];
      const t0 = performance.now();
      while (performance.now() - t0 < 4000) {
        await new Promise((r) => requestAnimationFrame(r));
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        let a = 0;
        for (let i = 3; i < d.length; i += 32) a += d[i];
        cov.push(a / (d.length / 32) / 255);
      }
      let swings = 0;
      let dir = 0;
      let ext = cov[0];
      for (const v of cov) {
        const nd = v > ext ? 1 : v < ext ? -1 : 0;
        if (!dir) {
          dir = nd;
          ext = v;
        } else if (nd === dir || nd === 0) {
          ext = nd ? v : ext;
        } else if (Math.abs(v - ext) >= 0.1) {
          swings++;
          dir = nd;
          ext = v;
        }
      }
      return { frames: cov.length, flashesPerSecond: swings / 2 / 4, range: Math.max(...cov) - Math.min(...cov) };
    });
    test.info().annotations.push({ type: 'photosensitivity', description: JSON.stringify(result) });
    console.log('photosensitivity', JSON.stringify(result));
    // 10 samples a second is plenty to see a 3 Hz flash, and holds up on a busy CI runner.
    expect(result.frames).toBeGreaterThan(40);
    expect(result.flashesPerSecond).toBeLessThan(3);
  });
});
