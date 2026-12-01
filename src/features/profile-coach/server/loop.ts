import 'server-only';

import type { ProfileCoachEvent, ProfileSuggestionItem } from '../model/schemas';
import type { SwipesSummary } from './tools/getSwipesSummary';
import type { FullProfile } from './tools/getMyProfile';

export interface CoachContext {
  viewerId: string;
  profile: FullProfile;
  swipes: SwipesSummary;
}

export type SendEvent = (event: ProfileCoachEvent) => void;

/**
 * Multi-agent profile coach loop.
 * Supervisor orchestrates two subagents in parallel:
 *   - SwipePatternAnalyzer: infers preferences from swipe history
 *   - ProfileTextAnalyzer: critiques current profile text
 * Supervisor synthesizes results into ProfileSuggestionItem[].
 *
 * TODO(human): Implement in loop.ts using supervisorSystemPrompt,
 * swipePatternSystemPrompt, profileTextSystemPrompt from prompts.ts.
 * Pattern: Promise.all([swipeAgent, profileAgent]) → supervisor synthesis.
 */
export async function profileCoachLoop(
  _ctx: CoachContext,
  _send: SendEvent,
): Promise<ProfileSuggestionItem[]> {
  throw new Error('TODO(human): implement profileCoachLoop in loop.ts');
}
