import { type NextRequest } from 'next/server';

import { profileCoachPOST } from '@/features/profile-coach/server';

export const runtime = 'nodejs';

export function POST(req: NextRequest) {
  return profileCoachPOST(req);
}
