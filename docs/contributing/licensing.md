---
title: Licensing and dependency notices
description: The MIT license shared by the five repositories and the third-party obligations for distributed builds.
sidebar_position: 6
---

All five repositories use **MIT** for original code, configuration and documentation.
The docs use the same license as the code; there is no separate CC-BY license for project content.

:::tip[Keep the license with your copy]
Each repository has an MIT `LICENSE` with copyright held by `cvillarr23`.
Keep its copyright and permission notice when you distribute copies or substantial portions.
Third-party packages retain their own licenses.
:::

## Where the licenses travel

```mermaid
flowchart LR
    Repos[Five MIT repositories] -->|code and documentation| Sources[Source copies]
    Npm[npm licenses and notices] -->|retained package files| Worker[Worker image]
    Python[Python wheel licenses] -->|retained package files| Core[Core image]
    Repos -->|build copies LICENSE.txt| Static[UI and docs assets]
    Npm -->|build collects third-party texts| Static
```

| Repository | License metadata | Distributed notices |
|---|---|---|
| fantasy-project | `package.json` and lockfile root | The docs build emits `LICENSE.txt` and `THIRD_PARTY_LICENSES.txt`. |
| fantasy-core-pipeline | `pyproject.toml`; dependencies come from `requirements.txt` | The image preserves wheel license files and CBC's `coin-license.txt`. `THIRD_PARTY_NOTICES.md` describes exceptions. |
| fantasy-browser-worker | `package.json` and lockfile root | The image preserves npm license and NOTICE files. `THIRD_PARTY_NOTICES.md` describes image components outside npm. |
| fantasy-web-ui | `package.json` and lockfile root | The build emits license texts into `dist/`; the final nginx image copies them with the assets. |
| fantasy-infra | No npm or Python package manifest | Root `LICENSE`; deployed upstream images keep their own licenses. |

MIT does not require a project `NOTICE` file. Preserve upstream NOTICE files where
present, including [Apache-2.0 attribution requirements](https://www.apache.org/licenses/LICENSE-2.0#redistribution).
Download the site's [MIT license](/LICENSE.txt) and [third-party texts](/THIRD_PARTY_LICENSES.txt).

## Third-party obligations

These components carry obligations beyond MIT. Check for them again after a dependency upgrade, using [Run the checks](#run-the-checks).

| Component | License | Where | What to do when you distribute it |
|---|---|---|---|
| CBC solver binary bundled in PuLP's wheel | EPL-1.0 | Core image | Keep `coin-license.txt` and provide the corresponding source. PuLP itself is MIT. |
| psycopg2-binary | LGPL | Core image | Keep its license and make the source available. |
| certifi, pathspec, and parts of orjson and tqdm | MPL | Core image | Keep their licenses and tell recipients where to get the covered source. |
| `caniuse-lite` | CC-BY-4.0 | Worker image, which installs dev dependencies | Keep its license and attribution in `node_modules`. |
| `lunr-languages` | MPL-1.1 | Docs site assets | The generated notices carry its source location and license text. |
| DOMPurify | MPL-2.0 or Apache-2.0 | Docs site assets | The generated notices carry its license text. |
| Lightning CSS | MPL-2.0 | UI and docs build tooling | Not copied into the built assets. |
| Sharp's native libvips and WASM packages | Include LGPL-3.0-or-later components | Docs build tooling | Not copied into the static site. |

The scanner labels private npm root packages `UNLICENSED` even when their `license` field is MIT. The UI and docs generators exclude those roots and copy the actual root `LICENSE` separately.

:::warning[Source checks don't cover a container image]
The npm and Python scans don't inventory OS packages, Chromium or libraries embedded in wheels. Debian and Alpine base images also contain components under separate licenses. Before you distribute an image, inspect its exact contents, keep its notices and archive the corresponding covered sources.
:::

## Run the checks

From the worker and UI repositories, install the locked dependencies and scan:

```bash
npm ci
npx license-checker@25.0.1 --summary
npx license-checker@25.0.1 --production --summary
```

The worker's image includes dev dependencies, so use its full summary when
reviewing that image. For the UI, distinguish build tooling from runtime code.

For core, use a fresh environment with the Dockerfile's Python version:

```bash
python3.11 -m venv /tmp/fantasy-license-audit
/tmp/fantasy-license-audit/bin/pip install -r requirements.txt pip-licenses
/tmp/fantasy-license-audit/bin/pip-licenses --summary
/tmp/fantasy-license-audit/bin/pip-licenses --format=json --with-license-file --with-notice-file
```

Inspect wheel contents as well as metadata: bundled binaries can have different
licenses. See core's [third-party notices](https://github.com/cvillarr23/fantasy-core-pipeline/blob/main/THIRD_PARTY_NOTICES.md)
for the reviewed versions and source locations. For MPL-covered components,
[make covered source available and tell recipients where to obtain it](https://www.mozilla.org/en-US/MPL/2.0/FAQ/).

## Verify the distributed files

The UI and docs site run `npm run licenses:generate` before production builds.
The generator includes package license texts, additional license choices and
upstream NOTICE files; it fails on unknown licenses or missing license text.

The docs site's `scripts/license-overrides.json` maps exact package versions to
reviewed upstream text for npm archives that omit their licenses. Review those
overrides when upgrading the packages. Generated files stay out of Git and
contain upstream attribution, rather than a raw scanner report with local paths.

| Build | Verify |
|---|---|
| UI: `npm run build` | `dist/LICENSE.txt` matches root `LICENSE`; `dist/THIRD_PARTY_LICENSES.txt` contains dependency notices. |
| Docs: `FANTASY_DOCS_REQUIRED=true npm run build` | `build/LICENSE.txt` matches root `LICENSE`; `build/THIRD_PARTY_LICENSES.txt` contains dependency notices. |
| Core and worker images | Keep installed license/NOTICE files, repository licenses, system copyright files and any corresponding-source distribution materials. |

See [docs site deploys](./docs-site-deploys.md) to build with all source repositories.
