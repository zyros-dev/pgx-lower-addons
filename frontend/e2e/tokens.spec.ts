import { expect, test } from '@playwright/test';

const style = (page: import('@playwright/test').Page, selector: string, prop: string) =>
  page.locator(selector).first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

for (const path of ['/', '/query']) {
  test(`${path} uses the learn variant accent and mono font`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-variant', 'learn');
    expect(await style(page, '.px-btn', 'background-color')).toBe('rgb(29, 91, 184)');
    expect(await style(page, '.px-nav .wm small', 'font-family')).toContain('JetBrainsMono NF');
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return ['JetBrainsMono NF', 'Inter Variable'].map((f) => document.fonts.check(`500 16px "${f}"`));
    });
    expect(loaded).toEqual([true, true]);
  });
}
