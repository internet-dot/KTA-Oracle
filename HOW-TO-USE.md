# KTA-Oracle — How to Use

> Complete guide. Every command. Every tool. Every endpoint.

---

## Quick start — no wallet needed

Open any of these in your browser right now:

```
https://kta-oracle.vercel.app/rate?currency=USD
https://kta-oracle.vercel.app/rate?currency=EUR
https://kta-oracle.vercel.app/rate?currency=SEK
https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd
https://kta-oracle.vercel.app/whale/alerts
https://kta-oracle.vercel.app/news/latest
https://kta-oracle.vercel.app/rails
```

---

## Rate endpoints

### Get live $KTA rate

```bash
# Single currency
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

# All 55+ currencies at once
GET /rate?currency=ALL

# With your wallet (for subscription check)
GET /rate?currency=USD&wallet=keeta_yourwallethere
```

**Response includes:**
- Live rate (CoinGecko → CoinPaprika → Coinbase → Kraken)
- Quality score (EXCELLENT / GOOD / NEUTRAL / HIGH / OVERPRICED)
- Best time of day to convert
- Fee example in fiat
- Data source and timestamp

---

## Payment comparison

### Compare Keeta vs legacy rails

```bash
# vs SWIFT
GET /compare?from=swift&amount=50000&currency=usd

# vs Bank wire
GET /compare?from=bankwire&amount=10000&currency=eur

# vs Stripe
GET /compare?from=stripe&amount=1000&currency=usd

# vs Visa cross-border
GET /compare?from=visa&amount=25000&currency=gbp

# All rails at once
GET /compare?from=all&amount=50000&currency=usd

# Different amounts
GET /compare?from=swift&amount=100000&currency=sek
GET /compare?from=swift&amount=1000&currency=jpy
```

**Response includes:**
- Legacy rail: fee in fiat, time, verdict
- Keeta: fee in fiat, time, verdict
- Exact savings in fiat
- Time saved
- Ready-to-share tweet text

---

## Whale detector

### Monitor large $KTA movements

```bash
# All whale alerts
GET /whale/alerts

# Filter by minimum amount
GET /whale/alerts?min_kta=50000

# Filter by limit
GET /whale/alerts?limit=5

# With your wallet (Pro = real-time)
GET /whale/alerts?wallet=keeta_yourwallet&min_kta=10000
```

**Response includes:**
- Alert level (medium / high / critical)
- Amount moved in KTA and USD
- From/to wallet (partial — privacy preserved)
- Classification (whale / mega_whale / institutional)
- Explorer link for verification
- Whether wallets are known system wallets

**Thresholds:**
```
Whale:       10,000+ KTA
Institutional: 50,000+ KTA
Mega whale:  100,000+ KTA
```

---

## News and market

### Keeta news feed

```bash
# Latest news and market data
GET /news/latest

# Filter by category
GET /news/latest?category=partnership
GET /news/latest?category=technology
GET /news/latest?category=corporate
GET /news/latest?category=network

# Limit results
GET /news/latest?limit=5
```

**Response includes:**
- Live $KTA market data (price, 24h change, volume, market cap)
- Market sentiment (BULLISH / NEUTRAL / BEARISH)
- Confirmed Keeta milestones with sources
- Official channel links
- Upcoming confirmed features

---

## Rails database

### All confirmed Keeta payment rails

```bash
# All rails
GET /rails

# Fiat rails only
GET /rails?type=fiat

# Blockchain rails only
GET /rails?type=blockchain

# Investment rails
GET /rails?type=investment

# Rails supporting a specific currency
GET /rails?currency=SEK
GET /rails?currency=USD
GET /rails?currency=EUR
```

**Response includes:**
- Confirmed rails with sources
- Speed, fee range, direction (send/receive)
- Countries supported
- Confidence level (confirmed vs expanding)
- Source URL and verification date

---

## Compliance

### Regional compliance data (requires registration)

```bash
# Deep data — Nordic countries
GET /compliance?region=SE    # Sweden — VAT, AML, law references
GET /compliance?region=NO    # Norway
GET /compliance?region=DK    # Denmark
GET /compliance?region=FI    # Finland
GET /compliance?region=IS    # Iceland
GET /compliance?region=FO    # Faroe Islands

# Standard data — other regions
GET /compliance?region=EU    # European Union
GET /compliance?region=UK    # United Kingdom
GET /compliance?region=US    # United States
GET /compliance?region=GLOBAL # Global principles

# Filter by section
GET /compliance?region=SE&section=vat
GET /compliance?region=SE&section=aml
GET /compliance?region=SE&section=regulators
```

---

## Business entity validation

### Validate business registration numbers

```bash
# Auto-detects country from format
GET /validate?entity=5560000000          # Swedish org number
GET /validate?entity=912345678           # Norwegian org number
GET /validate?entity=12345678            # Danish CVR
GET /validate?entity=1234567-8           # Finnish Y-tunnus

# With payment AML check
GET /validate?entity=5560000000&amount=100000&currency=SEK
```

