# KTA-Oracle — How to Use

> Complete guide. Every command. Every tool. Every endpoint.
> Updated April 2026 — Streamable HTTP transport, historical rates, calculator, blockchain anchors, status page.

---

## Quick start — no wallet needed

```
https://kta-oracle.vercel.app/rate?currency=USD
https://kta-oracle.vercel.app/rate/batch?currencies=USD,EUR,SEK,JPY,AED
https://kta-oracle.vercel.app/rate/history?currency=USD&days=30
https://kta-oracle.vercel.app/calculate?amount=10000&from=USD&to=SEK
https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd
https://kta-oracle.vercel.app/whale/alerts
https://kta-oracle.vercel.app/news/latest
https://kta-oracle.vercel.app/rails?type=blockchain
https://kta-oracle.vercel.app/status
```

---

## Rate endpoints

### Single currency rate
```bash
GET /rate?currency=USD
GET /rate?currency=EUR
GET /rate?currency=SEK
GET /rate?currency=JPY
GET /rate?currency=GBP
GET /rate?currency=AED
GET /rate?currency=NOK
GET /rate?currency=DKK
GET /rate?currency=ISK
GET /rate?currency=SGD
GET /rate?currency=ALL    # All 55+ currencies
GET /rate?currency=USD&wallet=keeta_yourwallet  # With subscription check
```

### Batch rates (up to 20 currencies in one call)
```bash
GET /rate/batch?currencies=USD,EUR,SEK,JPY,AED,SGD,GBP,NOK

# POST method
curl -X POST https://kta-oracle.vercel.app/rate/batch \
  -H "Content-Type: application/json" \
  -d '{"currencies":["USD","EUR","SEK","JPY","AED","GBP"]}'
```
Use this for payroll systems, accounting software, or any app needing multiple rates at once.

### Historical rates (for accounting and tax)
```bash
GET /rate/history?currency=USD&days=30
GET /rate/history?currency=SEK&days=90
GET /rate/history?currency=EUR&days=365
```
Returns daily rates for the requested period. Use for invoicing in arrears, tax reporting, and accounting reconciliation.

---

## Payment calculator

```bash
# Basic calculation
GET /calculate?amount=10000&from=USD&to=SEK

# With recipient country
GET /calculate?amount=50000&from=EUR&to=AED&recipient_country=UAE

# POST method
curl -X POST https://kta-oracle.vercel.app/calculate \
  -H "Content-Type: application/json" \
  -d '{"amount":10000,"from":"USD","to":"SEK"}'
```

Returns: exact KTA needed, fees for all rails, recommended route, ready-to-use SDK code.

---

## FX Rate Lock / Quote

```bash
# Lock rate for 300 seconds
GET /quote?amount=50000&from=USD&to=SEK&lock_seconds=300

# POST method
curl -X POST https://kta-oracle.vercel.app/quote \
  -H "Content-Type: application/json" \
  -d '{"amount":50000,"from":"USD","to":"SEK","lock_seconds":300}'
```

Returns: quote_id, locked rate, expires_at, KTA needed, SDK code to execute.
Rate locked for up to 300 seconds while business approves the payment.

---

## Payment comparison

```bash
GET /compare?from=swift&amount=50000&currency=usd
GET /compare?from=bankwire&amount=10000&currency=eur
GET /compare?from=stripe&amount=1000&currency=usd
GET /compare?from=visa&amount=25000&currency=gbp
GET /compare?from=all&amount=50000&currency=usd
```

---

## Whale detector

```bash
GET /whale/alerts
GET /whale/alerts?min_kta=50000
GET /whale/alerts?limit=5
GET /whale/alerts?wallet=keeta_yourwallet&min_kta=10000
```

Thresholds: 10,000 KTA = whale | 50,000 = institutional | 100,000 = mega whale

---

## News and market

```bash
GET /news/latest
GET /news/latest?category=partnership
GET /news/latest?category=technology
GET /news/latest?category=corporate
GET /news/latest?category=network
GET /news/latest?limit=5
```

---

## Rails and blockchain anchors

```bash
GET /rails                      # Everything
GET /rails?type=fiat            # Fiat rails only
GET /rails?type=blockchain      # Blockchain anchors (Base confirmed + more)
GET /rails?type=stablecoins     # USDC + EURC
GET /rails?type=investment      # Treasury + stocks + atomic swaps
GET /rails?type=tokenized       # All 23 tokenized currencies
```

Blockchain anchors confirmed:
- Base (Ethereum L2) — KTA token lives here
- USDC + EURC via Circle — confirmed by Keeta

Connectable via Anchor: Ethereum, Solana, Bitcoin, Polygon, Arbitrum, Optimism, BNB Chain, Avalanche

---

## Status page

```bash
GET /status
```

Shows live status of all services, SLA guarantees, uptime info. Auto-refreshes every 60 seconds.

SLA guarantees:
- 99.9% uptime for Pro subscribers
- Rate data refreshed every 60 seconds
- Whale alert latency: within 5 minutes
- 4 rate source fallback chain

---

