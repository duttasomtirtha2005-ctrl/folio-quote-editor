import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
const browserErrors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Line items', exact: true })).toBeVisible();
});
test.afterEach(async ({ page }) => {
  expect(browserErrors.get(page)).toEqual([]);
});

test('edits, validates, adds, removes, reviews and exports', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await expect(page.getByTestId('total')).toHaveText('₹60,750.00');
  await page.getByLabel('Quantity for item 1', { exact: true }).fill('2');
  await expect(page.getByTestId('subtotal')).toHaveText('₹74,500.00');
  await page.getByLabel('Unit price for item 1', { exact: true }).fill('');
  await expect(page.getByRole('button', { name: 'Review quote' })).toBeDisabled();
  await expect(page.getByText('Required', { exact: true })).toBeVisible();
  await page.getByLabel('Unit price for item 1', { exact: true }).fill('-5');
  await expect(page.getByText('Use a number with up to 2 decimals')).toBeVisible();
  await page.getByLabel('Unit price for item 1', { exact: true }).fill('12000');
  await page.getByRole('button', { name: 'Add line item' }).click();
  await page.getByLabel('Item 5 name', { exact: true }).fill('Extra support');
  await page.getByLabel('Unit price for item 5', { exact: true }).fill('50');
  await expect(page.getByTestId('subtotal')).toHaveText('₹74,550.00');
  await page.getByRole('button', { name: 'Remove item 5: Extra support' }).click();
  await expect(page.getByTestId('subtotal')).toHaveText('₹74,500.00');
  await page.getByLabel('Discount percentage').fill('101');
  await expect(page.getByRole('button', { name: 'Review quote' })).toBeDisabled();
  await page.getByLabel('Discount percentage').fill('10');
  await page.getByLabel('Notes & payment terms').fill('Updated terms');
  await page.getByRole('button', { name: 'Review quote' }).click();
  await expect(page.getByRole('dialog')).toContainText('Updated terms');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export quote', exact: true }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('QT-2026-042.json');
  const exported = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(exported.notes).toBe('Updated terms');
  expect(exported.currency).toBe('INR');
  expect(exported.totalsInMinorUnits.total).toBe(7241400);
  expect(errors).toEqual([]);
});
test('removing every item, keyboard focus and independent datasets', async ({ page }) => {
  for (let index = 0; index < 4; index++)
    await page.getByRole('button', { name: /^Remove item 1:/ }).click();
  await expect(
    page.getByRole('heading', { name: 'A fresh start for your next quote' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add line item' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Item 1 name', { exact: true })).toBeFocused();
  await page.getByLabel('Item 1 name', { exact: true }).fill('Consulting');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Item 1 description', { exact: true })).toBeFocused();
  await page.getByLabel('Sample quote').selectOption('1');
  await expect(page.getByTestId('total')).toHaveText('₹26,775.00');
  await page.getByLabel('Sample quote').selectOption('0');
  await expect(page.getByLabel('Item 1 name', { exact: true })).toHaveValue('Consulting');
});
test('responsive layouts at intermediate and narrow sizes', async ({ page }) => {
  for (const width of [320, 600, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await expect(page.getByRole('button', { name: 'Review quote' })).toBeVisible();
  }
});
test('second dataset, state demos, retry and reset', async ({ page }) => {
  await page.getByLabel('Sample quote').selectOption('1');
  await expect(page.getByTestId('total')).toHaveText('₹26,775.00');
  await page.getByLabel('Demo state').selectOption('loading');
  await expect(page.getByRole('heading', { name: 'Getting your quote ready' })).toBeVisible();
  await page.getByLabel('Demo state').selectOption('error');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('total')).toHaveText('₹26,775.00');
  await page.getByLabel('Demo state').selectOption('empty');
  await expect(
    page.getByRole('heading', { name: 'A fresh start for your next quote' }),
  ).toBeVisible();
  await expect(page.getByTestId('total')).toHaveText('₹0.00');
  await page.getByRole('button', { name: 'Add line item' }).click();
  await page.getByLabel('Item 1 name', { exact: true }).fill('New service');
  await page.getByRole('button', { name: 'Reset quote', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset quote', exact: true }).click();
  await expect(page.getByTestId('total')).toHaveText('₹26,775.00');
});
test('no horizontal overflow, accessible forms and dialogs', async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Review quote' }).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('help, cancel reset and invalid/empty accessibility', async ({ page }) => {
  const help = page.getByRole('button', { name: 'Help and keyboard tips' });
  await help.click();
  await expect(page.getByRole('dialog')).toContainText('A little help');
  await page.getByRole('button', { name: 'Close help' }).click();
  await expect(help).toBeFocused();
  await page.getByLabel('Item 1 name', { exact: true }).fill('Changed name');
  await page.getByRole('button', { name: 'Reset quote', exact: true }).click();
  await page.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.getByLabel('Item 1 name', { exact: true })).toHaveValue('Changed name');
  await page.getByLabel('Quantity for item 1', { exact: true }).fill('');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByLabel('Demo state').selectOption('empty');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByLabel('Demo state').selectOption('error');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
