---
title: Secret store
description: How credentials reach the workloads as Kubernetes Secrets, either created by you or filled from your secret store by External Secrets Operator.
sidebar_position: 7
---

Every workload reads its credentials from Kubernetes Secrets as environment variables or mounted files. No credential is committed to Git. The chart supports two ways to create those Secrets, set by `secrets.provider`. The [infra Secrets runbook](/infra/secrets) covers verification and rotation.

```mermaid
flowchart LR
    op[You] -->|kubectl create secret| ks[Kubernetes Secrets]
    op -->|write values| store[("<secret-store>")]
    store -->|read-only access| eso[External Secrets<br/>Operator]
    git[ExternalSecrets<br/>rendered by the chart] --> eso
    eso -->|refreshes hourly| ks
    ks -->|env vars and files| pods[API, Jobs, worker, proxies]
```

## Which provider do I use?

| `secrets.provider` | You do | The chart does |
|---|---|---|
| `existing` (default) | Create each Secret with `kubectl`. See [Self-host on Kubernetes](/installation/kubernetes#2-create-the-secrets). | References the Secrets by name. |
| `externalSecrets` | Install External Secrets Operator, write each value to `<secret-store>`, and set `secrets.externalSecrets.storeRef` and one path per Secret under `secrets.externalSecrets.remoteKeys`. | Renders one `ExternalSecret` per non-empty path. External Secrets Operator writes the Kubernetes Secret. |

With `externalSecrets`, each `ExternalSecret` refreshes every hour (`secrets.externalSecrets.refreshInterval`, default `1h`). A few Secrets are composed by templates, such as the broker connection URL. The [chart README](https://github.com/cvillarr23/fantasy-infra/blob/main/charts/fantasy/README.md#secrets) lists every Secret name, key and store property.

## Which secrets exist?

| Category | Used by |
|---|---|
| ESPN session cookies, league and team IDs | Core API and ingestion, browser worker, session healthcheck |
| Database credentials, read-write and read-only | Postgres, API, job launcher, launcher jobs, worker, Grafana datasource |
| RabbitMQ credentials | Broker, API, job launcher, launcher jobs, worker, KEDA |
| LLM provider keys | Core API (chat), rumor digest and trade scan jobs |
| Trigger API key | API, web UI, scheduled action callers |
| OAuth proxy credentials | oauth2-proxy |
| ntfy token (optional) | Browser worker |
| Registry pull and Git write-back credentials (optional) | Private image pulls, Argo CD Image Updater |

The ESPN cookies are your own session credentials. See [ESPN Fantasy](./espn.md#how-does-authentication-work).

## How does refresh work?

- **Running pods.** Environment variables are read at container start. Restart a long-lived pod to pick up a change. Launcher jobs and worker Jobs pick it up on their next run.
- **Store changes.** With `externalSecrets`, a changed value reaches the Kubernetes Secret within the refresh interval.
- **ESPN cookies.** Renewal is manual because ESPN's login can't be automated. The Monday healthcheck warns when they've expired, but they can expire mid-week. Refresh them before a draft.

## What fails when the secret store does?

| Situation | Effect |
|---|---|
| The store is unreachable | Existing Kubernetes Secrets keep working. Rotations and new secrets don't land until it's back. |
| External Secrets Operator can't authenticate | Same, and the `ExternalSecret` reports a sync error. |
| A source key is missing | The target Secret is never created, and pods that need it can't start. |
| A credential changed but behavior didn't | A running pod still holds the old value. Restart it. |

## Related

- [Architecture](../overview/architecture.md#how-is-it-deployed)
- [Secrets runbook](/infra/secrets)
- [No secrets in docs](/contributing/docs-style-guide#no-secrets-or-personal-data)
