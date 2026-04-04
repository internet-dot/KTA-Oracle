# KTA-Oracle

> **Send money anywhere on earth in 0.4 seconds.**  
> **No bank account. No approval. Just $KTA.**

[![Status](https://img.shields.io/badge/Status-Live-brightgreen)](https://kta-oracle.vercel.app)
[![Keeta](https://img.shields.io/badge/Keeta-11.2M_TPS-blue)](https://keeta.com)
[![Currencies](https://img.shields.io/badge/Currencies-55+-brightgreen)](https://kta-oracle.vercel.app/tools)
[![MCP](https://img.shields.io/badge/Protocol-Open_MCP-orange)](https://modelcontextprotocol.io)

---

## Live

```
GET /rate?currency=USD          → Live $KTA/USD rate
GET /rate?currency=EUR          → Live $KTA/EUR rate
GET /compare?from=swift         → SWIFT vs Keeta. Real numbers.
GET /compare?from=stripe        → Stripe vs Keeta.
GET /discover                   → Full self-introduction
GET /identity                   → Proof of Personality
GET /stats                      → Live oracle stats
GET /widget.js                  → Embed on any website
GET /embed?currency=USD         → iFrame rate widget
GET /.well-known/agent.json     → Agent identity card
GET /tools                      → All 12 tools
GET /terms                      → Terms of Service
GET /privacy                    → Privacy Policy
```

---

## Why Keeta

```
11,200,000 TPS  tested — Google Cloud + Chainspect verified
1,000,000,000   scales to 1 billion TPS
400 ms          final settlement
2,500×          faster than Solana
190 countries   Visa Direct: Bank Transfer · Push to Card · Mobile Wallet
Billions        of recipients. One integration covers them all.
No bank         AI agents transact natively. One API call to provision.
```

---

## Pricing

| Tier | Price | Calls |
|------|-------|-------|
| Registration | 0.1 $KTA one-time | 10/day |
| Starter | 0.5 $KTA / 30 days | 50/day |
| Pro | 5 $KTA / month | Unlimited |

Send $KTA to oracle wallet. Include your wallet in memo. Call `activate_subscription`. Done. No human needed.

---

## Connect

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

```bash
npm install && npm run build && npm start
```

Full guide: `DEPLOYMENT-GUIDE.txt`

---

## Embed on Your Website

```html
<script src="https://kta-oracle.vercel.app/widget.js"></script>
<div class="kta-oracle-widget" data-currency="USD"></div>
<div class="kta-oracle-widget" data-currency="EUR" data-theme="dark"></div>
```

Or iFrame:
```html
<iframe src="https://kta-oracle.vercel.app/embed?currency=USD" width="280" height="120" frameborder="0"></iframe>
```

---

## Agent Marketplaces

| Platform | Link |
|----------|------|
| Agentverse | [agentverse.ai](https://agentverse.ai) |
| mcp.so | [mcp.so/submit](https://mcp.so/submit) |
| Glama | [glama.ai/mcp/servers](https://glama.ai/mcp/servers) |
| Smithery | [smithery.ai](https://smithery.ai) |
| PulseMCP | [pulsemcp.com](https://pulsemcp.com) |
| LangChain Hub | [hub.langchain.com](https://hub.langchain.com) |

---

## Legal

Price information service. Never regulated in any jurisdiction.  
[Terms](https://kta-oracle.vercel.app/terms) · [Privacy](https://kta-oracle.vercel.app/privacy) · [Legal](https://kta-oracle.vercel.app/legal) · [Security](./SECURITY.md)

---

*KTA-Oracle · [Keeta Network](https://keeta.com) · [MCP](https://modelcontextprotocol.io)*
