import type { Viewer } from '@/entities/viewer';
import { AppShell } from '@/widgets/app-shell';

const VIEWER: Viewer = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'alice@example.com',
  profile: {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Alice',
    age: 28,
    gender: 'Female',
    looking_for: ['Men'],
    city: 'Warsaw',
    bio: null,
    interests: [],
    values: [],
    seeking: null,
    red_flags: [],
    avatar_url: null,
    onboarded_at: '2026-12-01T00:00:00.000Z',
    is_seed: false,
    created_at: '2026-12-01T00:00:00.000Z',
  },
};

/** Test-only page: AppShell with a fixed viewer delivered after a short delay (KAN-45). */
export function AppShellTestPage() {
  const viewer = new Promise<Viewer>((resolve) => setTimeout(() => resolve(VIEWER), 1500));
  return (
    <AppShell viewer={viewer}>
      <h1 className="text-2xl font-bold">App shell (test)</h1>
    </AppShell>
  );
}
