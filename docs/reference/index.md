---
title: Reference
description: Look up settings, environment variables, queue messages, API endpoints and UI components.
sidebar_position: 1
---

Use these pages to look something up. Each one is generated from the code or specs on every site build.

| Page | Look up | Generated from |
|---|---|---|
| [Configuration](./configuration.mdx) | League settings and every environment variable, with defaults and which ones are secrets | This repo's `docs/reference/env-vars.yaml`, checked against the source repos |
| [Queue contract explorer](./queues.mdx) | RabbitMQ message schemas and examples | Core's `docs/asyncapi.yaml` |
| [Core API explorer](/core/api) | Every HTTP endpoint, with parameters, schemas and code samples | Core's `docs/openapi.json` |
| [Component library](pathname:///ui/components/) | The web UI's components and their states | The web UI's Storybook build |

## Related

- [Core API reference](/core/api-reference): which endpoints need an `X-API-Key` and which queues they publish to.
- [Message contracts](/worker/message-contracts): which worker bot consumes each queue.
