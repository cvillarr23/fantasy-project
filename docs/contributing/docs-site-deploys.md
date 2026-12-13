---
title: Docs site deploys
description: How this site is built and deployed to Cloudflare Pages, how to rebuild it, and how to roll back a bad deploy.
sidebar_position: 5
---

This site is served by the Cloudflare Pages project `fantasy-project`. Use this page to understand a deploy, rotate its credentials, rebuild, roll back or build locally.

| Hostname | What it serves |
|---|---|
| `<docs-hostname>` | Production, from `main`. This is the canonical URL in `docusaurus.config.ts`. |
| `<pages-subdomain>.pages.dev` | Production, on the Pages subdomain. |
| `<hash>.<pages-subdomain>.pages.dev` | One specific deployment. |
| `<branch>.<pages-subdomain>.pages.dev` | The latest preview of a branch. |

:::note[The Pages subdomain isn't always the project name]
Pages appends a suffix when the plain `<project>.pages.dev` name is taken. Copy the subdomain from the project's dashboard, not from its name.
:::

## How do deploys work?

The **Docs build** workflow (`.github/workflows/docs-build.yml`) deploys from GitHub Actions.

```mermaid
flowchart LR
    Src[Source repo<br/>docs push] -->|docs-updated dispatch| WF[Docs build workflow]
    Cron[Nightly 08:17 UTC] --> WF
    Main[Push to main or<br/>manual run] --> WF
    PR[PR from a branch<br/>in this repo] --> WF
    WF --> Build[build job:<br/>checkout, npm ci,<br/>npm run build]
    Build -->|build/ artifact| Deploy[deploy job:<br/>wrangler pages deploy]
    Deploy --> Pages[Cloudflare Pages]
```

| Job | What it does |
|---|---|
| `build` | Checks out each public source repo's `docs/` at its default branch. Builds the web UI's Storybook component library in its checkout on Node 22. Runs `npm ci` and `npm run build`, which copies the library to `/ui/components/`, then uploads `build/` as an artifact. It has no deployment credentials and is the required check. |
| `deploy` | Downloads the artifact and runs `wrangler pages deploy`, using the `wrangler` version pinned in `package.json`. |

| Trigger | Result |
|---|---|
| Push to `main`, a `docs-updated` repository dispatch, the nightly build or a manual run on `main` | Deploys to production. |
| PR from a branch in this repository | Deploys a preview for that branch. The job posts the deployment URL and branch alias on the PR and updates that comment on each push. |
| Fork or Dependabot PR | Runs the full cross-repo docs build. It doesn't deploy. |

### Deploy secrets

The deploy job uses two repository Actions secrets.

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | An API token with **Account → Cloudflare Pages → Edit**, limited to the one account that owns `fantasy-project`. |
| `CLOUDFLARE_ACCOUNT_ID` | That account's ID, from the dashboard's account overview. |

:::warning[The token can edit every Pages project]
Pages tokens can't be limited to one project. Keep this token in GitHub secrets only, and roll it in the dashboard if it leaks.
:::

### Automatic Git builds are off

Actions is the only deploy path. In the Pages project, under **Settings → Builds → Branch control**, production deployments are off and preview branches are set to **None**. Keep them off: a Pages Git build checks out only this repository, so it would leave out the other sections.

### Deploy by hand

From a local build, with Node from `.nvmrc`:

```bash
npm ci && npm run build
CLOUDFLARE_API_TOKEN=<token> CLOUDFLARE_ACCOUNT_ID=<account-id> \
  npx wrangler pages deploy build --project-name fantasy-project --branch main
```

## Source repository credentials

These credentials are separate from the Cloudflare deploy token and the build's repository-scoped `GITHUB_TOKEN`.

| Secret | Stored in | Value |
|---|---|---|
| `DOCS_SITE_DISPATCH_TOKEN` | Each of the four source repos | A fine-grained personal access token with **Contents: write** on fantasy-project only |

### Rotate the dispatch token

1. Create a fine-grained personal access token with access to fantasy-project only, the **Contents: write** permission and an expiration date.
2. In each source repo, store it with `gh secret set DOCS_SITE_DISPATCH_TOKEN --repo cvillarr23/<repo>` and paste it at the hidden prompt.
3. Replace the secrets before the token expires.

:::warning[Use a dedicated token]
Don't reuse a broader personal token for this. The dispatch endpoint needs Contents: write, and the source workflows have no permissions on their own `GITHUB_TOKEN`.
:::

The checkout actions don't persist their credentials in git configuration.

### How the notification works

Each source repo has `.github/workflows/docs-site-dispatch.yml`. It calls the shared composite action `cvillarr23/fantasy-project/.github/actions/dispatch-docs`, pinned to a full commit SHA, and passes only `DOCS_SITE_DISPATCH_TOKEN` as its `token` input.

After a docs change lands on a source repo's default branch (`master` for web-ui, `main` for the others), the action sends `docs-updated` with the caller's repository and commit SHA. These fields are diagnostic only: the build always checks out all four default branches and doesn't execute payload values. You can run a source workflow manually to retry a notification.

The dispatch token is used only to send the event.

To change the shared action:

1. Validate with `npm run test:actions`.
2. Merge its site PR.
3. Update the pinned SHA in the four source workflows.

The caller workflows keep the branch and path filters, so dispatch behavior lives in one place.

### Front-matter check

A page with invalid front matter, such as an unquoted colon in a `description`, breaks the site build. Each source repo's CI also runs the shared composite action `cvillarr23/fantasy-project/.github/actions/check-front-matter`, pinned to a full commit SHA. It parses the front matter of every Markdown page under `docs/` and fails the pull request with the file name and line when the YAML is invalid or `title` or `description` is missing. Quote any description that contains a colon.

To run it locally, use `python3 .github/actions/check-front-matter/check.py docs` from a fantasy-project checkout, with `pyyaml` installed.

## How the site is built

### Build-time imports

The site reads each source repo's `docs/` directly, including colocated images and linked assets such as `openapi.json`. The CI checkouts have full history, so the last-updated timestamps and edit links refer to the source repo. The local dev server reads sibling checkouts named `../fantasy-*`; `FANTASY_DOCS_ROOT` overrides the directory containing all four checkouts. Restart the server after adding a checkout. Local pages can reflect uncommitted source changes.

Folders named `superpowers`, `plans` or `working-notes` are excluded from the docs plugins. Don't link to them from published pages.

A push to a source repo's default branch that changes `docs/**` sends the `docs-updated` repository dispatch to the site (see [How the notification works](#how-the-notification-works)). The site rebuilds all four sections, and a nightly build catches missed notifications.

Every source repo's PR template asks **Docs updated?** Update its docs alongside changes to behavior, API, configuration or workflows, or explain why none are needed.

### Web UI component library

The pages under `/ui/components/` are fantasy-web-ui's Storybook build, not docs pages. The docs build runs `npm ci && npm run build-storybook` in the web-ui checkout, then `scripts/add-ui-components.mjs` copies `storybook-static/` into `build/ui/components/` after `docusaurus build`. A build without it gets a placeholder page.

| Task | Do this |
|---|---|
| Update the library | Merge the component or story change in fantasy-web-ui. Its dispatch also fires on `src/**` changes. |
| Preview it locally | Run `npm run build-storybook` in the web-ui checkout, then `npm run build` and `npm run serve` here. `npm start` doesn't include it. |
| Link to it | Use `pathname:///ui/components/`. A plain `/ui/components/` link fails the broken-link check, because it isn't a docs route. |

### Core API explorer

The pages under `/core/api` are generated, not written. On every `npm run build` and `npm start`, `scripts/gen-core-api.mjs` reads core's `docs/openapi.json`, groups untagged routes by their `/v1/<area>` segment and writes one page per endpoint into the gitignored `generated/` folder. Change the spec in core, not the pages.

| Task | Do this |
|---|---|
| Update the explorer | Merge the spec change in core. The next site build picks it up. |
| Preview a spec change | Run `npm start` with `FANTASY_DOCS_ROOT` pointing at your core checkout. |
| Edit the landing page | Edit `content/core-api-index.mdx`. |
| Change sidebar groups | Add `tags` to the route in core. |

The explorer's "Send API request" button is off, because the site is static. Use the running API's own FastAPI `/docs` page for live calls.

### Queue contract explorer

The [queue contract explorer](/reference/queues) renders core's `docs/asyncapi.yaml` with `@asyncapi/react-component`. The site imports the spec at build time from the same `FANTASY_DOCS_ROOT` checkout as core's prose; no broker connection is needed. The component loads in the browser using the package's browser bundle, which includes the parser's browser dependencies. A checkout without the spec shows a placeholder.

Update message fields in core's spec and run its contract tests when publishers change. Keep delivery, idempotency and recovery prose in the source repos, and link to the explorer for field schemas and examples.

## How do I rebuild or build locally?

The site rebuilds nightly at **08:17 UTC** even without a notification. To rebuild immediately, select **Actions → Docs build → Run workflow → main**, or run:

```bash
gh workflow run docs-build.yml --repo cvillarr23/fantasy-project --ref main
```

The build fails if any source checkout or the web UI component library build is missing. A local checkout without a sibling repo shows a placeholder for that section. Without `fantasy-web-ui/storybook-static`, `/ui/components/` shows a placeholder; run `npm run build-storybook` in the web-ui checkout to include it.

To validate all four sections locally, clone or update the sibling repos, put Helm 3 on your `PATH` (the environment reference renders fantasy-infra's chart with `helm template`), and run:

```bash
FANTASY_DOCS_REQUIRED=true npm run build
# For checkouts in another directory:
FANTASY_DOCS_ROOT=/path/to/checkouts FANTASY_DOCS_REQUIRED=true npm run build
```

## Roll back

Every deploy stays available at its own `<hash>.<pages-subdomain>.pages.dev` URL, so rolling back doesn't need a rebuild.

| Method | Steps |
|---|---|
| Dashboard | In **Workers & Pages → fantasy-project → Deployments**, open the menu on an earlier production deployment and choose **Rollback to this deployment**. |
| CLI | List deployments with `npx wrangler pages deployment list --project-name fantasy-project --environment production`. Then roll back by ID through the API. |

```bash
curl -X POST -H "Authorization: Bearer <token>" \
  "https://api.cloudflare.com/client/v4/accounts/<account-id>/pages/projects/fantasy-project/deployments/<deployment-id>/rollback"
```

:::note[A rollback is temporary]
It lasts until the next push to `main`. To make it stick, revert the bad commit on `main` as well.
:::
