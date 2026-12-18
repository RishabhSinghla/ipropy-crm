/**
 * The four chips at the right of the ribbon are icons with a tiny one-word name under them (owner, 9 and 20 December 2026): New, Task,
 * Call Log and Lost reason. Each keeps its name for a screen reader and its tooltip for everybody else.
 */
import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1500, height: 950 } });

const CHIPS = [
  { testId: 'new-records-chip', name: 'New', short: 'New' },
  { testId: 'call-log-filter', name: 'Call Log', short: 'Call Log' },
  { testId: 'lost-reason-filter', name: 'Lost reason', short: 'Lost' },
] as const;

for (const module of ['leads', 'properties']) {
  test(`${module}: the ribbon chips are icons with a name`, async ({ page }) => {
    await page.goto(`/${module}`);
    await expect(page.getByText(/^[\d,]+ records$|of [\d,]+ records/).first()).toBeVisible({ timeout: 30_000 });

    for (const chip of CHIPS) {
      const button = page.getByTestId(chip.testId);
      await expect(button, chip.testId).toBeVisible();
      await expect(button.locator('svg').first()).toBeVisible();
      expect((await button.innerText()).trim(), `${chip.testId} carries only its one-word name`).toBe(chip.short);
      expect(`${await button.getAttribute('aria-label') ?? ''} ${await button.getAttribute('title') ?? ''}`).toContain(chip.name);
    }

    // Task has no test id; it is found by its name, and it shows only its short name.
    const task = page.getByRole('button', { name: 'Task', exact: true });
    if (await task.count()) {
      await expect(task.first()).toBeVisible();
      expect((await task.first().innerText()).replace(/\d+/g, '').trim()).toBe('Task');
    }
  });
}
