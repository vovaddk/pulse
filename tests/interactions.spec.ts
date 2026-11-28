import { expect, test } from '@playwright/test';

test.describe('line-up', () => {
  test('day filter re-inks the page and hides other days', async ({ page }) => {
    await page.goto('/lineup/');
    await page.getByRole('button', { name: 'Sat 19' }).click();
    await expect(page.getByRole('button', { name: 'Sat 19' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('body')).toHaveAttribute('data-day', 'sat');
    await expect(page.locator('.poster__day[data-day="fri"]')).toBeHidden();
    await expect(page.locator('.card:visible')).toHaveCount(12);
    await expect(page).toHaveURL(/day=sat/);
  });

  test('the filter announces the new count, even mid view transition', async ({ page }) => {
    await page.goto('/lineup/');
    await page.getByRole('button', { name: 'Sun 20' }).click();
    await expect(page.locator('[data-announce]')).toHaveText('Showing 12 acts on Sunday.');
  });

  test('focusing a name pulls its print', async ({ page }) => {
    await page.goto('/lineup/');
    await page.locator('.poster [data-preview="siren-unit"]').focus();
    await expect(page.locator('[data-preview-card]')).toHaveClass(/is-on/);
    await expect(page.locator('[data-preview-cap]')).toHaveText('FRI · Foundry · 21:30');
  });
});

test.describe('schedule', () => {
  test('tabs work with the keyboard and the URL', async ({ page }) => {
    await page.goto('/schedule/?day=sun');
    await expect(page.getByRole('tab', { name: /SUN/ })).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('tab', { name: /SUN/ }).focus();
    await page.keyboard.press('Home');
    await expect(page.getByRole('tab', { name: /FRI/ })).toBeFocused();
    await expect(page.getByRole('tab', { name: /FRI/ })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#panel-sat')).toBeVisible();
    await expect(page.locator('#panel-fri')).toBeHidden();
  });

  test('removing a star from My schedule keeps keyboard focus in the list', async ({ page }) => {
    await page.goto('/schedule/');
    await page.getByRole('button', { name: 'Add Siren Unit to my schedule' }).first().click();
    await page.getByRole('button', { name: 'Add NOVA KAIRO to my schedule' }).first().click();
    const firstInList = page.locator('.mine__list [data-star]').first();
    await firstInList.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.mine__list li')).toHaveCount(1);
    await expect(page.locator('.mine__list [data-star]').first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#mine-h')).toBeFocused();
  });

  test('stage filter hides that stage', async ({ page }) => {
    await page.goto('/schedule/');
    await page.locator('label.chip', { hasText: 'Hangar' }).click();
    await expect(page.locator('#panel-fri .set[data-stage="hangar"]').first()).toBeHidden();
    await expect(page.locator('#panel-fri .set[data-stage="foundry"]').first()).toBeVisible();
  });

  test('stars build My schedule, warn on clashes and survive a reload @mobile', async ({ page }) => {
    await page.goto('/schedule/');
    await page.getByRole('button', { name: 'Add Siren Unit to my schedule' }).first().click();
    await page.getByRole('button', { name: 'Add Tamsin Oyelaran to my schedule' }).first().click();
    await expect(page.locator('.mine__list li')).toHaveCount(2);
    await expect(page.locator('.mine__clash')).toHaveCount(2);
    await expect(page.locator('[data-nav-count]')).toHaveText('2');
    await page.reload();
    await expect(page.locator('.mine__list li')).toHaveCount(2);
    await page.getByLabel(/My schedule only/).check();
    await expect(page.locator('#panel-fri .set:visible')).toHaveCount(2);
    await page.getByRole('button', { name: 'Clear all stars' }).click();
    await expect(page.locator('.mine__list li')).toHaveCount(0);
    await page.getByRole('button', { name: 'Undo clear' }).click();
    await expect(page.locator('.mine__list li')).toHaveCount(2);
  });
});

test.describe('tickets', () => {
  test('steppers total the order and checkout stays off @mobile', async ({ page }) => {
    await page.goto('/tickets/');
    await page.getByRole('button', { name: 'Add one weekend ticket' }).click();
    await page.getByRole('button', { name: 'Add one weekend ticket' }).click();
    await page.getByRole('button', { name: 'Add one day ticket' }).click();
    await page.locator('label.chip', { hasText: 'Sun 20' }).click();
    await expect(page.locator('[data-total]')).toHaveText('€527');
    await expect(page.locator('[data-order-lines]')).toContainText('Day ticket · Sunday');
    await expect(page.locator('body')).toHaveAttribute('data-day', 'sun');
    // Checkout is aria-disabled (it stays focusable and explains itself), so Playwright needs force.
    await expect(page.getByRole('button', { name: 'Checkout' })).toHaveAttribute('aria-disabled', 'true');
    await page.getByRole('button', { name: 'Checkout' }).click({ force: true });
    await expect(page.locator('[data-announce]')).toContainText('Checkout is switched off');
  });

  test('an order stops at eight tickets', async ({ page }) => {
    await page.goto('/tickets/');
    const add = page.getByRole('button', { name: 'Add one weekend ticket' });
    for (let i = 0; i < 8; i++) await add.click();
    await expect(page.locator('[data-tier="weekend"] [data-qty]')).toHaveText('8');
    await expect(page.locator('[data-limit]')).toBeVisible();
    await expect(add).toHaveAttribute('aria-disabled', 'true');
    await add.click({ force: true });
    await expect(page.locator('[data-tier="weekend"] [data-qty]')).toHaveText('8');
  });
});

test.describe('motion and sound', () => {
  test('Still mode stops motion and is remembered', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Still' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-still', '');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-still', '');
    await expect(page.getByRole('button', { name: 'Still' })).toHaveAttribute('aria-pressed', 'true');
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

  test('the loop only starts on PLAY, and mutes and stops', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveAttribute('data-audio', 'playing');
    const play = page.locator('.masthead [data-play]');
    await play.click();
    await expect(page.locator('html')).toHaveAttribute('data-audio', 'playing');
    await expect(play).toContainText('Stop the loop');
    const mute = page.locator('.masthead [data-mute]');
    await mute.click();
    await expect(page.locator('html')).toHaveAttribute('data-audio', 'muted');
    await expect(mute).toHaveAttribute('aria-pressed', 'true');
    await play.click();
    await expect(page.locator('html')).toHaveAttribute('data-audio', 'idle');
  });
});
