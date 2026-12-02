import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// WCAG 2.2 AA plus axe best practice, not just axe's defaults.
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
}

test('a parent applies for a school transport place', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Apply for a school transport place');

  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.cteic-error-summary')).toBeFocused();
  await expect(page.getByRole('link', { name: 'Enter your full name' })).toHaveAttribute('href', '#parentName');
  await expectNoAxeViolations(page);

  await page.getByLabel('Your full name').fill('Aoife Byrne');
  await page.getByLabel('Email address').fill('aoife@example.ie');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Child and school' })).toBeFocused();
  await expect(page).toHaveTitle('Child and school: Transport demo');

  await page.getByLabel("Child's full name").fill('Cian Byrne');
  await page.getByRole('combobox', { name: 'School' }).fill('Bhríde');
  await page.getByRole('option', { name: 'Scoil Bhríde, Dublin' }).click();
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByText('Check your answers before you submit.')).toBeVisible();
  await page.getByRole('button', { name: 'Submit application' }).click();

  await expect(page.getByRole('heading', { name: 'Application submitted' })).toBeFocused();
  await expectNoAxeViolations(page);
  await expect(page.locator('.cteic-confirmation-reference')).toHaveText(/Your reference number is \d+/);
});

test('the first step has no detectable accessibility violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('Your full name')).toBeVisible();
  await expectNoAxeViolations(page);
});
