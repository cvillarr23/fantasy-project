---
title: Architecture
description: How the four fantasy-* services, their shared stores, the RabbitMQ queues and the deployment pipeline fit together.
sidebar_position: 1
---

The system decides roster moves in one service and carries them out against ESPN in another. Between them sit a RabbitMQ bus and Postgres, which records each action and its outcome. Use this page to find which component owns a step. Use [End-to-end flows](./flows/index.md) to follow one action through the system, and [Job launcher](./job-launcher.md) for how jobs start.

:::tip[The short version]
- **Core decides and publishes.** `fantasy-core-pipeline` is the only service that publishes ESPN actions to RabbitMQ.
- **The worker acts and verifies.** `fantasy-browser-worker` consumes queues, writes to ESPN, then re-reads ESPN to confirm the change.
- **A person approves every trade.** No trade offer or response reaches ESPN without a human approving the exact terms. See the [Safety model](./safety-model.md).
:::

## What are the components?

```mermaid
flowchart LR
    user([You]) -->|HTTPS| proxy[oauth2-proxy]
    proxy --> ui["web-ui<br/>(nginx + React)"]
    ui -->|"/v1/* + X-API-Key"| api["core-pipeline<br/>FastAPI"]
    launcher["Job launcher"] -->|"solvers, ingestion,<br/>/v1/trigger/*"| api
    ui -->|"/v1/jobs/*"| api
    launcher <-->|"job_runs, job_events"| mq
    catalog[/"Job catalog"/] --> launcher
    launcher -->|"creates k8s Jobs,<br/>writes run_log"| pg
    api <--> pg[("Postgres")]
    api <--> redis[("Redis")]
    api -->|"lineup_updates, waiver_actions,<br/>draft_targets, trade_*"| mq[("RabbitMQ")]
    mq -->|queue length| keda["KEDA<br/>ScaledJob"]
    keda -->|one Job per message| worker["browser-worker<br/>bots"]
    worker -->|"REST, Playwright,<br/>WebSocket"| espn(["ESPN"])
    worker --> pg
    worker <-->|draft feed| redis
```

| Component | Repo | Role |
|---|---|---|
| Web UI | `fantasy-web-ui` | React console for lineups, the live matchup, waivers, trades, the inbox, activity and draft day. nginx serves it and proxies `/v1/*` to core. |
| oauth2-proxy | `fantasy-infra` | Signs you in before any UI page or API call. The API itself doesn't check user identity. See [Authentication](/ui/auth). |
| Core API | `fantasy-core-pipeline` | FastAPI control plane. It reads data for the UI, scores trades, records actions and publishes them to RabbitMQ. See the [API reference](/core/api-reference). |
| Ingestion and solvers | `fantasy-core-pipeline` | Python modules the job launcher runs as Kubernetes Jobs. They sync players, projections and scores, compute VORP, and pick lineups and waiver claims. See [Decision pipelines](/core/decision-pipelines). |
| Job launcher | `fantasy-core-pipeline` | One process, `python -m src.launcher`, that turns schedules, chains, events and on-demand requests into Kubernetes Jobs and records each in `run_log`. The catalog of jobs lives in `fantasy-infra`. See [Job launcher](./job-launcher.md). |
| Browser worker | `fantasy-browser-worker` | Node.js bots that act on ESPN through its REST API, a Playwright browser or the draft-room WebSocket. See [Browser worker](/worker/). |
| LLM chain | `fantasy-browser-worker` | Groq, then Gemini, then a self-hosted Ollama. The chain writes trade pitches and rumor digests, and drafts trade packages only when the scored candidate set is unavailable. LLM output never reaches ESPN without human approval. |
| Infrastructure | `fantasy-infra` | The Helm chart that installs every service and store, plus the job catalog, dashboards and alerts. See [Self-host on Kubernetes](../installation/kubernetes.md). |

## Where is state kept?

| Store | Holds | Main writers |
|---|---|---|
| Postgres (TimescaleDB) | Players, projections, `weekly_stats` VORP, `league_rosters`, `draft_picks`, rumor signals | Core ingestion |
| Postgres: activity tables | `activity_actions`, `activity_outbox`, `activity_events`: each queued action, its pending message and its timeline | Core API, worker |
| Postgres: run tables | `run_log` (one row per job run), `job_overrides` (pauses), `launcher_heartbeat` | Launcher, jobs |
| Postgres: audit tables | `bot_decisions` (why core published) and `execution_log` (what the worker did, the outcome of each scheduled Python job, trade inbox rows, trade claims) | Core API, worker |
| Redis | Draft-day pick stream, draft board, per-pick pause flags, draft-sync health; the `live:*` snapshot of this week's games | Draft sync, draft listener, live poller, core API |
| RabbitMQ | Durable work queues, one per action type, plus `job_runs` (run commands) and the `job_events` topic | Core publishes, worker consumes. The launcher consumes `job_runs` and `job_events`. |