## Compliance

```bash
GET /compliance?region=SE
GET /compliance?region=NO
GET /compliance?region=DK
GET /compliance?region=FI
GET /compliance?region=IS
GET /compliance?region=FO
GET /compliance?region=EU
GET /compliance?region=UK
GET /compliance?region=US
GET /compliance?region=GLOBAL
GET /compliance?region=SE&section=vat
GET /compliance?region=SE&section=aml
```

---

## Business entity validation

```bash
GET /validate?entity=5560000000           # Swedish org number
GET /validate?entity=912345678            # Norwegian org number
GET /validate?entity=12345678             # Danish CVR
GET /validate?entity=1234567-8            # Finnish Y-tunnus
GET /validate?entity=5560000000&amount=100000&currency=SEK  # With AML check
```

---

## Connect as MCP

### Claude.ai (browser + mobile) ✅ Recommended
```
Settings → Integrations → Add MCP server
URL: https://kta-oracle.vercel.app/mcp
```
> Uses Streamable HTTP transport — no timeout, no SSE, works instantly on Vercel.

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

### MCP JSON-RPC
```bash
# List tools
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'

# Call tool
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_kta_rate","arguments":{"currency":"USD"}},"id":2}'
```

### ChatGPT Custom GPT
```
Create GPT → Configure → Add Action
Import from URL: https://kta-oracle.vercel.app/openapi.json
```

### Agentverse
```
https://agentverse.ai/agents/kta-oracle
Chat directly — no setup needed.
Understands plain English: "What is KTA in USD?" / "Compare SWIFT vs Keeta"
```

### Smithery
```
smithery.ai → search KTA-Oracle → Connect to Claude
```

---

## Embed widget

```html
<script src="https://kta-oracle.vercel.app/widget.js"></script>
<div class="kta-oracle-widget" data-currency="USD"></div>
<div class="kta-oracle-widget" data-currency="SEK" data-theme="dark"></div>

<!-- iFrame -->
<iframe src="https://kta-oracle.vercel.app/embed?currency=USD&theme=light" width="280" height="120" frameborder="0"></iframe>
```

---

## Get access

```
Step 1: wallet.keeta.com — create free wallet (2 minutes)
Step 2: Buy $KTA on Coinbase or Kraken (~$0.17 per KTA)
Step 3: Send 0.1 $KTA to:
        keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi
Step 4: Call activate_subscription(your_wallet_address)
Step 5: Get 10 free calls/day instantly

Mobile deep link:
keeta://pay?to=keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi&amount=0.1&memo=registration

Full guide: https://kta-oracle.vercel.app/onboard
```

---

## Pricing

| Tier | Price | Calls/day | Key Features |
|------|-------|-----------|-------------|
| Free preview | 0 | 3 total | Try it out |
| Registration | 0.1 $KTA one-time | 10 | All currencies, calculator, batch |
| Starter | 0.5 $KTA / 30 days | 50 | + compliance, history, entity validation |
| Pro | 5 $KTA / month | Unlimited | + real-time whale alerts, SLA guarantee |
| Business | 20 $KTA / month | Unlimited | + webhooks + batch priority + SLA contract |
| Enterprise | 100 $KTA / month | Unlimited | + dedicated support + custom contract |

Business and Enterprise: contact [@Elemzir on X](https://x.com/Elemzir)

---

## Business use cases

```
PAYROLL SYSTEM:
  GET /rate/batch?currencies=USD,EUR,SEK,JPY,AED,SGD,GBP
  Process all employee currencies in one call.

ACCOUNTING SOFTWARE:
  GET /rate/history?currency=SEK&days=90
  Get exact rate on invoice date for bookkeeping.

PAYMENT PROCESSOR:
  GET /calculate?amount=50000&from=USD&to=AED
  Exact KTA needed + fees + ready SDK code.

TREASURY MANAGEMENT:
  GET /quote?amount=1000000&from=EUR&to=USD&lock_seconds=300
  Lock rate while CFO approves large payment.

COMPLIANCE OFFICER:
  GET /validate?entity=5560000000&amount=500000&currency=SEK
  AML check + entity verification in one call.

AI AGENT:
  POST /mcp with tools/call
  Autonomous payment intelligence. Pays in $KTA. No human.
```

---

## Troubleshooting

```
Rate shows fallback    → Normal. 4 sources tried. Retry in 60s.
History unavailable    → CoinGecko rate limit. Retry in 60s.
Access denied          → Call activate_subscription with exact sending wallet.
Claude.ai connector    → Use URL: https://kta-oracle.vercel.app/mcp (NOT /sse)
Claude Desktop         → Use URL: https://kta-oracle.vercel.app/sse
Wrong currency code    → Use uppercase ISO: USD EUR SEK JPY GBP AED.
```

---

## Support

**Donate: https://kta-oracle.vercel.app/donate**
**Status: https://kta-oracle.vercel.app/status**
**GitHub: https://github.com/Elemzir/KTA-Oracle**

---

*KTA-Oracle · kta-oracle.vercel.app · Updated April 2026*
