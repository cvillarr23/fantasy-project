---
title: Branches, commits and pull requests
description: How to propose a change, name a branch, write commits and open a pull request in any fantasy-* repository.
sidebar_position: 1
---

Use this page to take a change from an issue to a merged pull request in any of the five repositories. The rules are the same everywhere except the web UI's default branch.

```mermaid
flowchart LR
    I[Issue] --> B[Branch]
    B --> C[Commits with tests and docs]
    C --> P[Pull request that closes the issue]
    P --> R[Review and checks]
    R --> M[Merge to the default branch]
```

## Start from an issue

1. Search the repository's open issues for your bug or idea. Issues labelled `good first issue` or `help wanted` are good starting points.
2. If there's none, open one in the repository the change belongs to. In fantasy-project, pick the bug report, feature request or docs issue template.
3. Comment on the issue before you start, so nobody duplicates the work.

## Branches and commits

| Item | Convention |
|---|---|
| Default branch | `main` everywhere except `fantasy-web-ui`, which uses `master`. |
| Branch name | `feat/<issue>-<short-slug>` or `fix/<issue>-<short-slug>`, such as `fix/<issue>-lineup-bye-week`. |
| Commit message | A short imperative subject, such as `Add trade-score endpoint`. Put the issue reference in the body or the pull request. |
| Code comments | Explain behavior. Don't cite issue numbers, except in a `TODO`. |
| Scope | One issue per pull request. Keep unrelated changes out. |

## Open a pull request

Every repository's pull request template has four sections. Fill in all four.

| Section | What to write |
|---|---|
| **Summary** | What changed and why. |
| **Validation** | The checks you ran and their results. See [Checks and tests](./checks.md). |
| **Documentation** | Tick **Docs updated?** after updating `docs/`, or say why no docs change is needed. |
| **Linked issue** | A closing reference, such as `Fixes #<issue>`. For an issue in another repository, use `Fixes cvillarr23/<repo>#<issue>`. |

:::warning[A closing reference is required]
In core, the worker, the web UI and infra, the **Require linked issue** check fails a pull request that doesn't close an issue. A pull request in a branch of the same repository also gets the `needs-issue-link` label. The check also accepts a closing reference to an issue in `cvillarr23/fantasy-project`. Dependabot pull requests are exempt.
:::

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> InReview: checks green
    InReview --> Changes: review feedback
    Changes --> InReview: push fixes
    InReview --> Merged: approved
    Merged --> [*]: linked issue closes
```

## Docs ship with code

Update the repository's `docs/` folder in the same pull request as the behavior, API, configuration or workflow change it describes. After a merge to the default branch that touches `docs/**`, the docs site rebuilds every section.

| Change | Docs to update |
|---|---|
| New or changed core API route | Regenerate `docs/openapi.json` and the API reference. See [Checks and tests](./checks.md). |
| New queue or message field | The queue docs and the AsyncAPI spec in core. |
| New or removed environment variable | An entry in this repository's [`docs/reference/env-vars.yaml`](https://github.com/cvillarr23/fantasy-project/blob/main/docs/reference/env-vars.yaml). The full docs build fails when the [configuration reference](/reference/configuration) doesn't match the code. |
| Cross-repository behavior | The matching page on this site, such as an [end-to-end flow](/overview/flows/). |

Follow the [docs style guide](./docs-style-guide.md).
