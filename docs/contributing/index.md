---
title: Contributing
description: How to propose, build and ship a change across the fantasy-* repositories.
sidebar_position: 0
---

Fantasy Project is four code repositories plus this docs repository. This section covers how to take a change from an issue to a merged pull request, whether you write it yourself or with a coding agent.

:::tip[The short version]
Find or open an issue → branch → write the test first → run the repository's checks → open a pull request that closes the issue and updates `docs/`.
:::

```mermaid
flowchart LR
    I[Issue] --> B[Branch]
    B --> T[Failing test]
    T --> C[Code + docs]
    C --> K[Local checks]
    K --> P[Pull request that closes the issue]
    P --> M[Merge to default branch]
    M --> D[Docs site rebuilds]
```

| I want to… | Read |
|---|---|
| Open an issue, branch, commit and open a pull request | [Branches, commits and pull requests](./workflow.md) |
| Know what to run before a pull request | [Checks and tests per repo](./checks.md) |
| Understand `AGENTS.md` and `CLAUDE.md` | [Agent conventions](./agents.md) |
| Write or edit a docs page | [Docs style guide](./docs-style-guide.md) |
| Deploy or preview the docs site | [Docs site deploys](./docs-site-deploys.md) |
| Check licenses before distributing builds | [Licensing and dependency notices](./licensing.md) |

## Ground rules

- Read the [disclaimer](/disclaimer): the project is unofficial, for personal use on your own leagues, and doesn't scrape ESPN. Changes that collect data about other leagues or users, or that act at scale, won't be merged.
- Never commit secrets or personal data: tokens, ESPN cookies (`espn_s2`, `SWID`), real league or member IDs, emails or hostnames from a real deployment. Use placeholders. See [No secrets or personal data](./docs-style-guide.md#no-secrets-or-personal-data).

## Working on these docs

The site is built with [Docusaurus](https://docusaurus.io/) from the `docs/` folder of this repo. From the repo root:

```bash
npm ci
npm start        # dev server with live reload
npm run build    # production build; fails on broken links
```

To build with all four source repos, set `FANTASY_DOCS_ROOT` to the directory holding the checkouts and `FANTASY_DOCS_REQUIRED=true`. See [Docs site deploys](./docs-site-deploys.md). For the default-branch ruleset and Actions settings, see [Repository security](./repository-security.md).
