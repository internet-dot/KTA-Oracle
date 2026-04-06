# KTA Oracle — Social Alerts

Live KTA market intelligence from the payment brain of the Keeta Network — delivered to where you already are.

---

## How it works

The oracle monitors KTA price every 15 minutes. When a move of ±5% or more is detected, or a whale transaction is spotted, an alert fires automatically and is delivered to every registered subscriber — on their chosen schedule.

Each alert includes:
- Current price and percentage change since last alert
- 24h trend and market cap
- **Multi-sentence analyst reasoning** — what the move means, practical payment recommendation
- Your trial count or clean footer if lifetime
- A link relevant to your status (onboard for trial, keeta.com for lifetime)

### Alert frequency — you choose

| Frequency | Mode | When it fires |
|-----------|------|--------------|
| Every 15 min | Event | Only on ±5% price moves |
| Every hour | Event | Only on ±5% moves, max once per hour |
| Every 4 hours | Event | Only on ±5% moves, max once per 4 hours |
| Every 12 hours | Digest | Sends regardless of price movement |
| Once a day | Digest | Daily summary — always fires, even on quiet days |

Short intervals keep noise low — you only hear from them when something actually moves. Digest modes send no matter what, so you always have a morning/evening check-in.

---

## What alerts look like

Subscriber alerts are clean, structured, and formatted per platform. They read like a professional data feed — not personal commentary.

**Trial subscriber (Discord — rich embed):**
```
📈 KTA Price Alert — +5.3%

$KTA up 5.3% — steady, nothing unusual. 24h: +5.3%. Rate is within
normal range. Predictable for treasury, payroll, and scheduled payments.

Price      $0.0089
Move       +5.3%
24h Change +5.3%
Market Cap $17.1M

🔗 kta-oracle.vercel.app/onboard
KTA Oracle Agent · Trial 12/100
```

**Lifetime subscriber (Discord — rich embed):**
```
📈 KTA Price Alert — +5.3%

$KTA up 5.3% — steady, nothing unusual. 24h: +5.3%. Rate is within
normal range. Predictable for treasury, payroll, and scheduled payments.

Price      $0.0089
Move       +5.3%
24h Change +5.3%
Market Cap $17.1M

🔗 keeta.com
KTA Oracle Agent
```

**Telegram / Slack** — same content, plain text. No embed, full analyst note included.

**X / Twitter** — compressed to fit 280 chars. First sentence of analyst note only. If it still won't fit, the note is dropped. If a minimal version can't fit 280 chars, the post is skipped entirely — nothing is ever truncated mid-sentence.

---

## Trial — 100 Free Alerts

New subscribers get **100 alerts for free**, no payment required.

- Register with your wallet address + platform credentials
- Alerts start immediately
- The footer tracks your usage: `Trial 1/100`, `Trial 2/100` ... `Trial 100/100`
- On your 100th alert, one final message is sent to your channel:

**Discord:**
```
⏳ Your KTA Oracle trial has ended

You've used all 100 free alerts.

Send 50 KTA once for lifetime access — no renewals, ever.

👉 Activate now → kta-oracle.vercel.app/donate
📖 How it works → kta-oracle.vercel.app/onboard

Alerts resume automatically once payment is detected on-chain.
```

**Telegram / Slack:**
```
⏳ Your 100 free KTA Oracle Agent are used up.

Send 50 $KTA once → lifetime access, no renewals.

👉 kta-oracle.vercel.app/donate
📖 kta-oracle.vercel.app/onboard

Alerts resume automatically after payment.
```

---

## Lifetime Access — 50 KTA (one-time)

| Plan | Cost | Alerts |
|------|------|--------|
| Trial | Free | 100 alerts |
| Lifetime | 50 KTA (one-time) | Unlimited, forever |

No monthly fees. No renewals. Pay once, receive alerts as long as the oracle runs.

---

## Supported Platforms

| Platform | What you provide | Alert style |
|----------|-----------------|-------------|
| **Discord** | Webhook URL from channel settings | Rich embed — colour-coded, fields, footer |
| **Telegram** | Bot token (from @BotFather) + Chat ID | Markdown text — clean and readable |
| **Slack** | Incoming webhook URL from your Slack app | Plain text with clean layout |
| **X / Twitter** | Your app credentials (API key, secret, tokens) | Tweet-length text — trimmed to 280 chars |

---

## Alert examples per platform

### Whale alert (Discord embed)

