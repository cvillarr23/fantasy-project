---
title: Docs style guide
description: Conventions for writing, placing and reviewing pages on this site and in each repository's README and docs folder.
sidebar_position: 4
---

:::tip[The short version]
Lead with the answer. Show it with a diagram or table. Describe the software as it is today, for a reader who has never seen the project. Cut every sentence that reader doesn't need.
:::

These rules apply to every page on this site, every repository's `docs/` folder and every README. The site follows the [Google developer documentation style guide](https://developers.google.com/style) for voice and grammar, and organizes pages by the [Diátaxis](https://diataxis.fr/) page types. The rules below take precedence where they differ.

## Write for scanning

Readers skim. Shape every page so they can find what they need without reading every paragraph.

| Do | Don't |
|---|---|
| Open with one or two sentences saying what the page covers and when you'd need it. | Open with background or history. |
| Keep paragraphs to three sentences or fewer. | Write blocks of five or more sentences. |
| Use a list for steps, options or anything with three or more parts. | Chain items in a sentence with commas. |
| Use a table to compare things or to list fields, flags, settings or environment variables. | Describe each field in its own paragraph. |
| Use a diagram for any flow, sequence, architecture or state machine. | Narrate a flow step by step in prose. |
| Add a `##` heading every few paragraphs. On flow and how-to pages, phrase it as the reader's question or task. On concept and reference pages, use a noun the reader scans for, such as "Runs" or "Limitations". | Use long pages with one heading. |
| Cut filler such as "basically", "in order to", "it's worth noting that" and "simply". | Pad sentences. |

Voice: use second person ("you"), present tense, active voice and short sentences. Put the condition before the instruction: "To retry a trade, run…".

### Formatting toolbox

