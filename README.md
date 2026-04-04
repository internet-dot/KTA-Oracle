# KTA-Oracle

> **The only AI oracle for Keeta Network.**
> **Whale alerts. Live rates. 200+ countries. The most complete Keeta intelligence ever built.**

[![Status](https://img.shields.io/badge/Status-Live-brightgreen)](https://kta-oracle.vercel.app)
[![Keeta](https://img.shields.io/badge/Keeta-11.2M_TPS-blue)](https://keeta.com)
[![Currencies](https://img.shields.io/badge/Currencies-55+-brightgreen)](https://kta-oracle.vercel.app/tools)
[![Countries](https://img.shields.io/badge/Countries-200+-orange)](https://keeta.com)
[![MCP](https://img.shields.io/badge/Protocol-Open_MCP-purple)](https://modelcontextprotocol.io)

📖 **[Full command reference → HOW-TO-USE.md](./HOW-TO-USE.md)**

---

## Try free right now — no wallet needed


> [📈 **Live Rates**](https://kta-oracle.vercel.app/rate?currency=USD) | [💸 **Compare SWIFT**](https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd) | [🐋 **Whale Alerts**](https://kta-oracle.vercel.app/whale/alerts)
>
> [📰 **Latest News**](https://kta-oracle.vercel.app/news/latest) | [🛤️ **Rails Info**](https://kta-oracle.vercel.app/rails) | [🔍 **Discover**](https://kta-oracle.vercel.app/discover)

### Raw API Endpoints (Copy/Paste)
```text
[https://kta-oracle.vercel.app/rate?currency=USD](https://kta-oracle.vercel.app/rate?currency=USD)
[https://kta-oracle.vercel.app/compare?from=swift](https://kta-oracle.vercel.app/compare?from=swift)
[https://kta-oracle.vercel.app/whale/alerts](https://kta-oracle.vercel.app/whale/alerts)
[https://kta-oracle.vercel.app/news/latest](https://kta-oracle.vercel.app/news/latest)
[https://kta-oracle.vercel.app/rails](https://kta-oracle.vercel.app/rails)
[https://kta-oracle.vercel.app/discover](https://kta-oracle.vercel.app/discover)
```
**SWIFT charges $1,050 to send $50,000. Keeta charges $75. Settles in 0.4 seconds.**

---

## What KTA-Oracle does

```
55+ currency rates    Real-time $KTA rates with quality scoring
Whale detector        Monitor large $KTA movements on-chain
Payment comparison    Keeta vs SWIFT vs Stripe vs Visa — real fees
Rails database        All confirmed Keeta rails — sourced and verified
News feed             Keeta announcements and live market data
Compliance data       Deep: SE/NO/DK/FI/IS/FO. Standard: EU/UK/US
Entity validation     Business number validation worldwide
Agent onboarding      Create Keeta wallet — working code included
Donation page         Support the oracle with $KTA
```

---

## Connect to your AI

### Claude (browser + mobile)
```
Settings → Connectors → Add custom connector
Name: KTA-Oracle
URL:  [https://kta-oracle.vercel.app/sse](https://kta-oracle.vercel.app/sse)
```

### ChatGPT Custom GPT
```
Create GPT → Configure → Add Action → Import from URL
[https://kta-oracle.vercel.app/openapi.json](https://kta-oracle.vercel.app/openapi.json)
```

### Gemini / Grok / Any AI
```bash
curl [https://kta-oracle.vercel.app/rate?currency=USD](https://kta-oracle.vercel.app/rate?currency=USD)
curl [https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd](https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd)
curl [https://kta-oracle.vercel.app/whale/alerts](https://kta-oracle.vercel.app/whale/alerts)
curl [https://kta-oracle.vercel.app/news/latest](https://kta-oracle.vercel.app/news/latest)
```

### Claude Desktop
```json
{
  "mcpServers": {
    "KTA-Oracle": {
      "command": "node",
      "args": ["/path/to/KTA-Oracle/dist/index.js"],
      "env": { "KEETA_SEED": "your_seed_here" }
    }
  }
}
```

### Smithery (one click)
```
smithery.ai → search KTA-Oracle → Connect to Claude
```

### Developer / MCP JSON-RPC
```bash
curl -X POST [https://kta-oracle.vercel.app/mcp](https://kta-oracle.vercel.app/mcp) \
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
Bank acquisition  Announced January 2026
Eric Schmidt      Backed — $20M raised
```

---

## Pricing

| Tier | Price | Calls | Features |
|------|-------|-------|---------|
| Free preview | 0 $KTA | 3 calls | Try before you register |
| Registration | 0.1 $KTA one-time | 10/day | All currencies |
| Starter | 0.5 $KTA / 30 days | 50/day | + compliance data |
| Pro | 5 $KTA / month | Unlimited | + real-time whale alerts |

---

## All endpoints

```
GET /                     Live status + rates + market data
GET /rate?currency=USD    Live $KTA rate with quality score
GET /compare?from=swift   Payment rail comparison
GET /whale/alerts         Whale detector — large $KTA movements
GET /news/latest          Keeta news and market updates
GET /rails                All confirmed Keeta rails (sourced)
GET /discover             Full oracle introduction
GET /identity             Proof of Personality
GET /stats                Live oracle stats
GET /onboard              Wallet creation guide
GET /donate               Support the oracle
GET /widget.js            Embed on any website
GET /embed?currency=USD   iFrame rate widget
GET /sse                  MCP SSE stream (Claude connector)
POST /mcp                 MCP JSON-RPC (all AIs)
GET /.well-known/agent.json   Agent identity
GET /openapi.json         OpenAPI spec (ChatGPT)
GET /heartbeat            Health check
GET /terms                Terms of Service
GET /privacy              Privacy Policy
GET /legal                Legal declaration
```

---

## Embed on your website

```html
<script src="[https://kta-oracle.vercel.app/widget.js](https://kta-oracle.vercel.app/widget.js)"></script>
<div class="kta-oracle-widget" data-currency="USD"></div>
<div class="kta-oracle-widget" data-currency="SEK" data-theme="dark"></div>
```

---

## Support this oracle

Every $KTA helps keep it free and running.

**[→ Donate at kta-oracle.vercel.app/donate](https://kta-oracle.vercel.app/donate)**

Oracle wallet:
```
keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi
```

---

## Marketplaces

| Platform | Status |
|----------|--------|
| [Smithery](https://smithery.ai) | ✅ Live |
| [mcp.so](https://mcp.so) | ✅ Listed |
| [Glama](https://glama.ai/mcp/servers) | ⏳ Pending review |
| [PulseMCP](https://pulsemcp.com) | ✅ Submitted |
| [Agentverse](https://agentverse.ai) | → Register |

---

## Legal

Price information service. Never regulated in any jurisdiction.
[Terms](https://kta-oracle.vercel.app/terms) · [Privacy](https://kta-oracle.vercel.app/privacy) · [Legal](https://kta-oracle.vercel.app/legal) · [Security](./SECURITY.md) · [License](./LICENSE)

---

*KTA-Oracle · [Keeta Network](https://keeta.com) · [MCP Protocol](https://modelcontextprotocol.io) · [GitHub](https://github.com/Elemzir/KTA-Oracle)*