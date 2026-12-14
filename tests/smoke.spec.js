// Home loads and its button goes to About; About's card pack reopens sealed (the old Safari bug); Portfolio stays hidden; Recolor is served.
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

test('home page loads and "Who is this guy?" goes to About', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page).toHaveTitle('ARLO/DENDI');
  await expect(page.locator('#loader .ld-wave')).toHaveCount(1);
  await expect(page.locator('#loader')).toHaveClass(/done/, { timeout: 10_000 });
  await expect(page.locator('#build')).toHaveText('BUILD abcdef1');
  await expect(page.locator('#clock-time')).toHaveText(/^\d\d:\d\d:\d\d$/);
  await expect(page.locator('nav, footer').getByRole('link', { name: 'About' })).toHaveCount(0);

  await page.getByRole('link', { name: 'Who is this guy?' }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
  await expect(page.locator('.about-hero h1')).toBeVisible();
  await expect(page.locator('.about-portfolio')).toHaveCount(1); // the published projects
  await expect(page.locator('#loader, .portrait-field')).toHaveCount(0);

  expect(errors).toEqual([]);
});

test.describe(() => {
  // GitHub's runner has no graphics card, so About's WebGL animations crawl there and the pack never
  // finishes in time. With reduced motion (which the site supports) this checks the flow, not the frame rate.
  test.use({ reducedMotion: 'reduce' });

  test("About's Reveal button opens the card pack, which reopens sealed", async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/about');
    // Sections stay hidden until they scroll into view (AnimatedContent), so scroll there first, as a visitor would.
    await page.locator('.about-ending').scrollIntoViewIfNeeded();

    const card = page.locator('#card');
    for (let round = 1; round <= 2; round++) {
      await page.locator('#gift-open').click();
      await expect(page.locator('#pack-screen')).toHaveClass(/is-open/);
      await expect(card).toBeHidden(); // sealed, card not out yet
      await expect(page.locator('#pack-screen')).toHaveCSS('opacity', '1'); // fade-in done; a person can't tap sooner

      await page.getByRole('button', { name: 'Open the card pack' }).click({ force: true }); // the pack floats
      await expect(card).toBeVisible({ timeout: 8_000 }); // tear, deal and turn play out first
      await expect(card.locator('.card-foot i')).toHaveText('"Test quote." — Tester');
      await page.locator('#pack-flip').click(); // the back's links are hidden until the card is turned
      await expect(card.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
        'href',
        /linkedin\.com/,
      );

      await page.locator(round === 1 ? '#pack-done' : '#pack-close').click();
      await expect(page.locator('#pack-screen')).not.toHaveClass(/is-open/);
    }

    expect(errors).toEqual([]);
  });
});

test('Portfolio is not published', async ({ page }) => {
  const response = await page.goto('/portfolio');
  expect(response.status()).toBe(404);
});

test('Recolor page is served, unlisted, with its controls', async ({ page }) => {
  // Only the page itself: the camera and the model (from a CDN) are not part of the smoke test.
  const response = await page.goto('/recolor/');
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle('ARLO/DENDI/RECOLOR');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('#pick')).toBeVisible();
});
