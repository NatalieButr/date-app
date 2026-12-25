import { test, expect, type Page } from '@playwright/test';

test.describe('Onboarding (unauthenticated)', () => {
  test('redirects to /login when not authenticated', async ({ page }) => {
    await page.goto('/onboarding');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Login page', () => {
  test('shows the login form', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('Progress bar ARIA (KAN-35)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onboarding-progress-test');
  });

  test('progress bar has role=progressbar and accessible label', async ({ page }) => {
    const bar = page.getByRole('progressbar', { name: 'Onboarding progress' }).first();
    await expect(bar).toBeVisible();
    await expect(bar).toHaveAttribute('aria-valuemin', '1');
    await expect(bar).toHaveAttribute('aria-valuemax', '3');
  });

  test('progress bar at display step 1 has aria-valuenow=1', async ({ page }) => {
    const section = page.getByRole('region', { name: 'Progress at display step 1' });
    await expect(section.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  });

  test('progress bar at display step 2 has aria-valuenow=2', async ({ page }) => {
    const section = page.getByRole('region', { name: 'Progress at display step 2' });
    await expect(section.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
  });

  test('progress bar at display step 3 has aria-valuenow=3', async ({ page }) => {
    const section = page.getByRole('region', { name: 'Progress at display step 3' });
    await expect(section.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
  });

  test('analyzing shares display step 2 and says so', async ({ page }) => {
    const section = page.getByRole('region', { name: 'Progress while analyzing' });
    await expect(section.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
    await expect(section.getByText('Step 2 of 3 — Analyzing…')).toBeVisible();
  });

  test('each step shows its label', async ({ page }) => {
    const labels: [string, string][] = [
      ['Progress at display step 1', 'Step 1 of 3 — Basic info'],
      ['Progress at display step 2', 'Step 2 of 3 — Chat'],
      ['Progress at display step 3', 'Step 3 of 3 — Your bio'],
    ];
    for (const [region, text] of labels) {
      await expect(page.getByRole('region', { name: region }).getByText(text)).toBeVisible();
    }
  });
});

test.describe('Textarea labels (KAN-34)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/textarea-labels-test');
  });

  test('OnboardingChat textarea has accessible label "Your message"', async ({ page }) => {
    await expect(page.getByRole('textbox', { name: 'Your message' })).toBeVisible();
  });

  test('SendMessageForm textarea has accessible label "Message"', async ({ page }) => {
    await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toBeVisible();
  });

  test('BioPicker textarea is associated with its visible label via htmlFor/id', async ({
    page,
  }) => {
    await expect(page.getByRole('textbox', { name: 'Edit your bio' })).toBeVisible();
  });
});

test.describe('OnboardingChat sending (KAN-57)', () => {
  const CHAT_URL = '**/api/onboarding/chat';
  const delta = (text: string) =>
    `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text } })}\n\n`;

  // /chat-log-test also renders ChatWindow, which has its own "Send" button: scope to this chat.
  const sendButton = (page: Page) =>
    page
      .getByRole('textbox', { name: 'Your message' })
      .locator('..')
      .getByRole('button', { name: 'Send', exact: true });

  test.beforeEach(async ({ page }) => {
    await page.goto('/chat-log-test');
  });

  test('posts the message, clears the textarea and finishes streaming', async ({ page }) => {
    let posted: { messages?: { role: string; content: string }[] } | null = null;
    await page.route(CHAT_URL, async (route) => {
      posted = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: delta('Nice') + delta(' one'),
      });
    });

    const box = page.getByRole('textbox', { name: 'Your message' });
    await box.fill('I love hiking');
    await sendButton(page).click();

    await expect(box).toHaveValue('');
    await expect.poll(() => posted?.messages).toEqual([{ role: 'user', content: 'I love hiking' }]);
    // Streaming is over: the button is back to "Send" and no error is shown.
    await expect(sendButton(page)).toBeVisible();
    await expect(page.getByText('Something went wrong. Please try again.')).toHaveCount(0);
  });

  test('shows an error and re-enables sending when the request fails', async ({ page }) => {
    await page.route(CHAT_URL, (route) => route.fulfill({ status: 500, body: 'boom' }));

    const box = page.getByRole('textbox', { name: 'Your message' });
    await box.fill('Hello');
    await sendButton(page).click();

    await expect(page.getByText('Something went wrong. Please try again.')).toBeVisible();
    await expect(box).toBeEnabled();
  });
});
