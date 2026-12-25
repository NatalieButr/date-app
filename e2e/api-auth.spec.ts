import { test, expect } from '@playwright/test';

const MATCH_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

// Every route below starts with requireViewer(), so a request without a session cookie
// must be refused with 401 before any body parsing, rate limiting, database or model call.
// The POST cases send no body on purpose: they must be refused before it is parsed.
// (The other protected routes are covered next to their feature: admin, wingman,
// profile-coach, chat coach/icebreakers. /api/auth/demo is the sign-in endpoint itself.)
const PROTECTED: { method: 'GET' | 'POST'; path: string }[] = [
  { method: 'GET', path: '/api/feed' },
  { method: 'POST', path: '/api/swipe' },
  { method: 'POST', path: '/api/onboarding/chat' },
  { method: 'POST', path: '/api/onboarding/extract' },
  { method: 'POST', path: '/api/onboarding/bio' },
  { method: 'GET', path: `/api/chat/${MATCH_ID}/messages` },
  { method: 'POST', path: `/api/chat/${MATCH_ID}/messages` },
];

test.describe('API auth (unauthenticated)', () => {
  for (const { method, path } of PROTECTED) {
    test(`${method} ${path} returns 401`, async ({ request }) => {
      const res = await request.fetch(path, { method });
      expect(res.status()).toBe(401);
      const body: unknown = await res.json();
      expect(body).toMatchObject({ error: { code: expect.any(String) } });
    });
  }
});