---

## Oracle info

```bash
GET /discover        # Full oracle self-introduction
GET /identity        # Proof of Personality + signing
GET /stats           # Live oracle stats
GET /tools           # All 12 MCP tools listed
GET /heartbeat       # Health check
GET /onboard         # Wallet creation guide (HTML page)
GET /donate          # Donation page (HTML page)
GET /rails           # Rails database
```

---

## Connect as MCP server

### Claude Desktop config

```json
{
  "mcpServers": {
    "KTA-Oracle": {
      "command": "node",
      "args": ["C:\\path\\to\\KTA-Oracle\\dist\\index.js"],
      "env": { "KEETA_SEED": "your_seed_here" }
    }
  }
}
```

File location:
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`
- Mac: `~/Library/Application Support/Claude/claude_desktop_config.json`

### Claude.ai browser connector

```
Settings → Connectors → Add custom connector
Name: KTA-Oracle
URL:  https://kta-oracle.vercel.app/sse
```

### MCP JSON-RPC direct

```bash
# List all tools
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'

# Call a tool
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc":"2.0",
    "method":"tools/call",
    "params":{
      "name":"get_kta_rate",
      "arguments":{"currency":"USD"}
    },
    "id":2
  }'

# Get oracle info
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_oracle_info","arguments":{}},"id":3}'
```

### ChatGPT Custom GPT

```
Create GPT → Configure → Add Action
Import from URL: https://kta-oracle.vercel.app/openapi.json
```

### Smithery (one click)

```
smithery.ai → search "KTA-Oracle" → Connect to Claude
```

---

## Embed widget

### JavaScript widget (any website)

```html
<script src="https://kta-oracle.vercel.app/widget.js"></script>

<!-- Light theme -->
<div class="kta-oracle-widget" data-currency="USD"></div>

<!-- Dark theme -->
<div class="kta-oracle-widget" data-currency="EUR" data-theme="dark"></div>

<!-- Multiple currencies -->
<div class="kta-oracle-widget" data-currency="USD"></div>
<div class="kta-oracle-widget" data-currency="SEK"></div>
<div class="kta-oracle-widget" data-currency="JPY"></div>
```

### iFrame embed

```html
<!-- Light -->
<iframe
  src="https://kta-oracle.vercel.app/embed?currency=USD&theme=light"
  width="280"
  height="120"
  frameborder="0">
</iframe>

<!-- Dark -->
<iframe
  src="https://kta-oracle.vercel.app/embed?currency=SEK&theme=dark"
  width="280"
  height="120"
  frameborder="0">
</iframe>
```

---

## Get access

### Step 1 — Create Keeta wallet (free, 2 minutes)

```
Go to: wallet.keeta.com
Create wallet → save seed phrase securely
Your wallet starts with: keeta_
```

### Step 2 — Get $KTA

```
Coinbase:  coinbase.com → search KTA
Kraken:    kraken.com → search KTA
Aerodrome: aerodrome.finance (DEX on Base)
Current price: ~$0.17 USD per KTA
```

### Step 3 — Register

```
Send 0.1 $KTA to oracle wallet:
keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi

Include your wallet address in the memo.
Then call activate_subscription(your_wallet_address)
```

### Step 4 — Deep link (mobile)

Open Keeta Pay app and send directly:
```
keeta://pay?to=keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi&amount=0.1&memo=registration
```

Or visit: **https://kta-oracle.vercel.app/onboard**

---

## Pricing

| Tier | Price | Calls/day | Features |
|------|-------|-----------|---------|
| Free preview | 0 | 3 total | Try it out |
| Registration | 0.1 $KTA one-time | 10 | All currencies, basic features |
| Starter | 0.5 $KTA / 30 days | 50 | + compliance, entity validation |
| Pro | 5 $KTA / month | Unlimited | + real-time whale alerts, all features |

---

## Support the oracle

If KTA-Oracle saves you time or money:

**Donate at: https://kta-oracle.vercel.app/donate**

Any amount helps. Donations above 0.5 $KTA unlock Starter access.
Donations above 5 $KTA unlock Pro access.

---

## Troubleshooting

**Rate shows fallback**
→ Normal — oracle tries 4 sources. Fallback means all temporarily unavailable.
→ Try again in 60 seconds.

**Access denied after paying**
→ Call `activate_subscription(your_wallet_address)` with exact wallet you paid from.
→ Include wallet in memo when sending.

**Claude connector fails**
→ Try Smithery connection instead: smithery.ai → KTA-Oracle → Connect
→ Or use REST API directly.

**Wrong currency code**
→ Use uppercase 3-letter ISO codes: USD, EUR, SEK, JPY, GBP, AED
→ Full list at: /tools

---

*KTA-Oracle · github.com/Elemzir/KTA-Oracle · kta-oracle.vercel.app*
