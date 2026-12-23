import { expect, test, type Page } from '@playwright/test';

const SWIPE_URL = '**/api/swipe';

async function mockSwipe(page: Page, response: { status?: number; json: unknown }) {
  const bodies: unknown[] = [];
  await page.route(SWIPE_URL, async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ status: response.status ?? 200, json: response.json });
  });
  return bodies;
}

test.describe('SwipeDeck behaviour (KAN-43)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/swipe-deck-test');
  });

  test('shows the top profile and the like/dislike buttons', async ({ page }) => {
    await expect(page.getByText('Alice, 28')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Like', exact: true })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Dislike', exact: true })).toBeEnabled();
  });

  test('the top card is stacked above the card behind it (KAN-55)', async ({ page }) => {
    // Highest z-index among a heading's ancestors = the stacking level of the card it belongs to.
    const level = (name: string) =>
      page.getByText(name).evaluate((el) => {
        let max = 0;
        for (let node: Element | null = el; node; node = node.parentElement) {
          const z = Number(getComputedStyle(node).zIndex);
          if (!Number.isNaN(z)) max = Math.max(max, z);
        }
        return max;
      });

    // Without it the back card is painted over the top one and its text ghosts through.
    expect(await level('Alice, 28')).toBeGreaterThan(await level('Bella, 30'));
  });

  test('Like removes the top card and posts targetId + direction', async ({ page }) => {
    const bodies = await mockSwipe(page, { json: { matched: false } });
    await page.getByRole('button', { name: 'Like', exact: true }).click();
    await expect(page.getByText('Alice, 28')).toHaveCount(0);
    await expect(page.getByText('Bella, 30')).toBeVisible();
    expect(bodies).toEqual([
      { targetId: '00000000-0000-4000-8000-000000000001', direction: 'like' },
    ]);
  });

  test('Dislike posts direction "dislike"', async ({ page }) => {
    const bodies = await mockSwipe(page, { json: { matched: false } });
    await page.getByRole('button', { name: 'Dislike', exact: true }).click();
    await expect(page.getByText('Alice, 28')).toHaveCount(0);
    expect(bodies).toEqual([
      { targetId: '00000000-0000-4000-8000-000000000001', direction: 'dislike' },
    ]);
  });

  test('buttons are disabled while the swipe request is in flight', async ({ page }) => {
    await page.route(SWIPE_URL, async (route) => {
      await new Promise((r) => setTimeout(r, 800));
      await route.fulfill({ json: { matched: false } });
    });
    await page.getByRole('button', { name: 'Like', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Like', exact: true })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Dislike', exact: true })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Like', exact: true })).toBeEnabled();
  });

  test('a match opens the dialog with the name; "Keep swiping" closes it', async ({ page }) => {
    await mockSwipe(page, { json: { matched: true, matchId: 'match-1' } });
    await page.getByRole('button', { name: 'Like', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('You and Alice liked each other.');
    await dialog.getByRole('button', { name: 'Keep swiping' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText('Bella, 30')).toBeVisible();
  });

  test('a failed request still removes the card and opens no dialog', async ({ page }) => {
    await mockSwipe(page, { status: 500, json: { error: { message: 'boom' } } });
    await page.getByRole('button', { name: 'Like', exact: true }).click();
    await expect(page.getByText('Alice, 28')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Like', exact: true })).toBeEnabled();
  });

  test('shows the empty state after the last profile', async ({ page }) => {
    await mockSwipe(page, { json: { matched: false } });
    for (let i = 0; i < 3; i++) {
      await page.getByRole('button', { name: 'Like', exact: true }).click();
    }
    await expect(page.getByText("You're all caught up!")).toBeVisible();
    await expect(page.getByRole('button', { name: 'Like', exact: true })).toHaveCount(0);
  });
});
