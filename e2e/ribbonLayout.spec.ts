/**
 * The ribbon (owner, 18 December 2026): Agent and Type are icons on the right beside Task and Call Log,
 * every stage box is the same width, and the Task icon carries today's count.
 */
import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1500, height: 950 } });

test('Contacts: stage boxes are one width and Agent / Type sit with the right-hand icons', async ({ page }) => {
  await page.goto('/leads');
  await expect(page.getByTestId('pipeline-stage-ribbon')).toBeVisible({ timeout: 30_000 });
  const stages = page.getByRole('group', { name: 'Filter by stage options' }).getByRole('button');
  const widths = await stages.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
  expect(widths.length).toBeGreaterThan(3);
  expect(new Set(widths).size, `stage widths ${widths}`).toBe(1);

  const task = page.getByRole('button', { name: 'Task', exact: true });
  const type = page.getByTestId('contact-type-filter');
  await expect(type).toBeVisible();
  const [taskBox, typeBox, stageBox] = [await task.boundingBox(), await type.boundingBox(), await stages.last().boundingBox()];
  expect(typeBox!.x).toBeGreaterThan(stageBox!.x);
  expect(typeBox!.x).toBeLessThan(taskBox!.x);
  expect((await type.innerText()).trim()).toBe('Type');
});

test('Contacts: the Agent list shows every agent at once, with no scrollbar', async ({ page }) => {
  await page.goto('/leads');
  await expect(page.getByTestId('pipeline-stage-ribbon')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('ribbon-agent-filter').click();
  const chips = page.getByText('Filter by agent').locator('xpath=../..').locator('.grid');
  await expect(chips).toBeVisible();
  const { scroll, shown } = await chips.evaluate((el) => ({ scroll: el.scrollHeight, shown: el.clientHeight }));
  expect(scroll, 'the chip grid must not need scrolling').toBeLessThanOrEqual(shown);
});
