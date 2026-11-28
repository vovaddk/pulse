import { expect, test } from '@playwright/test';
import { ARTISTS } from '../src/data/festival.ts';

const PAGES = [
  ['/', /PULSE 2027/],
  ['/lineup/', /Line-up/],
  ['/schedule/', /Schedule/],
  ['/tickets/', /Tickets/],
  ['/info/', /Info/],
  ['/artist/nova-kairo/', /NOVA KAIRO/],
] as const;

test.describe('every page', () => {
  for (const [path, title] of PAGES) {
    test(`${path} renders with no console errors @mobile`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toBeVisible();
      // Nothing wider than the viewport.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }

  test('all 36 artist pages are pre-rendered with their own title', async ({ request }) => {
    expect(ARTISTS).toHaveLength(36);
    for (const a of ARTISTS) {
      const res = await request.get(`/artist/${a.slug}/`);
      expect(res.status(), a.slug).toBe(200);
      const html = await res.text();
      expect(html).toContain(`<title>${a.name.replaceAll('&', '&amp;')} · `);
      expect(html).toContain(`data-day="${a.day}"`);
    }
  });

  test('the site says it is fictional', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer')).toContainText('PULSE is fictional');
  });
});

test('main navigation reaches every section', async ({ page }) => {
  await page.goto('/');
  for (const [label, url] of [
    ['Line-up', /\/lineup\/$/],
    ['Schedule', /\/schedule\/$/],
    ['Tickets', /\/tickets\/$/],
    ['Info', /\/info\/$/],
  ] as const) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
  }
});

test('an unknown URL gets the 404 flyer', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wrong stage.');
});
