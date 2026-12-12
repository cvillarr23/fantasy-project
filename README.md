# fantasy-project

The documentation site for Fantasy Project, a set of services that automate an ESPN fantasy football league. It is a [Docusaurus](https://docusaurus.io/) site built from this repository's `docs/` folder and the `docs/` folders of the four source repositories.

Fantasy Project is unofficial and not affiliated with ESPN or Disney. It is for personal use on your own leagues. Read the [disclaimer and scope](DISCLAIMER.md) before using it.

## Where it fits

```mermaid
flowchart LR
    Core[fantasy-core-pipeline/docs] --> Site[Docs site build]
    Worker[fantasy-browser-worker/docs] --> Site
    UI[fantasy-web-ui/docs] --> Site
    Infra[fantasy-infra/docs] --> Site
    Here[fantasy-project/docs] --> Site
```

This repository holds the pages that span repositories: architecture, end-to-end flows, installation, integrations, reference and contributing. Each source repository's docs become their own section of the site. See the [architecture overview](docs/overview/architecture.md) for how the services fit together.

## Quick start

With Node from `.nvmrc`, and the four source repositories cloned next to this one:

```bash
npm ci
npm start        # dev server with live reload
```

## Configuration

| Variable | Effect |
|---|---|
| `FANTASY_DOCS_ROOT` | The directory that holds the source checkouts. Defaults to this repository's parent directory. |
| `FANTASY_DOCS_REQUIRED` | Set to `true` to fail the build when a source checkout is missing or the environment variable reference is out of date. |
| `FANTASY_DOCS_SITE_ONLY` | Set to `true` to build only this repository's pages, with a placeholder for each source section. |

A section whose checkout is missing shows a placeholder page, and broken links become warnings.

## Development

```bash
npm run test:actions   # unit tests for the build scripts and the dispatch action
npm run build          # production build; fails on broken links and anchors
npm run check:env      # check the environment variable reference against the source checkouts
```

A full build needs Helm 3 on your `PATH`, because the environment variable reference renders fantasy-infra's chart with `helm template`.

## Documentation

- [Docs site home](docs/index.mdx)
- [Docs style guide](docs/contributing/docs-style-guide.md): read it before you add a page.
- [Docs site deploys](docs/contributing/docs-site-deploys.md): how the site is built, deployed and rolled back.

## License

Code, configuration and documentation are licensed under the [MIT License](LICENSE). Third-party dependencies keep their own licenses. The docs build includes `LICENSE.txt` and `THIRD_PARTY_LICENSES.txt` with the static assets. See [licensing and dependency notices](docs/contributing/licensing.md).
