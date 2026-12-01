import { z } from 'zod';

export const ProfileSuggestionFieldSchema = z.enum(['bio', 'interests', 'seeking', 'red_flags']);
export type ProfileSuggestionField = z.infer<typeof ProfileSuggestionFieldSchema>;

export const ProfileSuggestionItemSchema = z.object({
  field: ProfileSuggestionFieldSchema,
  current: z.string(),
  suggested: z.string(),
  reason: z.string().max(200),
});
export type ProfileSuggestionItem = z.infer<typeof ProfileSuggestionItemSchema>;

export const ProfileSuggestionSchema = z.object({
  suggestions: z.array(ProfileSuggestionItemSchema).min(1).max(5),
});
export type ProfileSuggestion = z.infer<typeof ProfileSuggestionSchema>;

// SSE event shapes (mirrors WingmanEvent)
export const ProfileCoachStepEventSchema = z.object({
  type: z.literal('step'),
  subagent: z.string(),
  label: z.string(),
});

export const ProfileCoachFinalEventSchema = z.object({
  type: z.literal('final'),
  suggestions: z.array(ProfileSuggestionItemSchema),
});

export const ProfileCoachErrorEventSchema = z.object({
  type: z.literal('error'),
  message: z.string(),
});

export const ProfileCoachEventSchema = z.discriminatedUnion('type', [
  ProfileCoachStepEventSchema,
  ProfileCoachFinalEventSchema,
  ProfileCoachErrorEventSchema,
]);
export type ProfileCoachEvent = z.infer<typeof ProfileCoachEventSchema>;

// Server Action input
export const ApplyCoachSuggestionSchema = z.object({
  field: ProfileSuggestionFieldSchema,
  value: z.union([z.string(), z.array(z.string())]),
});
export type ApplyCoachSuggestionInput = z.infer<typeof ApplyCoachSuggestionSchema>;
