---
title: Project map
description: Open epics across the fantasy-* repos with their progress and priority, generated from GitHub.
sidebar_position: 4
---

:::note

Generated from live GitHub state by `scripts/gen_project_map.py` (run it and commit the output whenever epics change -- this is a snapshot, not auto-refreshing).

:::

```mermaid
flowchart TD
    E3["Rumor & AI-signal driven roster automation<br/>42/44 done &middot; high"]
    E5["Core API architecture cleanup<br/>0/5 done &middot; low"]
    E6["Data ingestion & analytics<br/>10/11 done &middot; medium"]
    E10["Miscellaneous<br/>20/22 done &middot; unset"]
    E12["Incoming Trade Proposal Management<br/>24/25 done &middot; medium"]
    E73["UI consistency: bring all pages to the Trades redesign standard<br/>15/22 done &middot; medium"]
    E99["Documentation: web UI component library follow-ups<br/>0/9 done &middot; low"]
    E105["ESPN market signal: rank / start% / bench% on player cards and in scoring<br/>9/10 done &middot; medium"]
    E113["Live game status and player news<br/>27/28 done &middot; medium"]
    E7 -.->|relates to: fantasy-infra#76 queue launcher| E11
```

| Epic | Members | Priority |
|---|---|---|
| [Rumor & AI-signal driven roster automation](https://github.com/cvillarr23/fantasy-project/issues/3) | 42/44 | high |
| [Core API architecture cleanup](https://github.com/cvillarr23/fantasy-project/issues/5) | 0/5 | low |
| [Data ingestion & analytics](https://github.com/cvillarr23/fantasy-project/issues/6) | 10/11 | medium |
| [Miscellaneous](https://github.com/cvillarr23/fantasy-project/issues/10) | 20/22 | unset |
| [Incoming Trade Proposal Management](https://github.com/cvillarr23/fantasy-project/issues/12) | 24/25 | medium |
| [UI consistency: bring all pages to the Trades redesign standard](https://github.com/cvillarr23/fantasy-project/issues/73) | 15/22 | medium |
| [Documentation: web UI component library follow-ups](https://github.com/cvillarr23/fantasy-project/issues/99) | 0/9 | low |
| [ESPN market signal: rank / start% / bench% on player cards and in scoring](https://github.com/cvillarr23/fantasy-project/issues/105) | 9/10 | medium |
| [Live game status and player news](https://github.com/cvillarr23/fantasy-project/issues/113) | 27/28 | medium |

Cross-epic dependencies are wired via native GitHub `blocked-by`, not shown in the diagram above except where noted -- query them directly:
```
gh api graphql -f query='{ repository(owner:"cvillarr23",name:"fantasy-project"){ issue(number:N){ blockedBy(first:10){ nodes { number title repository { name } } } } } }'
```
