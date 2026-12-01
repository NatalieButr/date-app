import { test, expect } from '@playwright/test';

test.describe('Profile Coach button (unauthenticated)', () => {
  test('redirects to login when accessing /feed unauthenticated', async ({ page }) => {
    await page.goto('/feed');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Profile coach API (unauthenticated)', () => {
  test('POST /api/profile-coach returns 401 for unauthenticated requests', async ({ request }) => {
    const res = await request.post('/api/profile-coach');
    expect(res.status()).toBe(401);
  });
});
