import { expect, test } from '@playwright/test';

const TAG = 'script[src="https://analytics.zyros.dev/script.js"]';

for (const path of ['/', '/query']) {
  test(`${path} carries the Umami tag exactly once`, async ({ page }) => {
    await page.route('https://analytics.zyros.dev/**', (route) => route.abort());
    await page.goto(path);
    const tag = page.locator(TAG);
    await expect(tag).toHaveCount(1);
    await expect(tag).toHaveAttribute('data-website-id', '5c0a6c3e-2b0f-4f6e-9a54-6d1f0b7a1002');
    expect(await tag.evaluate((el) => (el as HTMLScriptElement).defer)).toBe(true);
  });
}
