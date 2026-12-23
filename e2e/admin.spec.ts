import { expect, test } from '@playwright/test';

test.describe('Admin page (unauthenticated)', () => {
  test('redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Admin API (unauthenticated)', () => {
  test('GET /api/admin/metrics returns 401', async ({ request }) => {
    const res = await request.get('/api/admin/metrics');
    expect(res.status()).toBe(401);
  });
});

test.describe('Admin landmark structure (KAN-32)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin-landmark-test');
  });

  test('page has exactly one main landmark (no nested main inside AppShell)', async ({ page }) => {
    await expect(page.getByRole('main')).toHaveCount(1);
  });
});

test.describe('AdminDashboard behaviour (KAN-41)', () => {
  const METRICS_URL = '**/api/admin/metrics?*';

  test.beforeEach(async ({ page }) => {
    await page.goto('/admin-dashboard-test');
  });

  test('shows summary cards, per-feature rows and a totals row', async ({ page }) => {
    await expect(page.getByText('Total cost').locator('..')).toContainText('$0.2000');
    await expect(page.getByText('Cost / user / day').locator('..')).toContainText('$0.0500');
    await expect(page.getByText('Total calls').locator('..')).toContainText('15');
    const table = page.getByRole('table', { name: 'AI call metrics' });
    await expect(table.getByRole('row', { name: /onboarding/ })).toContainText('$0.1234');
    await expect(table.getByRole('row', { name: /wingman/ })).toContainText('$0.0766');
    const total = table.getByRole('row', { name: /^Total/ });
    await expect(total).toContainText('15');
    await expect(total).toContainText('1,400');
  });

  test('Apply sends the selected range and renders the response', async ({ page }) => {
    let url = '';
    await page.route(METRICS_URL, async (route) => {
      url = route.request().url();
      await route.fulfill({
        json: {
          metrics: [],
          total_cost_usd: 0,
          cost_per_user_day: 0,
          from: '2026-12-10T00:00:00.000Z',
          to: '2026-12-12T00:00:00.000Z',
        },
      });
    });
    await page.getByLabel('From', { exact: true }).fill('2026-12-10');
    await page.getByLabel('To', { exact: true }).fill('2026-12-12');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByText('No AI calls in this period.')).toBeVisible();
    expect(url).toContain('from=2026-12-10');
    expect(url).toContain('to=2026-12-12');
  });

  test('keeps the chosen dates in the inputs after a successful Apply', async ({ page }) => {
    await page.route(METRICS_URL, (route) =>
      route.fulfill({
        json: {
          metrics: [],
          total_cost_usd: 0,
          cost_per_user_day: 0,
          from: '2026-12-10T00:00:00.000Z',
          to: '2026-12-12T00:00:00.000Z',
        },
      }),
    );
    await page.getByLabel('From', { exact: true }).fill('2026-12-10');
    await page.getByLabel('To', { exact: true }).fill('2026-12-12');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByText('No AI calls in this period.')).toBeVisible();
    await expect(page.getByLabel('From', { exact: true })).toHaveValue('2026-12-10');
    await expect(page.getByLabel('To', { exact: true })).toHaveValue('2026-12-12');
  });

  test('keeps the chosen dates in the inputs after a failed Apply', async ({ page }) => {
    await page.route(METRICS_URL, (route) =>
      route.fulfill({ status: 500, json: { error: { message: 'Boom' } } }),
    );
    await page.getByLabel('From', { exact: true }).fill('2026-12-03');
    await page.getByLabel('To', { exact: true }).fill('2026-12-05');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('main').getByRole('alert')).toHaveText('Boom');
    await expect(page.getByLabel('From', { exact: true })).toHaveValue('2026-12-03');
    await expect(page.getByLabel('To', { exact: true })).toHaveValue('2026-12-05');
  });

  test('shows the server error message in an alert', async ({ page }) => {
    await page.route(METRICS_URL, (route) =>
      route.fulfill({ status: 500, json: { error: { code: 'internal', message: 'Boom' } } }),
    );
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('main').getByRole('alert')).toHaveText('Boom');
    await expect(page.getByRole('table', { name: 'AI call metrics' })).toBeVisible();
  });

  test('hides the previous error while a new request is loading', async ({ page }) => {
    let calls = 0;
    await page.route(METRICS_URL, async (route) => {
      calls += 1;
      if (calls === 1) {
        await route.fulfill({ status: 500, json: { error: { message: 'Boom' } } });
        return;
      }
      await new Promise((r) => setTimeout(r, 600));
      await route.fulfill({ status: 500, json: { error: { message: 'Second' } } });
    });
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('main').getByRole('alert')).toHaveText('Boom');

    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('button', { name: 'Loading…' })).toBeDisabled();
    await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
    await expect(page.getByRole('main').getByRole('alert')).toHaveText('Second');
  });

  test('disables the form and hides results while loading', async ({ page }) => {
    await page.route(METRICS_URL, async (route) => {
      await new Promise((r) => setTimeout(r, 600));
      await route.fulfill({ status: 500, json: { error: { message: 'late' } } });
    });
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('button', { name: 'Loading…' })).toBeDisabled();
    await expect(page.getByRole('table', { name: 'AI call metrics' })).toHaveCount(0);
    await expect(page.getByRole('main').getByRole('alert')).toHaveText('late');
  });
});

test.describe('Admin number formatting (KAN-54)', () => {
  // A browser locale that groups thousands differently from the server (ru uses a non-breaking space).
  test.use({ locale: 'ru-RU' });

  test('numbers use a fixed locale, so hydration does not mismatch', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/admin-dashboard-test');
    await expect(page.getByRole('table', { name: 'AI call metrics' })).toBeVisible();
    // Total row: 1,000 + 400 calls.
    await expect(page.getByRole('cell', { name: '1,400', exact: true })).toBeVisible();

    expect(errors.filter((e) => /hydrat/i.test(e))).toEqual([]);
  });
});
