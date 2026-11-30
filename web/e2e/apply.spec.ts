import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('a parent applies for a school transport place', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Apply for a school transport place');

  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Enter your full name')).toBeVisible();

  await page.getByLabel('Your full name').fill('Aoife Byrne');
  await page.getByLabel('Email address').fill('aoife@example.ie');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel("Child's full name").fill('Cian Byrne');
  await page.getByRole('combobox', { name: 'School' }).selectOption({ label: 'Scoil Bhríde, Dublin' });
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByText('Check your answers before you submit.')).toBeVisible();
  await page.getByRole('button', { name: 'Submit application' }).click();

  await expect(page.getByText('Application submitted')).toBeVisible();
  await expect(page.getByText(/Your reference number is \d+/)).toBeVisible();
});

test('the first step has no detectable accessibility violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('Your full name')).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});
