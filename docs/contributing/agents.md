---
title: Agent conventions
description: How AGENTS.md and CLAUDE.md steer coding agents, and what contributors should put in them.
sidebar_position: 3
---

Each repository tells coding agents how to work through plain Markdown files checked into the repository, so people and agents follow the same rules.

## Which file does what

```mermaid
flowchart LR
    A[Agent starts in a repo] --> C[CLAUDE.md]
    C -->|points to| G[AGENTS.md]
    A --> G
    A --> H[".github/copilot-instructions.md"]
    G --> R[Shared repo rules]
    C --> L[Claude-specific notes]
```

| File | Read by | Holds |
|---|---|---|
| `AGENTS.md` | Any coding agent | Shared rules for the repo: documentation scope, naming conventions, what to check before submitting. This is the source of truth. |
| `CLAUDE.md` | Claude Code | Claude-specific guidance. It should link to `AGENTS.md` rather than copy it. In core-pipeline it also carries testing and API conventions. |
| `.github/copilot-instructions.md` | GitHub Copilot | Architecture and stack conventions for review and suggestions. |

:::info[Where each file exists]
Not every repo has all three. Check the repo root. When a repo has both `AGENTS.md` and `CLAUDE.md`, keep shared rules in `AGENTS.md` only.
:::

## Rules that recur across repos

- No issue numbers in code comments, except in a `TODO`. Issue references go in commits and pull request bodies.
- READMEs and `docs/` describe current behavior. Keep project tracking and implementation history out of them.
- Name numeric constants and put the unit in the name, such as `NFL_STATE_TIMEOUT_MS`.
- Never put secrets or personal data in code, docs, tests or logs. Every repository is public.
- Run the repository's lint and tests before declaring work done. See [Checks and tests](./checks.md).

## Contributing to the guidance files

- Keep each file short and specific to the repo. Link to docs instead of copying them.
- Add a rule when a mistake repeats, and give its reason in one clause.
- Don't put credentials, internal hostnames or personal paths in them.
- Describe a rule once. If `CLAUDE.md` and `AGENTS.md` disagree, fix both in the same pull request.

## Working with an agent

1. Point the agent at the issue and let it read the repo's guidance files first.
2. Ask for tests before code.
3. Review the diff yourself. You are accountable for what you submit, whether or not an agent wrote it.
