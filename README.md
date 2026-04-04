# KTA-Oracle

> **Send money anywhere on earth in 0.4 seconds.**
> **No bank account. No approval. Just $KTA.**

[![Status](https://img.shields.io/badge/Status-Live-brightgreen)](https://kta-oracle.vercel.app)
[![Keeta](https://img.shields.io/badge/Keeta-11.2M_TPS-blue)](https://keeta.com)
[![Currencies](https://img.shields.io/badge/Currencies-55+-brightgreen)](https://kta-oracle.vercel.app/tools)
[![MCP](https://img.shields.io/badge/Protocol-Open_MCP-orange)](https://modelcontextprotocol.io)

---

## Try it free right now — no wallet needed

Open your browser and paste any of these:

```
https://kta-oracle.vercel.app/rate?currency=USD
https://kta-oracle.vercel.app/rate?currency=EUR
https://kta-oracle.vercel.app/rate?currency=SEK
https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd
https://kta-oracle.vercel.app/discover
https://kta-oracle.vercel.app/heartbeat
```

**SWIFT charges $1,050 to send $50,000. Keeta charges $75. Settles in 0.4 seconds.**

---

## Connect to your AI — free trial

### Claude (browser + mobile)

1. Go to [claude.ai](https://claude.ai) → Settings → Connectors
2. Click **Add custom connector**
3. Name: `KTA-Oracle`
4. URL: `https://kta-oracle.vercel.app/sse`
5. Click Add

Then ask Claude anything:
```
"What is KTA worth in SEK right now?"
"Compare sending $10,000 via SWIFT vs Keeta"
"How do I send money to Japan with the lowest fee?"
"What currencies does KTA-Oracle support?"
```

---

### ChatGPT (Custom GPT)

1. Go to [chat.openai.com](https://chat.openai.com) → Explore GPTs → Create
2. Click **Configure** → **Add Action**
3. Click **Import from URL**
4. Paste: `https://kta-oracle.vercel.app/openapi.json`
5. Save and test

Ask your GPT:
```
"Get me the live KTA to EUR rate"
"Show me how much SWIFT vs Keeta costs for $25,000"
"What is the best time to convert KTA to JPY?"
```

---

### Gemini / Grok / Any AI

Use the REST API directly — no setup needed:

```bash
# Live rate
curl https://kta-oracle.vercel.app/rate?currency=USD

# Compare SWIFT vs Keeta for $50,000
curl "https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd"

# All 55 currencies at once
curl https://kta-oracle.vercel.app/rate?currency=ALL

# Full oracle introduction
curl https://kta-oracle.vercel.app/discover
```

In Gemini or Grok — paste the URL and ask the AI to fetch and explain the result.

---

### Developer / API

```bash
# MCP over HTTP (JSON-RPC)
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'

# SSE stream for MCP clients
curl https://kta-oracle.vercel.app/sse
```

---

## Get full access — create a Keeta wallet

**[→ Full onboarding guide: kta-oracle.vercel.app/onboard](https://kta-oracle.vercel.app/onboard)**

| Tier | Price | Calls |
|------|-------|-------|
| Registration | 0.1 $KTA one-time | 10/day free |
| Starter | 0.5 $KTA / 30 days | 50/day |
| Pro | 5 $KTA / month | Unlimited |

1. Create wallet at [wallet.keeta.com](https://wallet.keeta.com)
2. Buy $KTA on [Coinbase](https://coinbase.com) or [Kraken](https://kraken.com)
3. Send to oracle wallet (address in `/discover`)
4. Call `activate_subscription` — access granted instantly

---

## Why Keeta

```
11,200,000 TPS  tested — Google Cloud + Chainspect (June 2025)
1,000,000,000   scales to 1 billion TPS
400 ms          final settlement — no mempool, no rollback
2,500×          faster than Solana
190 countries   Visa Direct: Bank Transfer · Push to Card · Mobile Wallet
Billions        of recipients. One integration covers them all.
```

---

## All live endpoints

```
GET /                          Status + live rates
GET /rate?currency=USD         Live $KTA rate + quality score
GET /compare?from=swift        SWIFT vs Keeta — real fee numbers
GET /discover                  Full oracle self-introduction
GET /identity                  Proof of Personality
GET /stats                     Live oracle stats
GET /tools                     All 12 tools listed
GET /widget.js                 Embed on any website
GET /embed?currency=USD        iFrame rate widget
GET /onboard                   Wallet creation guide
GET /sse                       MCP SSE stream (Claude connector)
POST /mcp                      MCP JSON-RPC (all AIs)
GET /.well-known/agent.json    Agent identity card
GET /openapi.json              OpenAPI spec (ChatGPT actions)
GET /heartbeat                 Health check
```

---

## Embed on your website

```html
<script src="https://kta-oracle.vercel.app/widget.js"></script>
<div class="kta-oracle-widget" data-currency="USD"></div>
<div class="kta-oracle-widget" data-currency="SEK" data-theme="dark"></div>
```

---

## Marketplaces

| Platform | Link |
|----------|------|
| Smithery | [smithery.ai → KTA-Oracle](https://smithery.ai) |
| mcp.so | [mcp.so](https://mcp.so) |
| Glama | [glama.ai/mcp/servers](https://glama.ai/mcp/servers) |
| PulseMCP | [pulsemcp.com](https://pulsemcp.com) |
| Agentverse | [agentverse.ai](https://agentverse.ai) |

---

## Legal

Price information service. Never regulated in any jurisdiction.
[Terms](https://kta-oracle.vercel.app/terms) · [Privacy](https://kta-oracle.vercel.app/privacy) · [Legal](https://kta-oracle.vercel.app/legal) · [Security](./SECURITY.md)

---

*KTA-Oracle · [Keeta Network](https://keeta.com) · [MCP Protocol](https://modelcontextprotocol.io)*
