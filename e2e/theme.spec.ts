import { expect, test } from '@playwright/test';

test.describe('Violet mystic theme (KAN-53)', () => {
  test('the app renders in the dark violet theme', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('html')).toHaveClass(/dark/);

    const { scheme, rgb } = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      // The browser may serialize the --background token as oklch(), lab() or rgb():
      // paint it on a canvas to read plain RGB whatever the format.
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx) throw new Error('no 2d canvas context');
      ctx.fillStyle = root.getPropertyValue('--background').trim();
      ctx.fillRect(0, 0, 1, 1);
      return { scheme: root.colorScheme, rgb: Array.from(ctx.getImageData(0, 0, 1, 1).data) };
    });
    expect(scheme).toBe('dark');

    // Night violet: dark, with blue above green and red above green (a purple cast).
    const [r = 255, g = 255, b = 0] = rgb;
    expect(Math.max(r, g, b)).toBeLessThan(80);
    expect(b).toBeGreaterThan(g);
    expect(r).toBeGreaterThan(g);
  });
});
