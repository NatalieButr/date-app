import { profileCoachPOST } from '@/features/profile-coach/server';

export const runtime = 'nodejs';

export function POST() {
  return profileCoachPOST();
}
