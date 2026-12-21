import { expect, test } from '@playwright/test';

test.describe('NavBar in AppShell without a session (KAN-45)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin-landmark-test');
  });

  test('renders the primary links and a sign-out button', async ({ page }) => {
    const nav = page.getByRole('banner').getByRole('navigation');
    await expect(nav.getByRole('link', { name: 'Spark' })).toHaveAttribute('href', '/feed');
    await expect(nav.getByRole('link', { name: 'Feed' })).toHaveAttribute('href', '/feed');
    await expect(nav.getByRole('link', { name: /^Matches/ })).toHaveAttribute('href', '/matches');
    await expect(nav.getByRole('link', { name: 'Wingman' })).toHaveAttribute('href', '/wingman');
    await expect(nav.getByRole('button', { name: 'Sign out' })).toBeVisible();
  });

  // Real pages always have a viewer (they call requireViewer); this covers the no-viewer branch.
  test('avatar falls back to "?" when there is no viewer', async ({ page }) => {
    await expect(page.getByRole('banner').getByText('?', { exact: true })).toBeVisible();
  });
});

test.describe('NavBar viewer avatar (KAN-45)', () => {
  test('shows a placeholder first, then the viewer initials, never "?"', async ({ page }) => {
    // 'commit' returns before the streamed Suspense content arrives, so the fallback is observable
    await page.goto('/app-shell-test', { waitUntil: 'commit' });
    const banner = page.getByRole('banner');
    await expect(banner.getByRole('status', { name: 'Loading account' })).toBeVisible();
    await expect(banner.getByText('AL', { exact: true })).toBeVisible();
    await expect(banner.getByRole('status', { name: 'Loading account' })).toHaveCount(0);
    await expect(banner.getByText('?', { exact: true })).toHaveCount(0);
    await expect(banner.getByRole('button', { name: 'Sign out' })).toBeVisible();
  });
});
