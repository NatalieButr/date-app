import { beforeEach, describe, expect, it, vi } from 'vitest';

const { notFound, isAdmin, requireViewer } = vi.hoisted(() => ({
  // Next's notFound() throws; mimic that so code after it never runs.
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
  isAdmin: vi.fn(),
  requireViewer: vi.fn(),
}));

vi.mock('next/navigation', () => ({ notFound }));
vi.mock('@/entities/ai-call/server', () => ({ getAdminMetrics: vi.fn() }));
vi.mock('@/entities/viewer/server', () => ({ isAdmin, requireViewer }));
vi.mock('@/widgets/app-shell', () => ({ AppShell: () => null }));
vi.mock('@/widgets/admin-dashboard', () => ({
  AdminDashboard: () => null,
  AdminDashboardSkeleton: () => null,
}));

import { AdminPage } from '../ui/AdminPage';

describe('AdminPage access check', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireViewer.mockResolvedValue({ email: 'user@example.com' });
  });

  it('calls notFound() before returning any markup for a non-admin', async () => {
    isAdmin.mockReturnValue(false);

    await expect(AdminPage()).rejects.toThrow('NEXT_NOT_FOUND');
    expect(notFound).toHaveBeenCalledOnce();
    expect(isAdmin).toHaveBeenCalledWith('user@example.com');
  });

  it('returns the page for an admin', async () => {
    isAdmin.mockReturnValue(true);

    const page = await AdminPage();
    expect(page).toBeTruthy();
    expect(notFound).not.toHaveBeenCalled();
  });
});
