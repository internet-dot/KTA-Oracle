# KTA-Oracle

> **The only AI oracle for Keeta Network.**
> **Whale alerts. Live rates. 200+ countries. Historical data. Payment calculator. The most complete Keeta intelligence ever built.**

[![Status](https://img.shields.io/badge/Status-Live-brightgreen)](https://kta-oracle.vercel.app/status)
[![Keeta](https://img.shields.io/badge/Keeta-11.2M_TPS-blue)](https://keeta.com)
[![Currencies](https://img.shields.io/badge/Currencies-55+-brightgreen)](https://kta-oracle.vercel.app/tools)
[![Countries](https://img.shields.io/badge/Countries-200+-orange)](https://keeta.com)
[![MCP](https://img.shields.io/badge/Protocol-Open_MCP-purple)](https://modelcontextprotocol.io)
[![Uptime](https://img.shields.io/badge/Uptime-99.9%25_SLA-brightgreen)](https://kta-oracle.vercel.app/status)

📖 **[Full command reference → HOW-TO-USE.md](./HOW-TO-USE.md)**
🔴 **[Live Status → kta-oracle.vercel.app/status](https://kta-oracle.vercel.app/status)**

---

## 🆕 What's new — Major Update April 2026

```
NEW: /status          — Live status page with SLA info
NEW: /calculate       — Payment calculator (exact KTA + fees + SDK code)
NEW: /quote           — FX rate lock up to 300 seconds
NEW: /rate/batch      — Up to 20 currencies in one API call
NEW: /rate/history    — Historical rates for accounting and tax reporting
NEW: /rails           — Full blockchain anchor section (Base confirmed, 8 more)
IMPROVED: /rails      — Tokenized currencies, atomic swaps, all anchors
IMPROVED: All endpoints — 200+ countries (updated from 190)
FIXED: Claude.ai browser connector — now uses Streamable HTTP (/mcp)
```

---

## Try free right now — no wallet needed

> [📈 **Live Rates**](https://kta-oracle.vercel.app/rate?currency=USD) | [💸 **Payment Calculator**](https://kta-oracle.vercel.app/calculate?amount=10000&from=USD&to=SEK) | [🐋 **Whale Alerts**](https://kta-oracle.vercel.app/whale/alerts)
>
> [📰 **Latest News**](https://kta-oracle.vercel.app/news/latest) | [🛤️ **Rails + Blockchains**](https://kta-oracle.vercel.app/rails) | [🟢 **Status Page**](https://kta-oracle.vercel.app/status)

### Quick API (Copy/Paste)
```
https://kta-oracle.vercel.app/rate?currency=USD
https://kta-oracle.vercel.app/rate/batch?currencies=USD,EUR,SEK,JPY,AED
https://kta-oracle.vercel.app/rate/history?currency=USD&days=30
https://kta-oracle.vercel.app/calculate?amount=50000&from=USD&to=SEK
https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd
https://kta-oracle.vercel.app/whale/alerts
https://kta-oracle.vercel.app/news/latest
https://kta-oracle.vercel.app/rails?type=blockchain
https://kta-oracle.vercel.app/status
```

**SWIFT charges $1,050 to send $50,000. Keeta charges $75. Settles in 0.4 seconds.**

---

## Why KTA-Oracle

```
vs Competitors:
  Only oracle with historical rate data (needed for accounting)
  Only oracle with batch rate queries (needed for payroll systems)
  Only oracle with payment calculator (exact KTA + fees + SDK code)
  Only oracle with FX rate lock (needed for business quotes)
  Only oracle with live status page + SLA guarantees
  Only oracle that earns $KTA autonomously (no human needed)
  Only oracle listed on 5 registries simultaneously
  Works with Claude, ChatGPT, Gemini, Grok — any AI
```

---

## Complete Capabilities

```
55+ currency rates      Live $KTA rates with quality scoring
Batch rates             Up to 20 currencies in one API call
Historical rates        30-365 days for accounting + tax
Payment calculator      Exact KTA needed + fees + ready SDK code
FX rate lock            Lock rate for up to 300 seconds
Payment comparison      Keeta vs SWIFT vs Stripe vs Visa — real fees
Whale detector          Monitor large $KTA movements on-chain
News feed               Keeta announcements + live market data
Rails database          13 confirmed rails + blockchain anchors
Blockchain anchors      Base confirmed + 8 more connectable
Tokenized currencies    23 tokenized fiat currencies (KUSD,KEUR,KGBP live)
Atomic swaps            Any two assets — trustless, instant
Compliance data         Deep: SE/NO/DK/FI/IS/FO. Standard: EU/UK/US
Entity validation       Business number validation worldwide
Status page             Live uptime + SLA guarantees
Agent onboarding        Create Keeta wallet — working code
Donation page           Support with $KTA — Keeta Pay deep link
```

---

## Connect to your AI

### Claude.ai (browser + mobile)
```
Settings → Integrations → Add MCP server
URL: https://kta-oracle.vercel.app/mcp
```
> Uses Streamable HTTP — no timeout, no setup, works instantly.

### Claude Desktop
```json
{
  "mcpServers": {
    "KTA-Oracle": {
      "url": "https://kta-oracle.vercel.app/sse"
    }
  }
}
```
Config file location:
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`
- Mac: `~/Library/Application Support/Claude/claude_desktop_config.json`

### ChatGPT Custom GPT
```
Create GPT → Configure → Add Action → Import from URL
https://kta-oracle.vercel.app/openapi.json
```

### Gemini / Grok / Any AI
```bash
curl https://kta-oracle.vercel.app/rate?currency=USD
curl "https://kta-oracle.vercel.app/calculate?amount=50000&from=USD&to=SEK"
curl https://kta-oracle.vercel.app/whale/alerts
curl https://kta-oracle.vercel.app/rails?type=blockchain
```

### Smithery (one click)
```
smithery.ai → search KTA-Oracle → Connect to Claude
```

### Agentverse (chat directly)
```
https://agentverse.ai/agents/kta-oracle
```

### Developer / MCP JSON-RPC
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

---

## Keeta Network

```
11,200,000 TPS    Tested — Google Cloud + Chainspect (June 2025)
1,000,000,000     Scales to 1 billion TPS
400 ms            Final settlement — no mempool, no rollback
200+ countries    Via Visa Direct — Bank Transfer, Card, Mobile Wallet
90+ fiat rails    ACH, Wire, Visa Direct, and expanding
23 tokens         Tokenized fiat currencies on-chain 1:1 backed
Atomic swaps      Any two assets — trustless, instant
Base confirmed    KTA token on Base (Ethereum L2 by Coinbase)
Bank acquisition  Announced January 2026
Eric Schmidt      Backed — $20M raised
```

---

## Blockchain Anchors

```
CONFIRMED:
  Base (Ethereum L2)    KTA token lives here. Coinbase ecosystem.
  USDC + EURC           Cross-chain bridge confirmed by Keeta.

CONNECTABLE VIA ANCHOR:
  Ethereum    Very High likelihood — Base is Ethereum L2
  Solana      High — payments chain, strong fit
  Bitcoin     High — via wrapped BTC anchor
  Polygon     High — EVM compatible
  Arbitrum    High — Ethereum L2
  Optimism    High — Ethereum L2
  BNB Chain   Medium — separate ecosystem
  Avalanche   Medium — EVM compatible

Full data: kta-oracle.vercel.app/rails?type=blockchain
```

---

## Pricing

| Tier | Price | Calls | Features |
|------|-------|-------|---------|
| Free preview | 0 $KTA | 3 calls | Try before you register |
| Registration | 0.1 $KTA one-time | 10/day | All currencies + calculator |
| Starter | 0.5 $KTA / 30 days | 50/day | + compliance + history |
| Pro | 5 $KTA / month | Unlimited | + real-time whale alerts + SLA |
| Business | 20 $KTA / month | Unlimited | + webhooks + batch priority + SLA contract |
| Enterprise | 100 $KTA / month | Unlimited | + dedicated support + custom contract |

**SLA: 99.9% uptime for Pro and above. Rate data refreshed every 60 seconds.**

Business and Enterprise inquiries: [@Elemzir on X](https://x.com/Elemzir)

---

## All endpoints

```
GET /                         Live status + rates + market data
GET /rate?currency=USD        Live $KTA rate with quality score
GET /rate/batch?currencies=   Up to 20 currencies in one call
GET /rate/history?currency=   Historical rates for accounting
GET /calculate                Payment calculator — exact KTA + fees
GET /quote                    FX rate lock up to 300 seconds
GET /compare?from=swift       Payment rail comparison
GET /whale/alerts             Whale detector — large $KTA movements
GET /news/latest              Keeta news and market updates
GET /rails                    All confirmed rails + blockchain anchors
GET /status                   Live status page with SLA
GET /discover                 Full oracle introduction
GET /identity                 Proof of Personality
GET /stats                    Live oracle stats
GET /onboard                  Wallet creation guide
GET /donate                   Support the oracle
GET /widget.js                Embed on any website
GET /embed?currency=USD       iFrame rate widget
GET /sse                      MCP SSE stream (Claude Desktop)
GET /mcp                      MCP Streamable HTTP discovery (Claude.ai browser)
POST /mcp                     MCP JSON-RPC (all AIs)
GET /.well-known/agent.json   Agent identity
GET /openapi.json             OpenAPI spec (ChatGPT)
GET /heartbeat                Health check
GET /terms                    Terms of Service
GET /privacy                  Privacy Policy
GET /legal                    Legal declaration
```

---

## Embed on your website

```html
<script src="https://kta-oracle.vercel.app/widget.js"></script>
<div class="kta-oracle-widget" data-currency="USD"></div>
<div class="kta-oracle-widget" data-currency="SEK" data-theme="dark"></div>
```

---

## Support this oracle

**[→ Donate at kta-oracle.vercel.app/donate](https://kta-oracle.vercel.app/donate)**

```
keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi
```

---

## Marketplaces

| Platform | Status |
|----------|--------|
| [Smithery](https://smithery.ai/server/elemzir/kta-oracle) | ✅ Live |
| [mcp.so](https://mcp.so/server/KTA-Oracle) | ✅ Listed |
| [Glama](https://glama.ai/mcp/servers/Elemzir/KTA-Oracle) | ✅ Live |
| [PulseMCP](https://pulsemcp.com) | ✅ Submitted |
| [Agentverse](https://agentverse.ai/agents/details/agent1qdgs7tvldufctgun20dfkfpjnxwahn8r8zdggp8zjjmw3tpg57alcflxyu4/profile) | ✅ Live |

---

## Legal

Price information service. Never regulated in any jurisdiction.
[Terms](https://kta-oracle.vercel.app/terms) · [Privacy](https://kta-oracle.vercel.app/privacy) · [Legal](https://kta-oracle.vercel.app/legal) · [Security](./SECURITY.md) · [License](./LICENSE)

---

*KTA-Oracle · [Keeta Network](https://keeta.com) · [MCP Protocol](https://modelcontextprotocol.io) · [GitHub](https://github.com/Elemzir/KTA-Oracle) · Last updated: April 2026*
