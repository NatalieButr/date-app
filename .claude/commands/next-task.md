---
description: Pick the next agent task from Jira (or a specified one) and implement it
argument-hint: [Jira issue key, e.g. KAN-7]
---

Work with Jira via the `atlassian` MCP server. Get `cloudId` once from `getAccessibleAtlassianResources` and reuse it. Never delete Jira issues or comments.

## 0. Preflight

- `git status` must be clean and you must know the current branch. If the previous task's PR is merged (`gh pr view <n> --json state,mergedAt`), do not commit on its branch.
- `git fetch origin`. All new branches start from `origin/main`.
- Close merged PRs: `searchJiraIssuesUsingJql` with `labels = agent AND status = "In Review"`. For each issue take the PR URL from its comments and run `gh pr view <number> --json mergedAt,state`. If `state` is `MERGED` → `getTransitionsForJiraIssue` + `transitionJiraIssue` to Done. Otherwise leave it.
- Run the `project-auditor` subagent and show me only its High findings (full report via `/audit`). If a High finding touches the task you are about to pick, mention it in the plan.

## 1. Pick a task

- If a key was passed (`$ARGUMENTS`) — `getJiraIssue`.
- Otherwise `searchJiraIssuesUsingJql`: `labels = agent AND statusCategory = "To Do" ORDER BY created ASC` in project KAN. Take the first one whose `is blocked by` issues are all Done.
- Label `human` → stop and tell me it is my task.
- Show key, title, description, and the matching row in SPEC §14 (if the row is missing, say so — the task will need one).

## 2. Plan (no code yet)

- Read SPEC §4, §15 and the feature's section, plus CLAUDE.md.
- Output the plan: files to create/change, new public API exports, which H-zone files get only a `TODO(human)` scaffold, which SPEC sections change (endpoint table §10, `ai_calls.feature` comment §6, §14 row, §12 env), whether the task touches UI (→ e2e required).
- **Wait for my "ok".** No code before it.

## 3. Implementation

- After "ok": transition to In Progress, then `git checkout -b feature/<key>-<short-name> origin/main`.
- Implement per CLAUDE.md. H zones — scaffold only; a PreToolUse hook (`.claude/hooks/guard-h-zone.sh`) blocks anything else. If I explicitly ask you to write an H zone, ask me to `touch .claude/.allow-h-zone` first; never create that file yourself.
- Contract changes (endpoint, table, env, `Feature` union) update SPEC.md and `.env.example` in the same change (Definition of done 3–4).
- UI change → write/update the e2e test **now**, before review.
- Gates, in order, each must be green: `npm run check` → `npm run test:e2e` (UI tasks) → `npm run build`. If build fails only on missing `.env.local` vars, report "build unverified — env vars missing". Never run `npm run seed` or `npm run eval`.
- Commit `<type>(<key>): <what>`; commit message ends with the attribution line from the session reminder.
- Run the `code-reviewer` subagent on the committed branch (it diffs against `main`, so commit first). Fix every Blocker and Should fix, commit, re-run; max 3 rounds, then stop and show me the report. H-zone findings are listed for me, not fixed.
- Findings out of scope for this task → create a Jira task for each (`labels: ["agent"]` or `["human"]` in the Labels field, not in the description), not just a PR note.
- Push and open the PR to `main` with the final review summary. Do not merge. Bind it with the ccd_pr tools.
- Wait for CI (Build · Playwright) to be green via the PR status before calling the task done.

## 4. Jira report

- `addCommentToJiraIssue`: what was done, changed slices, new public API exports, remaining `TODO(human)` / `TODO(spec)`, review verdict and "Notes for Natallia", PR link, created follow-up issues.
- Transition to In Review (leave In Progress and tell me if the status is missing).
- Never move to Done by hand — step 0 of the next run does it after the merge.

## 5. Report to me

Five lines max: PR link, gates status (check / e2e / build / CI), reviewer verdict, what is left for me (H zones), follow-up issues created.
