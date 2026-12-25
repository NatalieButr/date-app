import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Minimal valid server env; USE_TEST_ROUTES is set per test.
const REQUIRED = {
  ANTHROPIC_API_KEY: 'test',
  CLAUDE_MODEL_SMART: 'smart',
  CLAUDE_MODEL_FAST: 'fast',
  VOYAGE_API_KEY: 'test',
  VOYAGE_MODEL: 'voyage',
  SUPABASE_SECRET_KEY: 'test',
  SITE_URL: 'http://localhost:3000',
};

async function useTestRoutes(value: string | undefined): Promise<boolean> {
  vi.resetModules(); // serverEnv() caches the parsed env at module level
  for (const [k, v] of Object.entries(REQUIRED)) vi.stubEnv(k, v);
  if (value === undefined) vi.stubEnv('USE_TEST_ROUTES', undefined);
  else vi.stubEnv('USE_TEST_ROUTES', value);
  const { serverEnv } = await import('../env.server');
  return serverEnv().USE_TEST_ROUTES;
}

describe('serverEnv().USE_TEST_ROUTES (KAN-69)', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is enabled only by the exact value '1'", async () => {
    expect(await useTestRoutes('1')).toBe(true);
  });

  it.each(['0', 'false', 'true', 'yes', ' 1', ''])('is disabled for %j', async (value) => {
    expect(await useTestRoutes(value)).toBe(false);
  });

  it('is disabled when the variable is not set', async () => {
    expect(await useTestRoutes(undefined)).toBe(false);
  });
});
