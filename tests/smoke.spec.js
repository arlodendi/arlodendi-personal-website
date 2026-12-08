// Home loads and the gift reopens sealed (the old Safari bug); About is linked and loads; Portfolio stays hidden.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Outside services are stubbed so the test never depends on them or their rate limits.
  await page.route('https://dummyjson.com/**', (route) =>
    route.fulfill({ json: { quote: 'Test quote.', author: 'Tester' } }),
  );
  await page.route('https://api.github.com/**', (route) =>
    route.fulfill({
      json: { sha: 'abcdef1234567', commit: { committer: { date: '2026-01-02T03:04:05Z' } } },
    }),
  );
});

test('home page loads and the gift reopens sealed', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page).toHaveTitle('Arlo Dendi');
  await expect(page.locator('#loader')).toHaveClass(/done/, { timeout: 10_000 });
  await expect(page.locator('#build')).toHaveText('BUILD abcdef1');
  await expect(page.locator('#clock-time')).toHaveText(/^\d\d:\d\d:\d\d$/);

  const card = page.locator('#card');
  for (let round = 1; round <= 2; round++) {
    await page.locator('#gift-open').click();
    await expect(page.locator('#pack-screen')).toHaveClass(/is-open/);
    await expect(card).toHaveCount(0); // sealed, card not out yet
    await expect(page.locator('#pack-screen')).toHaveCSS('opacity', '1'); // fade-in done; a person can't tap sooner

    await page.getByRole('button', { name: 'Buka pack kartu' }).click({ force: true }); // the pack floats
    await page.getByRole('button', { name: 'Turn this card over' }).click({ force: true });
    await expect(card).toBeVisible({ timeout: 5_000 });
    await expect(card.locator('.card-foot i')).toHaveText('"Test quote." — Tester');
    await page.locator('#pack-flip').click(); // the back's links are hidden until the card is turned
    await expect(card.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
      'href',
      /linkedin\.com/,
    );

    await page.locator('#pack-done').click();
    await expect(page.locator('#pack-screen')).not.toHaveClass(/is-open/);
  }

  expect(errors).toEqual([]);
});

test('About is linked from the top bar and footer, and its Reveal button opens the card pack', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  for (const area of ['nav', 'footer']) {
    await page.goto('/');
    await page.locator(area).getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about\/?$/);
  }
  await expect(page.locator('.about-hero h1')).toBeVisible();
  await expect(page.locator('.about-portfolio')).toHaveCount(0); // draft projects never reach the live site
  await expect(page.locator('nav [aria-current="page"]')).toHaveText('About');
  await expect(page.locator('#loader, .portrait-field')).toHaveCount(0);

  // the Ending's "Reveal It Now!" opens the home page's card pack. Sections stay hidden until they
  // scroll into view (AnimatedContent), so scroll there first, as a visitor would.
  await page.locator('.about-ending').scrollIntoViewIfNeeded();
  await page.locator('#gift-open').click();
  await expect(page.locator('#pack-screen')).toHaveClass(/is-open/);
  await page.locator('#pack-close').click();
  await expect(page.locator('#pack-screen')).not.toHaveClass(/is-open/);

  expect(errors).toEqual([]);
});

test('Portfolio is not published', async ({ page }) => {
  const response = await page.goto('/portfolio');
  expect(response.status()).toBe(404);
});
