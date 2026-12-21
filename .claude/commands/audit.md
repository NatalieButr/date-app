---
description: Run the project-auditor subagent over the whole repository
argument-hint: [optional focus, e.g. "SPEC drift" or "tests"]
---

Use the `project-auditor` subagent to audit the repository on `origin/main` state (run `git fetch origin` first). $ARGUMENTS

Show me its report as is. Do not fix anything and do not create Jira issues until I say which findings to act on; then create each as a Jira task with the label in the Labels field (`agent` or `human`).
