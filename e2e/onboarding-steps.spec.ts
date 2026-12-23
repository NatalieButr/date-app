import { expect, test } from '@playwright/test';

test.describe('Onboarding steps: selection state (KAN-56)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onboarding-steps-test');
  });

  test('gender pills expose which one is selected', async ({ page }) => {
    const female = page.getByRole('button', { name: 'Female', exact: true });
    const male = page.getByRole('button', { name: 'Male', exact: true });

    await expect(female).toHaveAttribute('aria-pressed', 'false');
    await female.click();
    await expect(female).toHaveAttribute('aria-pressed', 'true');
    await expect(male).toHaveAttribute('aria-pressed', 'false');

    await male.click();
    await expect(male).toHaveAttribute('aria-pressed', 'true');
    await expect(female).toHaveAttribute('aria-pressed', 'false');
  });

  test('"Show me" pills toggle independently', async ({ page }) => {
    const men = page.getByRole('button', { name: 'Men', exact: true });
    const women = page.getByRole('button', { name: 'Women', exact: true });

    await men.click();
    await women.click();
    await expect(men).toHaveAttribute('aria-pressed', 'true');
    await expect(women).toHaveAttribute('aria-pressed', 'true');

    await men.click();
    await expect(men).toHaveAttribute('aria-pressed', 'false');
    await expect(women).toHaveAttribute('aria-pressed', 'true');
  });

  test('choosing a bio option marks it and fills the editor', async ({ page }) => {
    const warm = page.getByRole('button', { name: /^warm/i });
    const playful = page.getByRole('button', { name: /^playful/i });

    await expect(warm).toHaveAttribute('aria-pressed', 'false');
    await warm.click();
    await expect(warm).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('Edit your bio')).toHaveValue(
      'Coffee, long walks and good conversation.',
    );

    await playful.click();
    await expect(playful).toHaveAttribute('aria-pressed', 'true');
    await expect(warm).toHaveAttribute('aria-pressed', 'false');
  });
});
