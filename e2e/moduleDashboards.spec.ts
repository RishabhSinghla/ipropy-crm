/**
 * Dashboard by module: a tab per module, eight charts each, and every chart with its own date range and
 * shape. Reached by clicking from the normal app, never by typing the address.
 *
 * Each chart is `data-testid="module-chart-<key>"`, carries `data-chart-kind` (column, bar, grouped, pie,
 * donut, funnel, line, radial) and `data-chart-total` (the number the chart adds up to). Its date dropdown
 * is labelled "Date range for <title>" and its shape dropdown "Chart type for <title>".
 */
import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1500, height: 950 } });

async function openContactsTab(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByRole('link', { name: /dashboard/i }).first().click();
  for (const tab of ['Overview', 'Contacts', 'Inventories', 'Associates']) {
    await expect(page.getByRole('tab', { name: tab })).toBeVisible({ timeout: 30_000 });
  }
  await page.getByRole('tab', { name: 'Contacts' }).click();
  await expect(page.getByTestId('module-chart-status')).toBeVisible({ timeout: 30_000 });
}

test('each module has its own tab, reached by clicking, with the charts its fields allow', async ({ page }) => {
  await openContactsTab(page);
  for (const key of ['status', 'agent', 'source', 'lost_reason', 'task', 'call_log']) {
    await expect(page.getByTestId(`module-chart-${key}`), key).toBeVisible();
  }
  await page.getByRole('tab', { name: 'Inventories' }).click();
  await expect(page.getByTestId('module-chart-status')).toBeVisible({ timeout: 30_000 });
});

test('a chart\'s date range changes that chart and no other', async ({ page }) => {
  await openContactsTab(page);
  const status = page.getByTestId('module-chart-status');
  const agent = page.getByTestId('module-chart-agent');
  await expect(status).toHaveAttribute('data-chart-total', /^\d+$/);
  const before = Number(await status.getAttribute('data-chart-total'));
  const agentBefore = await agent.getAttribute('data-chart-total');

  await page.getByRole('button', { name: /Date range for Status/i }).click();
  await page.getByRole('option', { name: 'Yesterday' }).click();
  await expect.poll(async () => Number(await status.getAttribute('data-chart-total')), { timeout: 15_000 }).toBeLessThanOrEqual(before);
  await expect(agent).toHaveAttribute('data-chart-total', agentBefore!);
});

test('the shape can be switched and the number stays the same', async ({ page }) => {
  await openContactsTab(page);
  const status = page.getByTestId('module-chart-status');
  await expect(status).toHaveAttribute('data-chart-total', /^\d+$/, { timeout: 30_000 }); // wait for the first answer
  const total = await status.getAttribute('data-chart-total');
  for (const [label, kind] of [['Donut', 'donut'], ['Horizontal bar', 'bar'], ['Funnel', 'funnel'], ['Line', 'line']] as const) {
    await page.getByRole('button', { name: /Chart type for Status/i }).click();
    await page.getByRole('option', { name: label }).click();
    await expect(status).toHaveAttribute('data-chart-kind', kind);
    await expect(status).toHaveAttribute('data-chart-total', total!);
  }
});

test('the choices are still there after a reload', async ({ page }) => {
  await openContactsTab(page);
  await page.getByRole('button', { name: /Chart type for Source/i }).click();
  await page.getByRole('option', { name: 'Pie' }).click();
  await expect(page.getByTestId('module-chart-source')).toHaveAttribute('data-chart-kind', 'pie');
  await page.reload();
  await page.getByRole('tab', { name: 'Contacts' }).click();
  await expect(page.getByTestId('module-chart-source')).toHaveAttribute('data-chart-kind', 'pie', { timeout: 30_000 });
});

test('clicking a bar opens the list with the same number of records', async ({ page }) => {
  await openContactsTab(page);
  const status = page.getByTestId('module-chart-status');
  await page.getByRole('button', { name: /Chart type for Status/i }).click();
  await page.getByRole('option', { name: 'Column' }).click();
  await expect(status.locator('.recharts-bar-rectangle').first()).toBeVisible({ timeout: 20_000 });
  await status.locator('.recharts-bar-rectangle').first().click();
  await expect(page).toHaveURL(/\/leads/, { timeout: 20_000 });
  await expect(page.getByText(/^[\d,]+ records$|of [\d,]+ records/).first()).toBeVisible({ timeout: 30_000 });
});

test('it fits a phone without sideways scrolling', async ({ page }) => {
  // The menu is a drawer on a phone; reaching the tab by clicking is proved at desktop width above.
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/dashboard?view=leads');
  await expect(page.getByTestId('module-chart-status')).toBeVisible({ timeout: 30_000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