```
🐋 Whale Alert — Keeta Network

Amount   42,500,000 KTA
USD      ~$382,500
Type     institutional

Settled in 0.4s on Keeta Network.

🔗 kta-oracle.vercel.app/onboard
KTA Oracle Agent · Trial 14/100
```

### Whale alert (Telegram / Slack)

```
🐋 Whale Alert — Keeta Network

Amount   42,500,000 KTA
USD      ~$382,500
Type     institutional

Settled in 0.4s on Keeta Network.

🔗 kta-oracle.vercel.app/onboard

KTA Oracle Agent · Trial 14/100
```

### Whale alert (X / Twitter — compressed)

```
🐋 42,500,000 $KTA moved (~$382,500)
institutional · 0.4s settlement on Keeta

🔗 kta-oracle.vercel.app/onboard
KTA Oracle Agent · Trial 14/100
```

---

## How to register

> Public registration is coming soon. The steps below reflect the planned flow.
> Developer access: use `POST /api/alerts/dev-register` with your `x-dev-secret` header.

**Step 1 — Get your credentials**

| Platform | What to do |
|----------|-----------|
| Discord | Go to your channel → Edit Channel → Integrations → Webhooks → New Webhook → Copy URL |
| Telegram | Message @BotFather → `/newbot` → copy the token. Add the bot to your channel/group, then get the Chat ID |
| Slack | Go to api.slack.com → Your Apps → Incoming Webhooks → Add → Copy URL |
| X / Twitter | Create an app at developer.x.com → set Read + Write permissions → generate Access Token & Secret |

**Step 2 — Register**

```
POST /api/alerts/register
{
  "wallet":     "your_keeta_wallet",
  "platform":   "discord",
  "webhook":    "https://discord.com/api/webhooks/...",
  "frequency":  "1h"
}
```

`frequency` options: `"15min"` · `"1h"` · `"4h"` · `"12h"` · `"1d"` (default: `"15min"`)


For Telegram:
```json
{
  "wallet":            "your_keeta_wallet",
  "platform":          "telegram",
  "telegramBotToken":  "123456:ABC-...",
  "telegramChatId":    "-1001234567890"
}
```

For Slack:
```json
{
  "wallet":       "your_keeta_wallet",
  "platform":     "slack",
  "slackWebhook": "https://hooks.slack.com/services/..."
}
```

For X / Twitter:
```json
{
  "wallet":        "your_keeta_wallet",
  "platform":      "twitter",
  "apiKey":        "...",
  "apiSecret":     "...",
  "accessToken":   "...",
  "accessSecret":  "..."
}
```

**Step 3 — Done.** Alerts start on the next price check cycle (within 15 minutes).

**To upgrade to lifetime:**

1. Send **50 KTA** to the oracle wallet from your **registered wallet address** (shown at `kta-oracle.vercel.app/donate`)
2. Wait ~0.4 seconds for Keeta to confirm the transaction
3. Call the upgrade endpoint:
```
POST /api/alerts/upgrade
{ "wallet": "your_registered_keeta_wallet" }
```
4. Oracle verifies the payment on-chain — `paid: true` is set instantly. Alerts resume on the next cron cycle (within 15 minutes).

**Bonus:** The same 50 KTA payment also qualifies for Oracle API Starter tier. After upgrading social alerts, call `activate_subscription` with your wallet address to activate it.

> Payment must come FROM your registered wallet. Sending from a different wallet will not be detected.

---

## FAQ

**Do I need a Keeta wallet for the free trial?**
Yes — your wallet address is your subscriber identity. You need it to upgrade later too. Get one free at the Keeta Network site.

**Does this affect my oracle API subscription?**
No. Social alerts are a separate product. Your MCP/API access is independent.

**Can I register on multiple platforms?**
One subscription = one platform. If you want alerts on both Discord and Telegram, that would be two subscriptions.

**What if I want to change my webhook URL or frequency?**
Call `/api/alerts/register` again with the same wallet and updated values. The system detects your existing wallet and updates your record — your trial count and paid status carry over unchanged.

**When does lifetime access activate?**
The oracle checks the Keeta chain within minutes of your transaction. You don't need to do anything after sending.

**Can I run this on my own community Discord?**
Yes — that's exactly what it's designed for. One webhook, all your community members see the alerts.

---

*Powered by KTA Oracle — the payment brain for AI agents.*
*kta-oracle.vercel.app*
