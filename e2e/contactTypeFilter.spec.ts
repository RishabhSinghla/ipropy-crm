/**
 * The Contact Type filter in the ribbon, beside Agent (owner, 10 December 2026): a dropdown of the module's
 * contact types with the record count beside each, and ticking one narrows the list to exactly that many.
 */
import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1500, height: 950 } });

test('Contacts: a contact type in the ribbon narrows the list to its own count', async ({ page }) => {
  await page.goto('/leads');
  await expect(page.getByText(/^[\d,]+ records$|of [\d,]+ records/).first()).toBeVisible({ timeout: 30_000 });

  const chip = page.getByTestId('contact-type-filter');
  await expect(chip).toBeVisible();
  // It sits after the Agent chip, in the same ribbon.
  const agent = page.getByTestId('ribbon-agent-filter');
  if (await agent.count()) {
    const [agentBox, chipBox] = [await agent.boundingBox(), await chip.boundingBox()];
    expect(chipBox!.x).toBeGreaterThan(agentBox!.x);
  }

  await chip.click();
  const panel = page.getByLabel('Contact types');
  await expect(panel.getByRole('button', { name: /^All types/ })).toBeVisible();

  // Take the first real type that has records, and read its count off the row.
  const rows = panel.getByRole('button').filter({ hasNot: page.getByText('All types') });
  const total = await rows.count();
  let picked = '';
  let expected = 0;
  for (let i = 0; i < total; i += 1) {
    const text = (await rows.nth(i).innerText()).replace(/\s+/g, ' ').trim();
    const match = text.match(/^(.*?) ([\d,]+)$/);
    if (match && Number(match[2]!.replace(/,/g, '')) > 0 && !/^All types/.test(text)) {
      picked = match[1]!; expected = Number(match[2]!.replace(/,/g, '')); await rows.nth(i).click(); break;
    }
  }
  expect(picked, 'a contact type with records').not.toBe('');
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');

  // The list now holds exactly that many records.
  await expect(page.getByText(new RegExp(`of ${expected.toLocaleString('en-IN').replace(/,/g, ',?')} records|^${expected} records$`)).first())
    .toBeVisible({ timeout: 20_000 });
});