Grafana reads Postgres through a read-only `grafana_reader` role, never the read-write `bot_admin` role. Table definitions are in the [Data model](/core/data-model).

## Which queues connect core and the worker?

| Queue | Published by | Consumed by | Flow |
|---|---|---|---|
| `lineup_updates` | `POST /v1/trigger/lineup` | Lineup bot | [Lineup](./flows/lineup.md) |
| `waiver_actions` | `POST /v1/trigger/waiver`; player sync injury alerts | Waiver sniper | [Waivers](./flows/waivers.md) |
| `draft_targets` | `POST /v1/trigger/draft-pick` | Draft clicker | [Draft day](./flows/draft-day.md) |
| `trade_submissions` | `POST /v1/trade/offers/{offer_key}/approve` | Trade builder | [Outgoing trades](./flows/outgoing-trades.md) |
| `trade_responses` | `POST /v1/trade/incoming/{id}/decision` | Trade response | [Incoming trades](./flows/incoming-trades.md) |
| `trade_negotiations` | `POST /v1/trade/incoming/{id}/counter` | Trade negotiation | [Incoming trades](./flows/incoming-trades.md) |
| `trade_evaluations`, `trade_proposals`, `llm_requests` | No scheduled producer, or the worker itself | Trade bot, async LLM | Not part of a scheduled flow |
| `job_runs` | Job API, launcher scheduler | Launcher | [Job launcher](./job-launcher.md) |

`job_events` is a topic exchange for facts such as `rumor.signal_created`; the launcher subscribes. Injury alerts from `sync_players` stay direct work items on `waiver_actions` and skip the launcher.

The broker pre-declares `lineup_updates`, `waiver_actions` and `draft_targets` with dead-letter queues. Field-level contracts are in [Queue publishing](/core/queue-publishing) and [Message contracts](/worker/message-contracts).

:::warning[Player ids come from two namespaces]
`players.player_id` is Sleeper's id. ESPN ids are a separate, numerically overlapping namespace, crosswalked through `players.espn_id`. Every message bound for ESPN carries ESPN ids, and core rejects a Sleeper id with a 422. The trade evaluation and negotiation queues are the exception: they carry core's internal ids.
:::

## How does a queued message become a running bot?

The worker is not a long-running service. KEDA watches each queue's length and starts one Kubernetes Job per waiting message, up to `worker.maxReplicaCount` at once (3 by default). Each Job runs `src/index.js`, takes one message at a time and exits after `worker.idleExitSeconds` with no message (45 by default). The chart's draft-day values keep one worker warm.

Details, including acknowledgement and retry rules, are in [How bots run](/worker/how-bots-run).

## What starts a job?

The launcher starts every job. The Tuesday jobs form the `tuesday-weekly` chain: ingest, score, refresh VORP, then optimize the lineup and waivers. Each step waits on its predecessor, or starts at its latest time.

| Trigger | Example |
|---|---|
| Schedule | `rumor-syncer` every 30 minutes |
| Chain step | `lineup-optimizer` after `projections-refresh` |
| Event | `rumor.signal_created` starts `rumor-action-trigger` |
| Kickoff | `live-games` starts 20 minutes before each NFL kickoff |
| You | The Jobs page, `python -m src.cli jobs run`, or an MCP tool |

The generated [schedule inventory](/infra/schedules) lists every job, schedule and chain. [Job launcher](./job-launcher.md) defines the terms.

## How does live game data reach the UI?

`live-games` is a service job in the catalog. Its `kickoffs` block makes the launcher start it a set lead time before each regular-season kickoff, read from the nflverse schedule. If the schedule is unreadable, or a game has no time yet, it starts every 30 minutes instead. The poller, `src/ingestion/live_games.py`, exits when no game is under way or about to start.

```mermaid
flowchart LR
    espn(["ESPN<br/>scoreboard, plays, league"]) --> poller["live-games<br/>service job"]
    poller -->|"live:* keys"| redis[("Redis")]
    redis --> api["core-pipeline<br/>live API"]
    api -->|"/v1/matchup/*, /v1/live/players"| ui["web-ui"]
    api -.->|"live:last_viewed"| redis
```

