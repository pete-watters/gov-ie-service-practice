import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const deployed = Boolean(process.env.BASE_URL);

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
}

test('an unknown address shows the page not found pattern', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  if (deployed) {
    expect(response?.status()).toBe(404);
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await expect(page).toHaveTitle('Page not found: Transport demo');
  await expectNoAxeViolations(page);
});

test('the footer sits at the bottom of a short page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/no-such-page');
  const footer = await page.locator('footer').boundingBox();
  expect(Math.round((footer?.y ?? 0) + (footer?.height ?? 0))).toBe(1000);
});

test('the form works on a phone with no sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await page.getByLabel('Your full name').fill('Test Parent');
  await page.getByLabel('Email address').fill('test@example.ie');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel("Child's full name").fill('Test Child');
  await page.getByRole('combobox', { name: 'School' }).fill('Galway');
  await page.getByRole('option', { name: 'Gaelscoil na Mara, Galway' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
  await expectNoAxeViolations(page);
});

test.describe('motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('content fades up as it arrives', async ({ page }) => {
    await page.goto('/');
    const animation = await page
      .locator('.cteic-intro')
      .evaluate((element) => getComputedStyle(element).animationName);
    expect(animation).toBe('cteic-fade-up');
  });
});

test('reduced motion turns the animations off', async ({ page }) => {
  await page.goto('/');
  const animation = await page
    .locator('.cteic-intro')
    .evaluate((element) => getComputedStyle(element).animationName);
  expect(animation).toBe('none');
});

test('the service unavailable page appears when the services do not start, and Try again recovers', async ({
  page,
}) => {
  test.skip(deployed, 'Stubs the API, so it runs against local servers only');
  test.setTimeout(60_000);
  await page.route('**/api/schools', (route) => route.fulfill({ status: 503, body: 'starting' }));
  await page.goto('/');
  await expect(page.locator('.cteic-loader', { hasText: 'Starting the service' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sorry, the service is unavailable' })).toBeFocused({
    timeout: 30_000,
  });
  await expectNoAxeViolations(page);

  await page.unroute('**/api/schools');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Apply for a school transport place');
});
