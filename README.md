# KTA-Oracle

> **Live payment intelligence MCP server for the Keeta Network.**
> Real-time $KTA rates · Payment comparison · Business validation · Compliance · 200+ countries · 400ms settlement.

[![Status](https://img.shields.io/badge/Status-Live-brightgreen)](https://kta-oracle.vercel.app/status)
[![MCP](https://img.shields.io/badge/Protocol-MCP-purple)](https://modelcontextprotocol.io)
[![Glama](https://glama.ai/mcp/servers/Elemzir/KTA-Oracle/badges/score.svg)](https://glama.ai/mcp/servers/Elemzir/KTA-Oracle)
[![Currencies](https://img.shields.io/badge/Currencies-55+-brightgreen)](https://kta-oracle.vercel.app/rate?currency=ALL)
[![Countries](https://img.shields.io/badge/Countries-200+-orange)](https://keeta.com)
[![Uptime](https://img.shields.io/badge/Uptime-99.9%25_SLA-brightgreen)](https://kta-oracle.vercel.app/status)
[![Keeta](https://img.shields.io/badge/Keeta-11.2M_TPS-blue)](https://keeta.com)

| | |
|---|---|
| 📖 | [Full command reference](./HOW-TO-USE.md) |
| 🔐 | [Security policy](./SECURITY.md) |
| 📡 | [Social Agent — Discord · Telegram · Slack · X](https://github.com/Elemzir/KTA-Oracle-Social-Agent) |
| 🌐 | [Live web portal](https://kta-oracle.vercel.app/onboard) |
| 🟢 | [Live status](https://kta-oracle.vercel.app/status) |

---

## What is KTA-Oracle?

KTA-Oracle is the payment brain for AI agents. An open MCP server exposing **16 tools** backed by live Keeta network data — exchange rates, AML compliance, payment rail comparison, and built-in reasoning that tells agents not just *what* the data is, but *what to do with it*. No wallet required to start.

**SWIFT charges ~$1,050 to send $50,000 (fees + FX markup). Keeta charges $75. Settles in 0.4 seconds.**

---

## How it compares

| Feature | Most MCP servers | KTA-Oracle |
|---------|-----------------|------------|
| Tool count | 1–5 | **16** |
| Built-in reasoning | ❌ | ✅ |
| Tiered access + payments | ❌ | ✅ |
| Agent-specific onboarding | ❌ | ✅ |
| Countdown nudges before limit | ❌ | ✅ |
| Rate limiting + abuse protection | ❌ | ✅ |
| Multiple marketplaces listed | ❌ | ✅ Glama · Smithery · Agentverse · mcp.so · Anthropic Registry |
| REST + SSE + Streamable HTTP | Rarely | ✅ |
| Production SDK snippets | ❌ | ✅ |
| AML + compliance tools | ❌ | ✅ |

---

## Quick start — no wallet needed

```bash
# Live rate
curl https://kta-oracle.vercel.app/rate?currency=USD

# Payment calculator
curl "https://kta-oracle.vercel.app/calculate?amount=50000&from=USD&to=SEK"

# Compare vs SWIFT
curl "https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd"

# List all MCP tools
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'

# Live status
curl https://kta-oracle.vercel.app/status
```

---

## Connect to your AI

### Claude.ai (browser + mobile)
```
Settings → Integrations → Add MCP server
URL: https://kta-oracle.vercel.app/mcp
```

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
Config file:
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Mac:** `~/Library/Application Support/Claude/claude_desktop_config.json`

### ChatGPT Custom GPT
```
Create GPT → Configure → Add Action → Import from URL
https://kta-oracle.vercel.app/openapi.json
```

### Any AI or script
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

### Smithery
```
smithery.ai → search KTA-Oracle → Connect to Claude
```

### Agentverse
```
https://agentverse.ai/agents/details/agent1qdgs7tvldufctgun20dfkfpjnxwahn8r8zdggp8zjjmw3tpg57alcflxyu4/profile
```

---

## MCP Tools (16 total)

### Free / Registration Tier (Free Preview: 10 calls/day · No wallet needed · Registration: 0.1 $KTA · 20 calls/day)

| Tool | Description |
|------|-------------|
| `get_kta_rate` | Live $KTA rate for any of 55+ currencies. Quality score + recommendation. |
| `get_kta_market_data` | **NEW** Market cap, 24h volume, price change %, circulating supply, ATH. |
| `compare_payment_rails` | Keeta vs SWIFT vs bank wire vs Stripe vs Visa — real fee numbers. |
| `get_keeta_facts` | Everything about Keeta Network: 11.2M TPS, 400ms, Visa Direct. |
| `get_oracle_info` | Oracle identity, pricing, capabilities, and connection guide. |
| `get_wallet_onboarding` | Step-by-step wallet creation + connection guide for any platform. |
| `activate_subscription` | Activate after sending $KTA — unlock calls/day immediately. |
| `get_legal_rights` | Legal declaration and data usage policy. |
| `get_agent_onboarding` | **AI agents: call this first.** Autonomous wallet creation + payment + activation. No human needed. |
| `get_sdk_snippet` | **NEW** Production-ready TypeScript/JS code for any Keeta SDK operation. |

### Starter Tier (10 $KTA / 30 days · unlimited calls)

| Tool | Description |
|------|-------------|
| `get_exchange_instructions` | Exact KTA needed + fees in fiat + routes ranked + SDK code + AML flags. |
| `get_currencies_by_region` | Browse all 55+ currencies by world region. |
| `check_payment_status` | Verify a Keeta transaction confirmed on-chain. |
| `get_anchor_info` | **NEW** Keeta anchor ecosystem: FX, cross-chain (Base/ETH/SWIFT/ACH), KYC, usernames. |

### Pro Tier (100 $KTA / month · unlimited + compliance tools)

| Tool | Description |
|------|-------------|
| `validate_business_entity` | Deep validation SE/NO/DK/FI/IS/FO. Format check UK/US/DE/FR. AML threshold check. |
| `get_compliance` | VAT rates, AML thresholds, payment law. Deep: SE/NO/DK/FI/IS/FO. Standard: EU/UK/US/Global. |

### Business Tier (300 $KTA / month · all tools + priority support)

All 16 tools included. Contact [@Elemzir on X](https://x.com/Elemzir).

---

## Complete API Reference

```
GET  /                         Homepage — live rates + market data
GET  /rate?currency=USD        Live $KTA rate with quality score
GET  /rate/batch?currencies=   Up to 20 currencies in one call
GET  /rate/history?currency=   Historical rates for accounting
GET  /calculate                Payment calculator — KTA needed + fees + SDK
GET  /quote                    FX rate lock up to 300 seconds
GET  /compare?from=swift       Payment rail comparison
GET  /compliance?region=SE     Regulatory compliance data
GET  /validate?entity=         Business entity validation + AML
GET  /status                   Live uptime + SLA guarantees
GET  /discover                 Full oracle introduction
GET  /identity                 Oracle Proof of Personality
GET  /stats                    Live oracle statistics
GET  /onboard                  Wallet creation guide
GET  /donate                   Support the oracle
GET  /widget.js                Embeddable rate widget
GET  /embed?currency=USD       iFrame rate widget
GET  /sse                      MCP SSE stream (Claude Desktop)
GET  /mcp                      MCP Streamable HTTP (Claude.ai browser)
POST /mcp                      MCP JSON-RPC endpoint
GET  /.well-known/agent.json   Agent identity
GET  /openapi.json             OpenAPI spec (ChatGPT)
GET  /heartbeat                Health check
GET  /terms                    Terms of Service
GET  /privacy                  Privacy Policy
GET  /legal                    Legal declaration
```

---

## Capabilities

```
Live rates          55+ currency rates — refreshed every 60 seconds
Market data         Market cap, volume, price change %, circulating supply, ATH
Batch rates         Up to 20 currencies in one API call
Historical rates    30–365 days — for accounting and tax reporting
Payment calculator  Exact KTA + fees + ready-to-use SDK code
FX rate lock        Lock rate for up to 300 seconds
Rail comparison     Keeta vs SWIFT vs Stripe vs Visa — real fee data
Currency browser    Browse 55+ currencies by world region
Payment status      On-chain transaction verification
Business validation Business number validation + AML check (SE/NO/DK/FI/IS/FO)
Compliance          Deep: SE/NO/DK/FI/IS/FO · Standard: EU/UK/US/GLOBAL
SDK snippets        Production TypeScript code for wallet, send, swap, token, history
Anchor info         FX swaps, cross-chain (Base/ETH/SWIFT/ACH), KYC, usernames
Agent onboarding    Autonomous setup guide with working code
Status page         Live uptime + SLA guarantees
Wallet onboarding   Step-by-step guide for any platform
```

---

## Keeta Network

```
11,200,000 TPS    Tested — Google Cloud + Chainspect (June 2025)
1,000,000,000     Scales to 1 billion TPS
400 ms            Final settlement — no mempool, no rollback
200+ countries    Via Visa Direct — Bank Transfer, Card, Mobile Wallet
90+ fiat rails    ACH, Wire, Visa Direct, and expanding
23 tokens         Tokenized fiat currencies on-chain, 1:1 backed
Atomic swaps      Any two assets — trustless, instant
Base confirmed    KTA token on Base (Ethereum L2 by Coinbase)
Bank acquisition  Announced January 2026
Eric Schmidt      Backed — $20M raised
```

---

## Blockchain Anchors

```
CONFIRMED:
  Base (Ethereum L2)    KTA token. Coinbase ecosystem.
  USDC + EURC           Cross-chain bridge confirmed by Keeta.

CONNECTABLE VIA ANCHOR:
  Ethereum    Very high — Base is Ethereum L2
  Solana      High — payments chain, strong fit
  Bitcoin     High — via wrapped BTC anchor
  Polygon     High — EVM compatible
  Arbitrum    High — Ethereum L2
  Optimism    High — Ethereum L2
  BNB Chain   Medium — separate ecosystem
  Avalanche   Medium — EVM compatible
```

---

## Pricing

| Tier | Price | Calls/day | Tools |
|------|-------|-----------|-------|
| Free Preview | Free | 10 calls/day | 10 tools (no wallet needed) |
| Registration | 0.1 $KTA one-time | 20/day | 10 tools |
| Starter | 10 $KTA / 30 days | Unlimited | + exchange instructions + currencies + payment status + anchor info |
| Pro | 100 $KTA / month | Unlimited | + compliance + entity validation |
| Business | 300 $KTA / month | Unlimited | All 16 tools + priority support |

**SLA: 99.9% uptime for Pro and above. Rate data refreshed every 60 seconds.**

Business and Enterprise: [@Elemzir on X](https://x.com/Elemzir)

---

## Get access

```
Step 1: wallet.keeta.com — create free wallet (2 minutes)
Step 2: Buy $KTA on Coinbase or Kraken
Step 3: Send 0.1 $KTA to:
        keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi
Step 4: Call activate_subscription(your_wallet_address)
Step 5: Get 20 calls/day instantly

Full guide: https://kta-oracle.vercel.app/onboard
```

---

## Embed on your website

```html
<script src="https://kta-oracle.vercel.app/widget.js"></script>
<div class="kta-oracle-widget" data-currency="USD"></div>
<div class="kta-oracle-widget" data-currency="SEK" data-theme="dark"></div>

<!-- iFrame -->
<iframe src="https://kta-oracle.vercel.app/embed?currency=USD&theme=light"
  width="280" height="120" frameborder="0"></iframe>
```

---

## Marketplaces

| Platform | Status | Link |
|----------|--------|------|
| Glama | ✅ Live | [glama.ai/mcp/servers/Elemzir/KTA-Oracle](https://glama.ai/mcp/servers/Elemzir/KTA-Oracle) |
| Smithery | ✅ Live | [smithery.ai/server/elemzir/kta-oracle](https://smithery.ai/server/elemzir/kta-oracle) |
| mcp.so | ✅ Listed | [mcp.so/server/KTA-Oracle](https://mcp.so/server/KTA-Oracle) |
| Agentverse | ✅ Live | [agentverse.ai/agents](https://agentverse.ai/agents/details/agent1qdgs7tvldufctgun20dfkfpjnxwahn8r8zdggp8zjjmw3tpg57alcflxyu4/profile) |
| PulseMCP | ✅ Submitted | [pulsemcp.com](https://pulsemcp.com) |

---

## Support this oracle

**[→ Donate at kta-oracle.vercel.app/donate](https://kta-oracle.vercel.app/donate)**

```
keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi
```

---

## Legal

Price information service. Not regulated in any jurisdiction.

[Terms](https://kta-oracle.vercel.app/terms) · [Privacy](https://kta-oracle.vercel.app/privacy) · [Legal](https://kta-oracle.vercel.app/legal) · [Security](./SECURITY.md) · [License](./LICENSE)

---

*KTA-Oracle · [Keeta Network](https://keeta.com) · [MCP Protocol](https://modelcontextprotocol.io) · [GitHub](https://github.com/Elemzir/KTA-Oracle) · 16 tools · Last updated: April 2026*
