---
title: Repositories
description: The four source repositories and the docs section each one publishes on this site.
sidebar_position: 1
---

Each source repository publishes its own docs section on this site. Pages that span repositories, such as the architecture, flows, integrations and installation, are in the other sections of this site.

| Section | Repository | Covers |
|---|---|---|
| [Core pipeline](/core/) | [fantasy-core-pipeline](https://github.com/cvillarr23/fantasy-core-pipeline) | The FastAPI service, ingestion, scoring and optimization, and the queues it publishes to the worker. |
| [Browser worker](/worker/) | [fantasy-browser-worker](https://github.com/cvillarr23/fantasy-browser-worker) | The bots that consume core's queues and read from and write to ESPN. |
| [Web UI](/ui/) | [fantasy-web-ui](https://github.com/cvillarr23/fantasy-web-ui) | The React web UI: user guide, developer guide and component library. |
| [Infrastructure](/infra/) | [fantasy-infra](https://github.com/cvillarr23/fantasy-infra) | The Helm chart, job catalog, secrets and operations runbooks. |

The navbar's **Core**, **Worker**, **UI** and **Infra** links open the same sections.
