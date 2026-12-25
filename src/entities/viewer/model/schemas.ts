import { z } from 'zod';

import { ProfileRowSchema } from '@/shared/api/supabase/profileRow';

export { ProfileRowSchema, type ProfileRow } from '@/shared/api/supabase/profileRow';

export const ViewerSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  profile: ProfileRowSchema,
});

export type Viewer = z.infer<typeof ViewerSchema>;
