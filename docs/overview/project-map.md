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
    E5["Core API architecture cleanup<br/>0/5 done &middot; low"]
    E10["Miscellaneous<br/>20/21 done &middot; unset"]
    E99["Documentation: web UI component library follow-ups<br/>0/9 done &middot; low"]
    E105["ESPN market signal: rank / start% / bench% on player cards and in scoring<br/>9/10 done &middot; medium"]
    E113["Live game status and player news<br/>27/28 done &middot; medium"]
    E128["Draft Day 2027<br/>0/2 done &middot; low"]
    E130["2027 season readiness<br/>0/4 done &middot; low"]
    E132["Professional external documentation<br/>5/6 done &middot; medium"]
    E133["Demo website<br/>0/0 done &middot; medium"]
    E134["Portfolio page<br/>5/5 done &middot; medium"]
    E7 -.->|relates to: fantasy-infra#76 queue launcher| E11
```

| Epic | Members | Priority |
|---|---|---|
| [Core API architecture cleanup](https://github.com/cvillarr23/fantasy-project/issues/5) | 0/5 | low |
| [Miscellaneous](https://github.com/cvillarr23/fantasy-project/issues/10) | 20/21 | unset |
| [Documentation: web UI component library follow-ups](https://github.com/cvillarr23/fantasy-project/issues/99) | 0/9 | low |
| [ESPN market signal: rank / start% / bench% on player cards and in scoring](https://github.com/cvillarr23/fantasy-project/issues/105) | 9/10 | medium |
| [Live game status and player news](https://github.com/cvillarr23/fantasy-project/issues/113) | 27/28 | medium |
| [Draft Day 2027](https://github.com/cvillarr23/fantasy-project/issues/128) | 0/2 | low |
| [2027 season readiness](https://github.com/cvillarr23/fantasy-project/issues/130) | 0/4 | low |
| [Professional external documentation](https://github.com/cvillarr23/fantasy-project/issues/132) | 5/6 | medium |
| [Demo website](https://github.com/cvillarr23/fantasy-project/issues/133) | 0/0 | medium |
| [Portfolio page](https://github.com/cvillarr23/fantasy-project/issues/134) | 5/5 | medium |

Cross-epic dependencies are wired via native GitHub `blocked-by`, not shown in the diagram above except where noted -- query them directly:
```
gh api graphql -f query='{ repository(owner:"cvillarr23",name:"fantasy-project"){ issue(number:N){ blockedBy(first:10){ nodes { number title repository { name } } } } } }'
```
