import { expect, test, type Page } from '@playwright/test';

const SEND_URL = '**/api/chat/*/messages';
const VIEWER_ID = '11111111-1111-4111-8111-111111111111';
const BODY = 'Hello from the test';

function sentMessage(body: string) {
  return {
    message: {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      match_id: '00000000-0000-0000-0000-000000000000',
      sender_id: VIEWER_ID,
      body,
      moderation: 'ok',
      mod_reason: null,
      created_at: new Date().toISOString(),
    },
  };
}

async function send(page: Page, text: string) {
  const input = page.getByRole('textbox', { name: 'Message', exact: true });
  await input.fill(text);
  await input.press('Enter');
}

test.describe('Sending a message (KAN-48)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/chat-log-test');
  });

  test('shows the message immediately while the request is still pending', async ({ page }) => {
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    await page.route(SEND_URL, async (route) => {
      await gate;
      await route.fulfill({ status: 201, json: sentMessage(BODY) });
    });

    await send(page, BODY);
    const log = page.getByRole('log', { name: 'Conversation' }).first();
    await expect(log.getByText(BODY)).toHaveCount(1);
    await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue('');

    release();
    await expect(log.getByText(BODY)).toHaveCount(1);
    await expect(log.getByText('No messages yet. Say hello!')).toHaveCount(0);
  });

  test('sends the trimmed body to the match endpoint', async ({ page }) => {
    let posted: unknown;
    await page.route(SEND_URL, async (route) => {
      posted = route.request().postDataJSON();
      await route.fulfill({ status: 201, json: sentMessage(BODY) });
    });

    await send(page, `  ${BODY}  `);
    await expect.poll(() => posted).toEqual({ body: BODY });
  });

  test('removes the pending message and restores the text when the server rejects it', async ({
    page,
  }) => {
    await page.route(SEND_URL, (route) =>
      route.fulfill({
        status: 422,
        json: { error: { code: 'blocked', message: 'Message blocked by moderation' } },
      }),
    );

    await send(page, BODY);
    await expect(page.getByText('Message blocked by moderation')).toBeVisible();
    const log = page.getByRole('log', { name: 'Conversation' }).first();
    await expect(log.getByText(BODY)).toHaveCount(0);
    await expect(log.getByText('No messages yet. Say hello!')).toHaveCount(1);
    await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue(BODY);
  });

  test('tells the user when the server accepted the message but returned an unexpected body', async ({
    page,
  }) => {
    await page.route(SEND_URL, (route) => route.fulfill({ status: 201, json: { ok: true } }));

    await send(page, BODY);
    await expect(page.getByText('Message sent, but it may not appear right away.')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue('');
  });

  test('removes the pending message and restores the text on a network error', async ({ page }) => {
    await page.route(SEND_URL, (route) => route.abort());

    await send(page, BODY);
    await expect(page.getByText('Network error. Please try again.')).toBeVisible();
    const log = page.getByRole('log', { name: 'Conversation' }).first();
    await expect(log.getByText(BODY)).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue(BODY);
  });
});
