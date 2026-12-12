---
title: ntfy phone notifications
description: How the browser worker pushes failures and trades that need you to an ntfy server, and how a tap opens the right page of the web UI.
sidebar_position: 8
---

The browser worker sends phone push notifications through an [ntfy](https://docs.ntfy.sh) server that you run or subscribe to. It sends them only for things that need you: a failed run, an expired ESPN session, or a trade to review. Each push is a short summary. Tapping it opens the matching page of the web UI, and you approve anything there.

```mermaid
flowchart LR
    worker[browser-worker] -->|"POST, bearer token<br/>(best-effort)"| ntfy["ntfy server<br/>ntfy.&lt;your-domain&gt;"]
    worker <-->|dedupe keys| redis[(Redis)]
    ntfy -->|persistent connection| phone[ntfy Android app]
    phone -->|tap opens| ui["web UI<br/>fantasy.&lt;your-domain&gt;"]
    ui -->|approve| core[core-pipeline]
```

## Which events send a push?

| Event | Sent when | Priority | Tap opens |
|---|---|---|---|
| Bot run failed | Any instrumented bot run ends in failure | High | `/activity/runs/<run id>` |
| ESPN session expired | The session healthcheck fails (replaces the generic failure push) | Urgent, bypasses Do Not Disturb | `/settings` |
| Trade ready for approval | A proposal or counter-offer is staged as `awaiting_approval` | High | `/trades?offer=<offer key>` |
| New incoming trade offer | The trade inbox refresh stores an offer for the first time | High | `/inbox?offer=<ESPN transaction id>` |

A deep-linked page scrolls to the matching card and outlines it. If the card isn't there (already handled, hidden or expired), the page shows its normal list.

## How do I turn it on?

| Setting | Chart value | Worker variable |
|---|---|---|
| ntfy server root, such as `https://ntfy.<your-domain>` | `notify.ntfyUrl` | `NTFY_URL` |
| Topic, default `fantasy` | `notify.topic` | `NTFY_TOPIC` |
| Base URL for the push links, such as `https://fantasy.<your-domain>` | `notify.webUiBaseUrl` | `WEB_UI_BASE_URL` |
| Access token with write access to the topic | `ntfy-credentials` Secret, key `NTFY_TOKEN` | `NTFY_TOKEN` |

With `NTFY_URL` or `NTFY_TOKEN` unset, nothing is sent. The full variable list is in the worker's [notifications page](/worker/notifications).

## How do I set up my phone?

:::info[Prerequisites]
- An Android phone with the ntfy app from Google Play or F-Droid.
- A read-only ntfy user for the phone, created on your server, and its password.
:::

1. Open ntfy, then go to **Settings → Manage users → Add user**. Enter the service URL `https://ntfy.<your-domain>`, the phone user's name and its password, then save.
2. On the main screen, tap **+** to subscribe. Enter the topic, `fantasy` by default.
3. Check **Use another server** and enter `https://ntfy.<your-domain>`.
4. Check **Instant delivery**, then tap **Subscribe**. Without it, Android only polls a self-hosted server periodically, so pushes can arrive many minutes late.
5. When Android asks, allow notifications and let ntfy ignore battery optimization. Instant delivery holds one connection open in the background, and battery savers kill it.
6. Optional: to let urgent pushes (an expired ESPN session) through Do Not Disturb, open the ntfy app's notification settings in Android and allow the highest-priority channel to override Do Not Disturb.

**Verify:** send a test push with the worker's token, and check that it arrives on the phone.

```bash
curl -H "Authorization: Bearer <write-token>" -H "Title: Test" \
  -d "Phone setup works." https://ntfy.<your-domain>/fantasy
```

| Problem | Fix |
|---|---|
| "Unauthorized" when subscribing | The user from step 1 is missing, or its URL doesn't match the subscription's server exactly. |
| Pushes arrive late or in bursts | Instant delivery is off, or battery optimization is stopping ntfy. Redo steps 4 and 5. |
| Tapping a push shows a sign-in page | The web UI asks you to sign in the first time on a new browser. Sign in once in the phone's browser. |

## How is it secured?

- **Server:** configure ntfy to deny anonymous reads and writes, so only known users and tokens can use the topic.
- **Tokens:** the phone uses a read-only user. The worker uses a write-only token from the `ntfy-credentials` Secret.
- **Approvals:** a push carries only links, never an action. Approving still goes through the web UI, behind its sign-in.

## What happens when something fails?

| Situation | Effect |
|---|---|
| ntfy is down or rejects the push | The worker logs a warning and carries on. Sending never fails a bot. |
| `NTFY_URL` or `NTFY_TOKEN` is unset | Nothing is sent. This is the default for local runs. |
| A bot keeps failing with the same error | One push per bot and error per hour. Each offer is announced once per 24 hours. |
| Redis is unreachable | The push is sent anyway: a duplicate is better than a missed alert. |
| The phone's connection drops | ntfy replays its cached messages when the app reconnects. The cache duration is an ntfy server setting. |

## Related

- [Notifications](/worker/notifications): the worker's events, variables and repeat suppression.
- [Chart README](https://github.com/cvillarr23/fantasy-infra/blob/main/charts/fantasy/README.md): the `notify.*` values and the `ntfy-credentials` Secret.
- [Secret store](./secret-store.md): how the worker's token reaches the pod.
