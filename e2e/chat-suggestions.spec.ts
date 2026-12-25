import { expect, test } from '@playwright/test';

const ICEBREAKERS_URL = '**/api/chat/*/icebreakers';
const COACH_URL = '**/api/chat/*/coach';
const SEND_URL = '**/api/chat/*/messages';

const delta = (text: string) =>
  `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text } })}\n\n`;

function sse(...events: string[]) {
  return { status: 200, headers: { 'Content-Type': 'text/event-stream' }, body: events.join('') };
}

test.describe('Icebreakers and coach streaming (KAN-59)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/chat-log-test');
  });

  test('icebreakers: shows the suggestions, even when a line is split across events', async ({
    page,
  }) => {
    await page.route(ICEBREAKERS_URL, (route) =>
      route.fulfill(
        sse(
          delta('1. Tell me about your '),
          delta('weekend\n2. Best trip you took?\n'),
          delta('3. Coffee or tea?'),
          'data: [DONE]\n\n',
        ),
      ),
    );

    await page.getByRole('button', { name: /Get icebreakers/ }).click();
    await expect(page.getByRole('button', { name: 'Tell me about your weekend' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Best trip you took?' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Coffee or tea?' })).toBeVisible();
  });

  test('icebreakers: shows an error with Retry when the request fails', async ({ page }) => {
    await page.route(ICEBREAKERS_URL, (route) => route.fulfill({ status: 500, json: {} }));

    await page.getByRole('button', { name: /Get icebreakers/ }).click();
    await expect(page.getByText('Could not load icebreakers.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('coach: shows the suggestion streamed in pieces', async ({ page }) => {
    await page.route(SEND_URL, (route) =>
      route.fulfill({
        status: 201,
        json: {
          message: {
            id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            match_id: '00000000-0000-0000-0000-000000000000',
            sender_id: '11111111-1111-4111-8111-111111111111',
            body: 'Hi there',
            moderation: 'ok',
            mod_reason: null,
            created_at: new Date().toISOString(),
          },
        },
      }),
    );
    await page.route(COACH_URL, (route) =>
      route.fulfill(sse(delta('Ask about '), delta('her trip.'), 'data: [DONE]\n\n')),
    );

    const input = page.getByRole('textbox', { name: 'Message', exact: true });
    await input.fill('Hi there');
    await input.press('Enter');

    await page.getByRole('button', { name: /Ask coach/ }).click();
    await expect(page.getByText('Coach suggests:')).toBeVisible();
    await expect(page.getByText('Ask about her trip.')).toBeVisible();
  });
});
