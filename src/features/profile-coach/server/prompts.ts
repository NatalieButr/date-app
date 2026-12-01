import 'server-only';

// TODO(human): Write supervisor system prompt and subagent prompts.
// The supervisor coordinates SwipePatternAnalyzer and ProfileTextAnalyzer subagents.

export const PROMPTS_VERSION = 'v0';

export function supervisorSystemPrompt(): string {
  throw new Error('TODO(human): implement supervisorSystemPrompt in prompts.ts');
}

export function swipePatternSystemPrompt(): string {
  throw new Error('TODO(human): implement swipePatternSystemPrompt in prompts.ts');
}

export function profileTextSystemPrompt(): string {
  throw new Error('TODO(human): implement profileTextSystemPrompt in prompts.ts');
}
