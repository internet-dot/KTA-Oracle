# KTA-Oracle — How to Use

> Complete guide. Every tool. Every endpoint. Every use case.
> Updated April 2026.

---

## Quick start — no wallet needed

```bash
# Live rate
curl https://kta-oracle.vercel.app/rate?currency=USD

# Batch rates
curl "https://kta-oracle.vercel.app/rate/batch?currencies=USD,EUR,SEK,JPY,AED"

# Historical rates (30 days)
curl "https://kta-oracle.vercel.app/rate/history?currency=USD&days=30"

# Payment calculator
curl "https://kta-oracle.vercel.app/calculate?amount=10000&from=USD&to=SEK"

# Compare vs SWIFT
curl "https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd"

# Whale alerts
curl https://kta-oracle.vercel.app/whale/alerts

# Rails + blockchain anchors
curl "https://kta-oracle.vercel.app/rails?type=blockchain"

# Live status
curl https://kta-oracle.vercel.app/status
```

---

## Connect as MCP

### Claude.ai (browser + mobile) — Recommended
```
Settings → Integrations → Add MCP server
URL: https://kta-oracle.vercel.app/mcp
```
> Uses Streamable HTTP transport. No timeout, works instantly on Vercel.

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
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Mac:** `~/Library/Application Support/Claude/claude_desktop_config.json`

### MCP JSON-RPC
```bash
# List all 12 tools
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'

# Call a tool
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_kta_rate","arguments":{"currency":"USD"}},"id":2}'
```

### ChatGPT Custom GPT
```
Create GPT → Configure → Add Action
Import from URL: https://kta-oracle.vercel.app/openapi.json
```

### Smithery
```
smithery.ai → search KTA-Oracle → Connect to Claude
```

### Agentverse
```
https://agentverse.ai/agents/details/agent1qdgs7tvldufctgun20dfkfpjnxwahn8r8zdggp8zjjmw3tpg57alcflxyu4/profile
Chat directly — no setup needed.
Understands plain English: "What is KTA in USD?" / "Compare SWIFT vs Keeta"
```

---

## Rate Endpoints

### Single currency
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
GET /rate?currency=ALL        # All 55+ currencies

# With wallet (checks subscription)
GET /rate?currency=USD&wallet=keeta_yourwallet
```

### Batch rates (up to 20 currencies)
```bash
GET /rate/batch?currencies=USD,EUR,SEK,JPY,AED,SGD,GBP,NOK

# POST method
curl -X POST https://kta-oracle.vercel.app/rate/batch \
  -H "Content-Type: application/json" \
  -d '{"currencies":["USD","EUR","SEK","JPY","AED","GBP"]}'
```
Ideal for payroll systems and accounting software needing multiple rates simultaneously.

### Historical rates (accounting + tax)
```bash
GET /rate/history?currency=USD&days=30
GET /rate/history?currency=SEK&days=90
GET /rate/history?currency=EUR&days=365
```
Returns daily closing rates. Use for invoice date reconciliation, tax reporting, and bookkeeping.

---

## Payment Calculator

```bash
# Basic
GET /calculate?amount=10000&from=USD&to=SEK

# With recipient country
GET /calculate?amount=50000&from=EUR&to=AED&recipient_country=UAE

# POST method
curl -X POST https://kta-oracle.vercel.app/calculate \
  -H "Content-Type: application/json" \
  -d '{"amount":10000,"from":"USD","to":"SEK"}'
```

Response includes:
- Exact KTA amount needed
- All applicable fees
- Recommended payment route
- Ready-to-use SDK code

---

## FX Rate Lock

```bash
# Lock rate for 300 seconds
GET /quote?amount=50000&from=USD&to=SEK&lock_seconds=300

# POST method
curl -X POST https://kta-oracle.vercel.app/quote \
  -H "Content-Type: application/json" \
  -d '{"amount":50000,"from":"USD","to":"SEK","lock_seconds":300}'
