import 'server-only';

import { structured } from '@/shared/ai';

import {
  ProfileSuggestionSchema,
  type ProfileCoachEvent,
  type ProfileSuggestionItem,
} from '../model/schemas';
import {
  PROMPTS_VERSION,
  supervisorSystemPrompt,
  swipePatternSystemPrompt,
  profileTextSystemPrompt,
} from './prompts';
import type { SwipesSummary } from './tools/getSwipesSummary';
import type { FullProfile } from './tools/getMyProfile';

export interface CoachContext {
  viewerId: string;
  profile: FullProfile;
  swipes: SwipesSummary;
}

export type SendEvent = (event: ProfileCoachEvent) => void;

function formatProfile(profile: FullProfile): string {
  return [
    `<profile>`,
    `  <name>${profile.name ?? ''}</name>`,
    `  <age>${profile.age ?? ''}</age>`,
    `  <bio>${profile.bio ?? ''}</bio>`,
    `  <interests>${JSON.stringify(profile.interests ?? [])}</interests>`,
    `  <seeking>${profile.seeking ?? ''}</seeking>`,
    `  <red_flags>${JSON.stringify(profile.red_flags ?? [])}</red_flags>`,
    `</profile>`,
  ].join('\n');
}

function formatSwipes(swipes: SwipesSummary): string {
  return [
    `<swipe_history>`,
    `  <liked_count>${swipes.likedIds.length}</liked_count>`,
    `  <disliked_count>${swipes.dislikedIds.length}</disliked_count>`,
    `</swipe_history>`,
  ].join('\n');
}

async function runSwipePatternAgent(ctx: CoachContext): Promise<ProfileSuggestionItem[]> {
  const userContent = [formatProfile(ctx.profile), formatSwipes(ctx.swipes)].join('\n\n');

  const result = await structured(
    {
      tier: 'smart',
      feature: 'profile-coach',
      promptVer: PROMPTS_VERSION,
      system: swipePatternSystemPrompt(),
      messages: [{ role: 'user', content: userContent }],
      maxTokens: 1024,
      userId: ctx.viewerId,
      allowFallback: true,
    },
    ProfileSuggestionSchema,
  );
  return result.suggestions;
}

async function runProfileTextAgent(ctx: CoachContext): Promise<ProfileSuggestionItem[]> {
  const result = await structured(
    {
      tier: 'smart',
      feature: 'profile-coach',
      promptVer: PROMPTS_VERSION,
      system: profileTextSystemPrompt(),
      messages: [{ role: 'user', content: formatProfile(ctx.profile) }],
      maxTokens: 1024,
      userId: ctx.viewerId,
      allowFallback: true,
    },
    ProfileSuggestionSchema,
  );
  return result.suggestions;
}

export async function profileCoachLoop(
  ctx: CoachContext,
  send: SendEvent,
): Promise<ProfileSuggestionItem[]> {
  send({ type: 'step', subagent: 'swipe-pattern', label: 'Analyzing your swipe patterns…' });
  send({ type: 'step', subagent: 'profile-text', label: 'Reviewing your profile text…' });

  const [swipeSuggestions, textSuggestions] = await Promise.all([
    runSwipePatternAgent(ctx),
    runProfileTextAgent(ctx),
  ]);

  send({ type: 'step', subagent: 'supervisor', label: 'Synthesizing recommendations…' });

  const combinedInput = [
    `<swipe_pattern_analysis>`,
    JSON.stringify(swipeSuggestions, null, 2),
    `</swipe_pattern_analysis>`,
    `<profile_text_analysis>`,
    JSON.stringify(textSuggestions, null, 2),
    `</profile_text_analysis>`,
    `<user_profile>`,
    formatProfile(ctx.profile),
    `</user_profile>`,
  ].join('\n');

  const final = await structured(
    {
      tier: 'smart',
      feature: 'profile-coach',
      promptVer: PROMPTS_VERSION,
      system: supervisorSystemPrompt(),
      messages: [{ role: 'user', content: combinedInput }],
      maxTokens: 1024,
      userId: ctx.viewerId,
      allowFallback: true,
    },
    ProfileSuggestionSchema,
  );

  return final.suggestions;
}