- **The poller writes Redis, never Postgres.** Each tick it stores per-game, per-player and play-by-play keys with a 6 hour TTL. Fantasy points come from ESPN's own league payload and are never recomputed.
- **The API only reads Redis.** `GET /v1/matchup/feed` returns plays and news for both sides' players. `GET /v1/matchup/games/{event_id}` returns one game's header, each side's points and its plays. `GET /v1/live/players` and the matchup and player summaries carry a `live` block. With no poller running, readers show no live data rather than an error.
- **Viewers speed the poller up.** Serving live data sets `live:last_viewed`. While it is under 5 minutes old the poller ticks every 30 seconds, otherwise every 180.
- **Scoring explains the points.** `GET /v1/scoring/rules` turns the league's `scoring_settings` into plain-English rules. A breakdown on the live pages itemizes ESPN's own applied points per stat (`src/espn_scoring.py`).
- **News is display-only.** `sync_rumors` stores ESPN and Bluesky items in `raw_signals`. `GET /v1/news` merges and de-duplicates them with the other sources. These two sources never feed the worker's rumor digest or any roster move.

The web UI shows this data in four places:

| Where | What it shows |
|---|---|
| Lineup and Matchup player cards | A live line under the player: clock, score and field position during a game, or kickoff time before it |
| Matchup | A live feed of plays and news beside a games panel of per-game tiles |
| Game details (`/matchup/game/:eventId`) | One game's score, each side's starters' points and its plays |
| Scoring guide (`/scoring`) | The league's rules and a worked example from this week's matchup |

Clicking a player on Lineup or Matchup opens a popover with Summary, News and Stats tabs. It links to Game details and the Scoring guide.

## How is it deployed?

```mermaid
flowchart LR
    ci[Service repo CI] -->|images| reg[(Container registry)]
    reg --> helm["fantasy-infra<br/>Helm chart"]
    values[/Your values file/] --> helm
    store[(<secret-store>)] -.->|"External Secrets<br/>(optional)"| k8s
    helm -->|"helm install,<br/>or a GitOps tool"| k8s[Kubernetes]
```

| Step | Detail |
|---|---|
| Images | Each service repo's CI publishes a container image for core, the worker and the UI. Pin `images.*.digest` in your values for repeatable installs. |
| Chart | `helm install` renders every service, store, the job launcher and its catalog into one namespace. A GitOps tool such as Argo CD can sync the same chart. |
| Secrets | With `secrets.provider: existing`, you create the Kubernetes Secrets yourself. With `secrets.provider: externalSecrets`, External Secrets Operator fills them from `<secret-store>`. No credential is committed. |
| Launched Jobs | The launcher starts every job, including the draft listener and room connector, from the same pinned `CORE_IMAGE` and `WORKER_IMAGE`. |
| Draft day | Add `values-draft-day.yaml` after your values file for CPU and memory headroom and a warm worker. |

A configuration change, such as turning on `AUTO_PUBLISH_IR_MOVES`, is a change to your values file. See [Unattended IR publication](/infra/auto-publish-ir-moves) and [Self-host on Kubernetes](../installation/kubernetes.md).

## How do I see what happened?

| Signal | Where | Use it to |
|---|---|---|
| Traces | OpenTelemetry to Tempo. Queue messages carry a `traceparent`, so a worker span joins the API's trace. | Follow one action across core and the worker. |
| Logs | Loki. Worker lines carry `trackingId` and `trace_id`. | Read a bot run. See [Telemetry](/worker/telemetry). |
| Dashboards | Grafana, provisioned from `fantasy-infra` ConfigMaps: bot decisions, execution log, draft pipeline, job runs, traces | Watch the system at a glance. |
| Alerts | Grafana alert rules on `run_log` and the launcher heartbeat, plus rumor-action outcomes | Get told when a job fails or the launcher stops. See [Job alerts](/infra/cronjob-alerts). |
| Activity | `GET /v1/activity/actions` and the UI's Activity page | Check whether an action was delivered and verified. See [Activity submissions](/core/activity-api). |

`tracking_id` is the human-facing id for one action. Look it up in Activity, then search Loki for it.

## Limitations

- ESPN's endpoints, page selectors and draft WebSocket are unofficial and can change without notice. Bots fail closed, so a change stops the affected action until the worker is updated. See [ESPN reverse-engineering](/worker/espn-reverse-engineering).
- Every ESPN write needs valid `espn_s2` and `SWID` cookies, and they expire. The weekly `espn-session-healthcheck` job warns you first; [refresh the cookies](/worker/bots/session-health) when it fails.
- Only `/v1/trigger/*` and the trade inbox writes check `X-API-Key`. Other write routes, including outgoing trade approval, rely on oauth2-proxy and the cluster network, so don't expose the API Service outside the cluster.
- The draft endpoints read Jobs, pods and pod logs through the Kubernetes API. A slow control plane slows those endpoints, and the UI times out its calls to them.

## Related

- [End-to-end flows](./flows/index.md)
- [Job launcher](./job-launcher.md)
- [Safety model](./safety-model.md)
- [Decision pipelines](/core/decision-pipelines)
- [How bots run](/worker/how-bots-run)
- [fantasy-infra README](https://github.com/cvillarr23/fantasy-infra#readme)
