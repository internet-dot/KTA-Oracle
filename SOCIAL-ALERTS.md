# KTA Oracle — Social Alerts

> Live $KTA market intelligence delivered to your Discord, Telegram, Slack, or X/Twitter — automatically, on your schedule.

🌐 **[View the full product page → kta-oracle.vercel.app/alerts](https://kta-oracle.vercel.app/alerts)**

---

## Overview

The oracle monitors the $KTA price every 15 minutes. When a move of **±5% or more** is detected, or a whale transaction is spotted, an alert is sent to every registered subscriber — on their chosen platform and frequency.

Every alert includes:

- Current price in your chosen currency (USD, EUR, GBP, and more)
- Percentage change since the last alert
- 24h trend and market cap
- Multi-sentence analyst reasoning — what the move means, practical payment advice
- A footer showing your trial count or a clean footer for lifetime subscribers

---

## Platforms

| Platform | Alert format |
|----------|-------------|
| **Discord** | Rich colour-coded embed — green on up, red on down, full reasoning in description |
| **Telegram** | Clean markdown — no character limit, full analyst note every time |
| **Slack** | Webhook-based text alert — clean layout, great for teams |
| **X / Twitter** | Compressed tweet — skipped entirely if it can't fit 280 chars cleanly |

---

## Alert frequency

| Interval | Mode | When it fires |
|----------|------|--------------|
| `15min` | Event | Only on ±5% price moves |
| `1h` | Event | Only on ±5% moves, max once per hour |
| `4h` | Event | Only on ±5% moves, max once per 4 hours |
| `12h` | Digest | Always fires — summary every 12 hours |
| `1d` | Digest | Always fires — one summary per day |

**Event** intervals keep noise low — you only hear when something moves.  
**Digest** intervals always fire on schedule, even on quiet days.

---

## Pricing

| Plan | Cost | Alerts |
|------|------|--------|
| Trial | Free | 100 alerts |
| Lifetime | 50 KTA (one-time) | Unlimited, forever — no renewals |

When your 100 trial alerts are used up, a notification is sent to your channel with upgrade instructions. Alerts resume automatically once your payment is verified on-chain.

**Bonus:** The same 50 KTA payment also activates Oracle API Starter tier.

---

## What alerts look like

### Discord — price alert (trial subscriber)

```
📈 KTA Price Alert — +5.3%

$KTA up 5.3% — steady, nothing unusual. 24h: +5.3%.
Rate is within normal range. Predictable for treasury,
payroll, and scheduled payments.

Price       $0.0089
Move        +5.3%
24h Change  +5.30%
Market Cap  $17.1M

🔗 kta-oracle.vercel.app/onboard
KTA Oracle Agent · Trial 12/100
```

### Discord — price alert (lifetime subscriber)

```
📈 KTA Price Alert — +5.3%

$KTA up 5.3% — steady, nothing unusual. 24h: +5.3%.
Rate is within normal range. Predictable for treasury,
payroll, and scheduled payments.

Price       $0.0089
Move        +5.3%
24h Change  +5.30%
Market Cap  $17.1M

🔗 keeta.com
KTA Oracle Agent
```

### Discord — whale alert

```
🐋 Whale Alert — Keeta Network

Amount   42,500,000 KTA
USD      ~$382,500
Type     institutional

Settled in 0.4s on Keeta Network.

🔗 kta-oracle.vercel.app/onboard
KTA Oracle Agent · Trial 14/100
```

### X / Twitter (compressed to 280 chars)

```
📈 $KTA +5.3% since last alert. 24h: +5.3%. $0.0089
Steady move. Rate within normal range — treasury and
payroll unaffected.

kta-oracle.vercel.app/onboard
KTA Oracle Agent · Trial 12/100
```

---

## How to register

### Step 1 — Get your platform credentials

| Platform | What to do |
|----------|-----------|
| Discord | Channel Settings → Integrations → Webhooks → New Webhook → Copy URL |
| Telegram | Message @BotFather → `/newbot` → copy token. Add bot to your channel, then get the Chat ID |
| Slack | api.slack.com → Your Apps → Incoming Webhooks → Activate → Copy URL |
| X / Twitter | developer.x.com → Your App → Keys and Tokens → generate Access Token & Secret |

### Step 2 — Register

```http
POST https://kta-oracle.vercel.app/api/alerts/register
Content-Type: application/json
```

**Discord:**
```json
{
  "wallet":         "keeta_your_wallet...",
  "platform":       "discord",
  "discordWebhook": "https://discord.com/api/webhooks/...",
  "frequency":      "1h",
  "currency":       "USD"
}
```

**Telegram:**
```json
{
  "wallet":           "keeta_your_wallet...",
  "platform":         "telegram",
  "telegramBotToken": "123456:ABC-...",
  "telegramChatId":   "-1001234567890",
  "frequency":        "4h",
  "currency":         "EUR"
}
```

**Slack:**
```json
{
  "wallet":       "keeta_your_wallet...",
  "platform":     "slack",
  "slackWebhook": "https://hooks.slack.com/services/...",
  "frequency":    "12h",
  "currency":     "GBP"
}
```

**X / Twitter:**
```json
{
  "wallet":       "keeta_your_wallet...",
  "platform":     "twitter",
  "apiKey":       "...",
  "apiSecret":    "...",
  "accessToken":  "...",
  "accessSecret": "...",
  "frequency":    "1d"
}
```

`frequency` options: `15min` · `1h` · `4h` · `12h` · `1d` (default: `15min`)  
`currency` options: `USD` · `EUR` · `GBP` · any supported currency code (default: `USD`)

### Step 3 — Done

Alerts start on the next cron cycle — within 15 minutes.

---

## Upgrading to lifetime access

1. Send **50 KTA** to the oracle wallet from your **registered wallet address**
   *(wallet address shown at [kta-oracle.vercel.app/donate](https://kta-oracle.vercel.app/donate))*

2. Call the upgrade endpoint:

```http
POST https://kta-oracle.vercel.app/api/alerts/upgrade
Content-Type: application/json

{ "wallet": "keeta_your_wallet..." }
```

3. The oracle verifies your payment on the Keeta chain (~0.4 seconds). Alerts resume on the next cycle.

> Payment must come **from your registered wallet address**. Sending from a different wallet will not be detected.

---

## Changing your settings

Re-register with the same wallet and updated values. Your trial count and paid status are preserved.

```http
POST https://kta-oracle.vercel.app/api/alerts/register
Content-Type: application/json

{
  "wallet":    "keeta_your_wallet...",
  "platform":  "discord",
  "webhook":   "https://discord.com/api/webhooks/new...",
  "frequency": "1d",
  "currency":  "EUR"
}
```

---

## FAQ

**Do I need a Keeta wallet for the free trial?**  
Yes — your wallet address is your subscriber identity and is required to upgrade later. Get one free at [wallet.keeta.com](https://wallet.keeta.com).

**Can I register on multiple platforms?**  
One subscription per wallet. For alerts on both Discord and Telegram, register with two different wallet addresses.

**When does lifetime access activate?**  
Within minutes of your transaction — the oracle checks the chain automatically. No action required after sending.

**Can I use this for my community Discord or Telegram channel?**  
Yes — that is exactly what it is designed for. One webhook, all your community members see the alerts.

**Does this affect my oracle API subscription?**  
No. Social alerts are a separate product. Your MCP/API access tier is independent.

---

*Powered by KTA Oracle — the payment brain for AI agents.*  
*[kta-oracle.vercel.app](https://kta-oracle.vercel.app)*