```

Response includes: `quote_id`, locked rate, `expires_at`, KTA needed, SDK code to execute.
Use when a business needs to approve a payment before execution — rate is guaranteed until expiry.

---

## Payment Rail Comparison

```bash
GET /compare?from=swift&amount=50000&currency=usd
GET /compare?from=bankwire&amount=10000&currency=eur
GET /compare?from=stripe&amount=1000&currency=usd
GET /compare?from=visa&amount=25000&currency=gbp
GET /compare?from=all&amount=50000&currency=usd    # Compare all rails
```

Shows real fee comparison: Keeta vs SWIFT vs Stripe vs Visa for any amount.

---

## Whale Alerts

```bash
GET /whale/alerts
GET /whale/alerts?min_kta=50000
GET /whale/alerts?limit=5
GET /whale/alerts?wallet=keeta_yourwallet&min_kta=10000
```

| Threshold | Label |
|-----------|-------|
| 10,000 KTA | Whale |
| 50,000 KTA | Institutional |
| 100,000 KTA | Mega whale |

---

## News & Market Data

```bash
GET /news/latest
GET /news/latest?category=partnership
GET /news/latest?category=technology
GET /news/latest?category=corporate
GET /news/latest?category=network
GET /news/latest?limit=5
```

---

## Rails & Blockchain Anchors

```bash
GET /rails                       # All rails
GET /rails?type=fiat             # Fiat rails only
GET /rails?type=blockchain       # Blockchain anchors
GET /rails?type=stablecoins      # USDC + EURC
GET /rails?type=investment       # Treasury + stocks + atomic swaps
GET /rails?type=tokenized        # 23 tokenized currencies
```

**Confirmed blockchain anchors:**
- Base (Ethereum L2) — KTA token lives here
- USDC + EURC via Circle — confirmed by Keeta

**Connectable:** Ethereum, Solana, Bitcoin, Polygon, Arbitrum, Optimism, BNB Chain, Avalanche

---

## Compliance Data

```bash
GET /compliance?region=SE         # Sweden — deep
GET /compliance?region=NO         # Norway — deep
GET /compliance?region=DK         # Denmark — deep
GET /compliance?region=FI         # Finland — deep
GET /compliance?region=IS         # Iceland — deep
GET /compliance?region=FO         # Faroe Islands — deep
GET /compliance?region=EU         # European Union — standard
GET /compliance?region=UK         # United Kingdom — standard
GET /compliance?region=US         # United States — standard
GET /compliance?region=GLOBAL     # Global overview
GET /compliance?region=SE&section=vat    # Specific section
GET /compliance?region=SE&section=aml
```

---

## Business Entity Validation

```bash
GET /validate?entity=5560000000            # Swedish org number
GET /validate?entity=912345678             # Norwegian org number
GET /validate?entity=12345678              # Danish CVR
GET /validate?entity=1234567-8             # Finnish Y-tunnus

# With AML check
GET /validate?entity=5560000000&amount=100000&currency=SEK
```

---

## Status Page

```bash
GET /status
```

Shows live uptime for all services. Auto-refreshes every 60 seconds.

**SLA guarantees (Pro and above):**
- 99.9% uptime
- Rate data refreshed every 60 seconds
- Whale alert latency: within 5 minutes
- 4-source rate fallback chain

---

## Business Use Cases

**Payroll system**
```bash
GET /rate/batch?currencies=USD,EUR,SEK,JPY,AED,SGD,GBP
# Process all employee currencies in one call.
```

**Accounting software**
```bash
GET /rate/history?currency=SEK&days=90
# Get exact rate on invoice date for bookkeeping.
```

**Payment processor**
```bash
GET /calculate?amount=50000&from=USD&to=AED
# Exact KTA needed + fees + ready SDK code.
```

**Treasury management**
```bash
GET /quote?amount=1000000&from=EUR&to=USD&lock_seconds=300
# Lock rate while CFO approves large payment.
```

**Compliance officer**
```bash
GET /validate?entity=5560000000&amount=500000&currency=SEK
# AML check + entity verification in one call.
```

**AI agent**
```bash
POST /mcp
# tools/call → get_kta_rate, compare_payment_rails, get_whale_alerts
# Autonomous payment intelligence. Pays in $KTA. No human needed.
```

---

## Get Access

```
Step 1: wallet.keeta.com — create free wallet (2 minutes)
Step 2: Buy $KTA on Coinbase or Kraken
Step 3: Send 0.1 $KTA to:
        keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi
Step 4: Call activate_subscription(your_wallet_address)
Step 5: Get 10 free calls/day instantly

Mobile deep link:
keeta://pay?to=keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi&amount=0.1&memo=registration

Full guide: https://kta-oracle.vercel.app/onboard
```

---

## Embed Widget

```html
<script src="https://kta-oracle.vercel.app/widget.js"></script>
<div class="kta-oracle-widget" data-currency="USD"></div>
<div class="kta-oracle-widget" data-currency="SEK" data-theme="dark"></div>

<!-- iFrame -->
<iframe
  src="https://kta-oracle.vercel.app/embed?currency=USD&theme=light"
  width="280"
  height="120"
  frameborder="0">
</iframe>
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Rate shows "fallback" | Normal — 4 sources tried. Retry in 60s. |
| History unavailable | CoinGecko rate limit. Retry in 60s. |
| Access denied | Call `activate_subscription` with exact sending wallet address. |
| Claude.ai connector fails | Use URL: `https://kta-oracle.vercel.app/mcp` (NOT `/sse`) |
| Claude Desktop not connecting | Use URL: `https://kta-oracle.vercel.app/sse` (NOT `/mcp`) |
| Wrong currency result | Use uppercase ISO 4217 codes: `USD` `EUR` `SEK` `JPY` `GBP` `AED` |
| Quote expired | Request a new quote — maximum lock is 300 seconds |

---

## Support

- **Status:** [kta-oracle.vercel.app/status](https://kta-oracle.vercel.app/status)
- **Donate:** [kta-oracle.vercel.app/donate](https://kta-oracle.vercel.app/donate)
- **GitHub:** [github.com/Elemzir/KTA-Oracle](https://github.com/Elemzir/KTA-Oracle)
- **Contact:** [@Elemzir on X](https://x.com/Elemzir)

---

*KTA-Oracle · kta-oracle.vercel.app · Updated April 2026*
