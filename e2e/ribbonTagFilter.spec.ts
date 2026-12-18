/**
 * The ribbon (owner, 22 December 2026): no "All" status box, a Tag icon with a counted filter, and no agent
 * picker inside the Task and Call Log panels (the Agent icon is the one place to choose an agent).
 */
import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1500, height: 950 } });

test('Contacts: no All box, tag filter narrows to the tag, no agent picker in Task or Call Log', async ({ page }) => {
  await page.goto('/leads');
  await expect(page.getByTestId('pipeline-stage-ribbon')).toBeVisible({ timeout: 30_000 });
  const token = await page.evaluate(() => localStorage.getItem('ipropy.token'));
  const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };

  // The stage group starts at the first real status, not at an "All" box.
  const stages = page.getByRole('group', { name: 'Filter by stage options' }).getByRole('button');
  await expect(stages.first()).not.toContainText(/^All\b/);

  // A contact of our own carrying a tag of our own, so the count is exactly 1.
  const marker = `zz${Date.now()}`;
  const made = await page.request.post('/api/records/leads', { headers, data: { full_name: `Tag Probe ${marker}`, mobile: `9${String(Date.now()).slice(-9)}`, country_code: '+91' } });
  expect(made.status()).toBe(201);
  const id = (await made.json()).id as string;
  const tagged = await page.request.post(`/api/records/leads/${id}/tags`, { headers, data: { tags: [marker] } });
  expect(tagged.ok()).toBeTruthy();

  await page.reload();
  await expect(page.getByTestId('tag-filter')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('tag-filter').click();
  const row = page.getByLabel('Tags').getByRole('button', { name: new RegExp(marker) });
  await expect(row).toContainText('1');
  await row.click();
  await expect(page.getByTestId('tag-filter')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/^1 records$|of 1 records/).first()).toBeVisible({ timeout: 15_000 });

  // Task and Call Log no longer carry their own agent picker.
  await page.getByRole('button', { name: 'Task', exact: true }).click();
  await expect(page.getByText('Filter by agent')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.getByTestId('call-log-filter').click();
  await expect(page.getByText('Filter by agent')).toHaveCount(0);
});

test('Contacts: the Untagged row shows how many have no tag, and picking it lists exactly those', async ({ page }) => {
  await page.goto('/leads');
  await expect(page.getByTestId('tag-filter')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('tag-filter').click();
  const row = page.getByLabel('Tags').getByRole('button', { name: /^Untagged/ });
  await expect(row).toContainText(/\d/);
  const count = Number((await row.innerText()).replace(/\D/g, ''));
  expect(count).toBeGreaterThan(0);
  await row.click();
  await expect(page.getByTestId('tag-filter')).toHaveAttribute('aria-pressed', 'true');
  const shown = count.toLocaleString('en-IN');
  await expect(page.getByText(new RegExp(`of ${shown} records|^${shown} records$`)).first()).toBeVisible({ timeout: 15_000 });
});
