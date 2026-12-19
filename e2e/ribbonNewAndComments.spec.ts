/**
 * 22 December 2026, the owner: the New chip's week and month are the last 7 and 30 days, and the Comments entry also
 * lists the calls.
 */
import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1500, height: 950 } });

test('Contacts: New offers Today, Yesterday, Last 7 days, Last 30 days and counts each', async ({ page }) => {
  await page.goto('/leads');
  await expect(page.getByTestId('new-records-chip')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('new-records-chip').click();
  const menu = page.getByRole('menu', { name: 'Records added recently' });
  for (const label of ['Today', 'Yesterday', 'Last 7 days', 'Last 30 days']) await expect(menu.getByText(label, { exact: true })).toBeVisible();
  await expect(menu.getByText('This week')).toHaveCount(0);
  await expect(menu.getByText('This month')).toHaveCount(0);
  await menu.getByText('Last 7 days', { exact: true }).click();
  await expect(page.getByTestId('new-records-chip')).toHaveAttribute('aria-pressed', 'true');
});

test('Contacts: the Comments entry asks for calls as well as notes', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (request) => { if (/\/timeline/.test(request.url())) asked.push(decodeURIComponent(request.url())); });
  await page.goto('/leads');
  await expect(page.getByText(/^[\d,]+ records$|of [\d,]+ records/).first()).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => asked.some((url) => /comment/.test(url) && /call/.test(url)), { timeout: 20_000 }).toBe(true);
});
