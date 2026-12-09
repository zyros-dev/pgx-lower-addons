import { expect, test } from '@playwright/test';

test('home links into the query page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Compile the query instead of interpreting it.');
  await page.getByRole('link', { name: 'Run a query' }).click();
  await expect(page).toHaveURL(/\/query$/);
  await expect(page.getByRole('link', { name: 'Query' })).toHaveAttribute('aria-current', 'page');
});

test('query flow shows both timings, results, plan, IR and profile', async ({ page }) => {
  await page.goto('/query');
  await page.getByRole('button', { name: 'Q1', exact: true }).click();
  await expect(page.getByLabel('SQL query')).toHaveValue(/select l_returnflag/);
  await page.getByRole('button', { name: 'Run on both engines' }).click();

  const race = page.getByLabel('Timing comparison');
  await expect(race).toContainText('38.4');
  await expect(race).toContainText('212');
  await expect(race).toContainText('5.5x');
  await expect(page.getByText('identical on both engines')).toBeVisible();
  await expect(page.getByRole('cell', { name: '1478493' })).toBeVisible();

  await expect(page.getByText('Execution Time: 211.9 ms')).toBeVisible();
  await page.getByRole('tab', { name: 'Compiler IR' }).click();
  await page.getByRole('button', { name: /DB\+DSA\+Util/ }).click();
  await expect(page.getByText('module { db.compare }')).toBeVisible();
  await page.getByRole('tab', { name: 'Where the time goes' }).click();
  await expect(page.getByText('pgx-lower, 38.4 ms total')).toBeVisible();
  await expect(page.getByText('llvm compile 17.7 ms')).toBeVisible();
});

test('the profile tab is absent when the backend sends no profile', async ({ page }) => {
  await page.goto('/query');
  await page.getByLabel('SQL query').fill('select 1 -- noprofile');
  await page.getByRole('button', { name: 'Run on both engines' }).click();
  await expect(page.getByRole('tab', { name: 'Compiler IR' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Where the time goes' })).toHaveCount(0);
});
