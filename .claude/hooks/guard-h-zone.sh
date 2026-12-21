#!/usr/bin/env bash
# PreToolUse guard for Write|Edit: blocks implementing code in human-authored (H) zones.
# Allowed: creating a new file, or any edit whose new text still contains TODO(human) (scaffolding).
# Override for a deliberate session: touch .claude/.allow-h-zone (gitignored); remove it afterwards.
set -u

input=$(cat)
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
[ -z "$file" ] && exit 0

root="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
[ -f "$root/.claude/.allow-h-zone" ] && exit 0

case "$file" in
  */src/features/*/server/prompts.ts | \
  */src/features/onboarding/server/extractProfile.ts | \
  */src/features/rank-feed/server/rerank.ts | \
  */src/entities/message/server/moderate.ts | \
  */src/features/icebreakers/server/* | \
  */src/features/chat-coach/server/* | \
  */src/features/wingman/server/loop.ts | \
  */evals/cases/*) ;;
  *) exit 0 ;;
esac

[ -e "$file" ] || exit 0

new_text=$(printf '%s' "$input" | jq -r '.tool_input.new_string // .tool_input.content // empty')
case "$new_text" in
  *"TODO(human)"*) exit 0 ;;
esac

echo "BLOCKED: $file is a human-authored (H) zone (CLAUDE.md). Only scaffolds with TODO(human) are allowed." >&2
echo "If the user explicitly asked you to write it: ask them to run 'touch .claude/.allow-h-zone', then remove it when done." >&2
exit 2
