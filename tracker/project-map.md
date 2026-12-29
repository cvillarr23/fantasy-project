# Project map

> Generated from live GitHub state by `scripts/gen_project_map.py` (run it and commit the output whenever epics change -- this is a snapshot, not auto-refreshing).

```mermaid
flowchart TD
    E10["Miscellaneous<br/>20/21 done &middot; unset"]
    E99["Documentation: web UI component library follow-ups<br/>5/9 done &middot; low"]
    E113["Live game status and player news<br/>27/29 done &middot; medium"]
    E128["Draft Day 2027<br/>0/2 done &middot; low"]
    E130["2027 season readiness<br/>0/4 done &middot; low"]
    E133["Demo website<br/>0/0 done &middot; medium"]
    E146["Ops, CI and config hygiene<br/>2/9 done &middot; medium"]
    E147["Data layer migration to SQLModel + Alembic<br/>0/1 done &middot; low"]
    E7 -.->|relates to: fantasy-infra#76 queue launcher| E11
```

| Epic | Members | Priority |
|---|---|---|
| [Miscellaneous](https://github.com/cvillarr23/fantasy-project/issues/10) | 20/21 | unset |
| [Documentation: web UI component library follow-ups](https://github.com/cvillarr23/fantasy-project/issues/99) | 5/9 | low |
| [Live game status and player news](https://github.com/cvillarr23/fantasy-project/issues/113) | 27/29 | medium |
| [Draft Day 2027](https://github.com/cvillarr23/fantasy-project/issues/128) | 0/2 | low |
| [2027 season readiness](https://github.com/cvillarr23/fantasy-project/issues/130) | 0/4 | low |
| [Demo website](https://github.com/cvillarr23/fantasy-project/issues/133) | 0/0 | medium |
| [Ops, CI and config hygiene](https://github.com/cvillarr23/fantasy-project/issues/146) | 2/9 | medium |
| [Data layer migration to SQLModel + Alembic](https://github.com/cvillarr23/fantasy-project/issues/147) | 0/1 | low |

Cross-epic dependencies are wired via native GitHub `blocked-by`, not shown in the diagram above except where noted -- query them directly:
```
gh api graphql -f query='{ repository(owner:"cvillarr23",name:"fantasy-project"){ issue(number:N){ blockedBy(first:10){ nodes { number title repository { name } } } } } }'
```