| Need | Use | Works in |
|---|---|---|
| Flow, sequence, architecture, states | Mermaid diagram (see [Diagrams](#diagrams)) | `.md`, `.mdx` |
| Fields, environment variables, endpoints, comparisons | Table | `.md`, `.mdx` |
| Warnings, prerequisites, a TL;DR | Admonition: `:::note`, `:::tip`, `:::info`, `:::warning`, `:::danger` | `.md`, `.mdx` |
| Detail most readers can skip, such as full payloads or edge cases | `<details><summary>…</summary>…</details>` | `.md`, `.mdx` |
| Commands, config, payloads | Fenced code block with a language, plus `title="path/to/file"` for files | `.md`, `.mdx` |
| Alternatives side by side, such as Docker and Kubernetes | `<Tabs>` / `<TabItem>` | `.mdx` only |
| What a UI looks like | Screenshot with synthetic data | `.md`, `.mdx` |

`.md` files are parsed as CommonMark, so React components such as `<Tabs>` only work in `.mdx`. Rename the page to `.mdx` when you need one.

### Shape of each page type

| Type | Purpose | Shape |
|---|---|---|
| **Explanation** (architecture, pipelines) | How it works | Summary → diagram → one short section per component → "Related" links |
| **Concept** (a subsystem's vocabulary, such as the job launcher) | Learn the terms before the flows | Summary → terms table → one noun-headed section per concept, each a definition plus a table or diagram → "Related" links. Pair it with a short flow page. |
| **How-to** (install, deploy, rotate a cookie) | Get a task done | Prerequisites admonition → numbered steps, one action each → "Verify" step → troubleshooting table |
| **Operational** (runbooks, alerts) | Respond to a failure | Symptom or alert name → what it means → numbered checks → fix → "Verify" step |
| **Reference** (API, data model, queues, config) | Look something up | Table per resource or message, generated from code where possible; little or no prose |
| **Tutorial** (first run) | Learn by doing | Numbered steps toward one visible result |

Every explanation page and every flow needs at least one diagram. Split a page that runs to more than about two screens of prose, or turn it into tables and diagrams.

## External audience

Write for someone outside the project who wants to install, configure, run, use or extend the software. They don't know its history, its tracker or the deployment it was first built for. Each page describes what the software does now and how to use it.

### What doesn't belong in docs

These rules are about intent, not exact words. Judge each sentence by what it tells the reader.

| Rule | Instead of | Write |
|---|---|---|
| **Describe the current behavior, not how it got there.** No project history, migration stories or "before and after". | "After the launcher rewrite we moved every CronJob into one service." | "One launcher starts every scheduled job." |
| **State the behavior, not the debate.** No design alternatives, rejected options or reasoning written out step by step. Keep a reason only when the reader needs it to act, and give it in one clause. | "We considered Redis streams but decided RabbitMQ was a better fit because…" | "Core publishes actions to RabbitMQ, which retries a delivery until a bot acknowledges it." |
| **No ticket or pull request references.** Readers can't act on `#NNN`, `/issues/N` or `/pull/N`, and the link rots when the issue closes. | "Retries are capped (see #NNN)." | "A run retries at most three times." |
| **No to-do lists.** Planned work, open questions and "not yet" items belong in the tracker. | A "Known limits" table listing work someone intends to do. | A short [Limitations](#limitations) section with facts that hold today. |
| **No AI tells.** No hedging ("may potentially", "it seems"), no "Let's", and no closing summary of what the page just said. | "Let's take a look at how this might work. In summary, the bot…" | "The bot reads the roster, then…" |
| **No emoji or marketing language.** | "🚀 Blazing-fast, powerful lineup engine!" | "The lineup solver fills every starting slot in one pass." |

Some text looks like a violation but isn't:

- `#` in a heading anchor, a hex color or a code block.
- Release notes and changelogs, which record history on purpose.
- "Open an issue" links on contributing pages.
- Words such as "previously" or "no longer" when they describe a state change, such as "a claim that is no longer pending can't be cancelled".

### Review checklist

Before you merge a docs change, search the changed pages for these patterns and read each hit. A hit is a prompt to check the sentence, not an automatic failure.

| Search for | Usually means |
|---|---|
| `#[0-9]+`, `/issues/`, `/pull/`, "PR", "ticket" | A ticket reference |
| "we decided", "we chose", "originally", "follow-up", "epic", "phase", "for now", "TODO" | History, design debate or a to-do |
| "Known limits", "not yet", "until" | A to-do list dressed as limitations |
| "let's", "in summary", "might", "potentially" | AI tells and hedging |
| Real hostnames, secret paths, cluster or node names | Private deployment details (see [Placeholders](#placeholders)) |

### Limitations

Real limitations go in a short section headed **Limitations**, near the end of the page. Each item is a fact that is true today and tells the reader what to do about it.

```md
## Limitations

- ESPN's endpoints are unofficial. A change on ESPN's side stops the affected bot until the worker is updated.
- The broker always runs in the cluster. External RabbitMQ servers aren't supported.
```

Leave out anything that reads as a plan ("we'll add…", "until X ships"). If a limitation has a workaround, give it in the same bullet.

### Placeholders

Never document a real deployment's private details. Use these placeholders in every repository, in prose, commands, values files and diagrams.

| Placeholder | Use instead of |
|---|---|
| `<your-domain>` | Any hostname of a real deployment, such as the UI, API or notification server. Write subdomains as `fantasy.<your-domain>` or `ntfy.<your-domain>`. |
| `<docs-hostname>` | The hostname that serves this docs site. |
| `<secret-store>` | The secret manager and its paths. Write a key as `<secret-store>/fantasy/espn`, and say what the key holds. |
| `<namespace>` | A Kubernetes namespace from a real deployment. Examples may use the chart's default, `fantasy`. |
| `<cluster>` | A cluster, kubeconfig context or GitOps environment name. |
| `<node>` | A node or host name. |
| `<private-network>` | A VPN, tailnet or private DNS name. |
| `<operator>`, `<operator-email>` | A person's account, username or email. |
| `<league-id>`, `<team-id>` | ESPN league and team IDs. |

Published locations are part of the product, not private details. Keep the real names of the public source repositories, container images and the Helm chart, because readers need them to install the software.

### README structure

Every repository's README follows this order, and stays short:

1. **What it is**: one or two sentences.
2. **Where it fits**: one diagram of its place in the system, or a link to the [architecture page](../overview/architecture.md).
3. **Quick start**: the fewest commands that get it running.
4. **Configuration**: the essential settings, linking to the full reference.
5. **Development**: how to run tests and lint.
6. **Documentation**: a link to the full docs.

Detail belongs in the repository's `docs/` folder or on this site, not in the README. A README section that grows past a screen is a docs page.

### Accuracy

Every command, environment variable, flag, file path and endpoint a page mentions must exist in the code. Check each one against the repository when you write or move a page. Don't copy it from older docs. Prefer reference tables generated from code, such as the API explorer, over tables written by hand.

## Frontmatter

Start every page with frontmatter. Don't repeat the title as a `#` heading; the site renders it from `title`.

```yaml
---
title: Lineup updates
description: How a lineup change travels from the API to ESPN and how it is verified.
sidebar_position: 2
---
```

| Field | Required | Purpose |
|---|---|---|
| `title` | Yes | Page heading, sidebar label and browser tab title. |
| `description` | Yes | One sentence used for search results and link previews. |
| `sidebar_position` | Yes | Order within the page's sidebar section, lowest first. |

## Where a page belongs

- **In its repo's `docs/` folder** if it describes one repository: its modules, configuration, data model, bots or runbooks. Update it in the same pull request as the code change it describes.
- **In this repo** if it spans repositories: architecture, end-to-end flows, integrations, installation and contributing.

When in doubt, put the detail in the owning repo and link to it from the cross-cutting page.

Each section is a folder under `docs/` with an `index.md` landing page and a `_category_.json` that sets its sidebar label and position. Add new pages to an existing section rather than creating a top-level one.

Working notes, plans and scratch files don't belong in `docs/`. Keep them out of the repository or in a folder the site excludes; see [How the site is built](docs-site-deploys.md#how-the-site-is-built).

## Links

Within one repository, link by relative path to the Markdown file, such as `[Architecture](../overview/architecture.md)` or `[Data model](./data-model.md)`. Docusaurus resolves Markdown file references within the same docs plugin instance.

Across repositories, use the site's absolute route, including any heading anchor: `[Message contracts](/worker/message-contracts)` or `[Style guide](/contributing/docs-style-guide)`. Don't link to a sibling checkout's Markdown path; plugin instances can't resolve each other's file references.

| Repository | Route prefix | Imported branch |
|---|---|---|
| fantasy-project | `/` | The site build's commit |
| fantasy-core-pipeline | `/core` | `main` |
| fantasy-browser-worker | `/worker` | `main` |
| fantasy-web-ui | `/ui` | `master` |
| fantasy-infra | `/infra` | `main` |

Add `slug: /` to a repo's `docs/index.md` to make it the section landing page. If a repo has no root index page, the site generates a landing page from its sidebar. Other pages use their path under `docs/` without the Markdown extension, unless frontmatter sets a different `slug`.

The build fails on broken Markdown links, site routes and heading anchors, including links across repositories. Use GitHub URLs for code and files outside `docs/`; those aren't site pages.

## Diagrams

Draw diagrams in Mermaid in a fenced `mermaid` code block. Don't commit diagram images. Mermaid diagrams render in light and dark mode and can be diffed and edited in review.

````md
```mermaid
flowchart LR
    API[core-pipeline API] -->|waiver_actions| MQ[(RabbitMQ)]
    MQ --> WS[waiver_sniper.js]
```
````

| Showing | Mermaid type |
|---|---|
| Components and how they connect | `flowchart` |
| Messages between services over time, such as API → RabbitMQ → bot → ESPN | `sequenceDiagram` |
| Lifecycle of a trade, waiver claim or job | `stateDiagram-v2` |
| Tables and their relationships | `erDiagram` |
| Scheduled jobs across a week | `gantt` or a table |

Keep each diagram to about 12 nodes or fewer. Split a bigger one into an overview plus a detail diagram per part. Label edges with what flows along them, such as a queue name, an HTTP route or an event. Diagrams follow the [placeholder](#placeholders) rules too.

Screenshots are fine for UI pages. Use synthetic fixture data in them. If Mermaid can't express something, such as an annotated UI walkthrough, commit an SVG or PNG next to the page and give it alt text.

## No secrets or personal data

Never put real credentials or personal data in examples, screenshots or logs, even ones that look expired:

- No API keys, tokens, passwords, bot keys or connection strings with real credentials. Use obvious placeholders such as `<GROQ_API_KEY>` or `changeme`.
- No ESPN cookies (`espn_s2`, `SWID`) or saved browser session state.
- No personal identifiers: real names, emails, league or team IDs that identify a person, or IP addresses and hostnames from a real deployment.

If something sensitive is committed, rotate it first. Removing it from the page doesn't remove it from Git history.

## Related

- [Docs site deploys](docs-site-deploys.md): how the site is built and deployed.
- [Checks and tests per repo](checks.md)
