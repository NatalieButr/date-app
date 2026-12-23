import { describe, expect, it, vi } from 'vitest';

// AdminPage pulls in server-only data helpers; the test only needs the exported metadata.
vi.mock('@/entities/ai-call/server', () => ({ getAdminMetrics: vi.fn() }));
vi.mock('@/entities/viewer/server', () => ({ isAdmin: vi.fn(), requireViewer: vi.fn() }));

import { adminMetadata } from '../ui/AdminPage';

describe('adminMetadata', () => {
  it('keeps /admin out of search results', () => {
    expect(adminMetadata.robots).toEqual({ index: false, follow: false });
  });
});
