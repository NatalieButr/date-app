import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const MIGRATIONS_DIR = join(process.cwd(), 'supabase', 'migrations');

const sql = readdirSync(MIGRATIONS_DIR)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => readFileSync(join(MIGRATIONS_DIR, f), 'utf8'))
  .join('\n');

/** Names of functions declared `security definer` in any migration. */
function securityDefinerFunctions(source: string): string[] {
  const names = new Set<string>();
  // One chunk per CREATE statement, so `security definer` is matched to its own function.
  for (const chunk of source.split(/^create\s+/im)) {
    const m = /^(?:or\s+replace\s+)?function\s+(\w+)\s*\(/i.exec(chunk);
    if (m?.[1] && /security\s+definer/i.test(chunk)) names.add(m[1]);
  }
  return [...names];
}

function revokedFrom(source: string, fn: string, role: string): boolean {
  return new RegExp(
    `revoke\\s+execute\\s+on\\s+function\\s+${fn}\\s*\\([^)]*\\)\\s+from\\s+[^;]*\\b${role}\\b`,
    'i',
  ).test(source);
}

function grantedTo(source: string, fn: string, role: string): boolean {
  return new RegExp(
    `grant\\s+execute\\s+on\\s+function\\s+${fn}\\s*\\([^)]*\\)\\s+to\\s+[^;]*\\b${role}\\b`,
    'i',
  ).test(source);
}

describe('SECURITY DEFINER RPC grants (KAN-67)', () => {
  const fns = securityDefinerFunctions(sql);

  it('finds the known RPCs in the migrations', () => {
    expect(fns).toEqual(
      expect.arrayContaining([
        'record_swipe',
        'match_candidates',
        'insert_warning_and_count',
        'search_profiles_by_embedding',
      ]),
    );
  });

  it.each(fns)('%s: EXECUTE is revoked from public and anon', (fn) => {
    expect(revokedFrom(sql, fn, 'public')).toBe(true);
    expect(revokedFrom(sql, fn, 'anon')).toBe(true);
  });

  it.each(['insert_warning_and_count', 'search_profiles_by_embedding'])(
    '%s: server-only, also revoked from authenticated',
    (fn) => {
      expect(revokedFrom(sql, fn, 'authenticated')).toBe(true);
    },
  );

  it.each(fns)('%s: still granted to service_role (admin client)', (fn) => {
    expect(grantedTo(sql, fn, 'service_role')).toBe(true);
  });

  it.each(['record_swipe', 'match_candidates'])(
    '%s: still granted to authenticated (called as the signed-in user)',
    (fn) => {
      expect(grantedTo(sql, fn, 'authenticated')).toBe(true);
    },
  );
});
