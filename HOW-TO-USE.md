# KTA-Oracle — How to Use

> Complete guide. Every tool. Every endpoint. Every use case.
> Updated April 2026.

---

## Quick start — no wallet needed

```bash
# Live rate
curl https://kta-oracle.vercel.app/rate?currency=USD

# Payment calculator
curl "https://kta-oracle.vercel.app/calculate?amount=10000&from=USD&to=SEK"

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
# List all 16 tools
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

## MCP Tools — Complete Reference (16 tools)

### Free / Registration Tier (Free Preview: 10 calls/day · No wallet needed · Registration: 0.1 $KTA · 20 calls/day)

#### `get_kta_rate`
Live $KTA exchange rate for any of 55+ currencies. Returns rate, quality score, recommendation, fee example.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_kta_rate","arguments":{"currency":"USD"}},"id":1}'

# REST equivalent
curl https://kta-oracle.vercel.app/rate?currency=USD
curl https://kta-oracle.vercel.app/rate?currency=ALL    # All 55+ currencies
```

#### `compare_payment_rails`
Keeta vs SWIFT vs bank wire vs Stripe vs Visa. Real fee numbers for any amount.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"compare_payment_rails","arguments":{"from":"swift","amount":50000,"currency":"USD"}},"id":1}'

# REST equivalent
curl "https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd"
curl "https://kta-oracle.vercel.app/compare?from=all&amount=50000&currency=usd"
```

#### `get_keeta_facts`
Everything about Keeta Network: 11.2M TPS, 400ms settlement, Visa Direct, Eric Schmidt backing.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_keeta_facts","arguments":{}},"id":1}'
```

#### `get_oracle_info`
Oracle identity, pricing tiers, total calls served, and connection guide.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_oracle_info","arguments":{}},"id":1}'
```

#### `get_wallet_onboarding`
Step-by-step wallet creation + platform connection guide with working code.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_wallet_onboarding","arguments":{"platform":"claude"}},"id":1}'
# Platforms: claude, chatgpt, gemini, grok, api, general

# REST equivalent
curl https://kta-oracle.vercel.app/onboard
```

#### `activate_subscription`
**Step 1:** Send $KTA to the oracle wallet — include YOUR wallet address in the memo field.
**Step 2:** Call `activate_subscription` with your wallet address. Tier is resolved automatically based on amount sent.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"activate_subscription","arguments":{"wallet_address":"keeta_yourwallet"}},"id":1}'
```

#### `get_agent_onboarding`
**AI agents: call this first.** Complete autonomous onboarding — returns step-by-step working code to create a wallet, send KTA, and activate a subscription with zero human involvement.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_agent_onboarding","arguments":{"agent_type":"general"}},"id":1}'
# Agent types: general, cfo, ecommerce, payroll, treasury, marketplace
```

#### `get_legal_rights`
Legal declaration and full data usage policy.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_legal_rights","arguments":{"format":"full"}},"id":1}'
```

#### `get_kta_market_data` _(new)_
Live $KTA market data: price, market cap, 24h volume, price change %, circulating supply, ATH. Use before large conversions or treasury decisions.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_kta_market_data","arguments":{}},"id":1}'
```
Returns: `price_usd`, `change_24h`, `change_7d`, `market_cap`, `volume_24h`, `circulating_supply`, `ath`.

#### `get_sdk_snippet` _(new)_
Production-ready TypeScript/JavaScript code for any Keeta SDK operation. Returns working code — just `npm install @keetanetwork/keetanet-client` and run.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_sdk_snippet","arguments":{"operation":"send_kta","network":"main"}},"id":1}'
# Operations: create_wallet | send_kta | check_balance | atomic_swap | create_token | subscribe_oracle | read_history
# Networks: main | test
```

---

### Starter Tier (10 $KTA / 30 days — unlimited calls)

#### `get_exchange_instructions`
Complete payment calculator. Returns exact KTA needed, fee in fiat, all routes ranked, production SDK code, AML flags.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_exchange_instructions","arguments":{"amount":10000,"currency":"USD"}},"id":1}'

# REST equivalent
curl "https://kta-oracle.vercel.app/calculate?amount=10000&from=USD&to=SEK"
```

#### `get_currencies_by_region`
Browse all 55+ supported currencies organized by world region.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_currencies_by_region","arguments":{"region":"Europe"}},"id":1}'
# Regions: ALL, Americas, Europe, Asia Pacific, Middle East, Africa
```

#### `check_payment_status`
Verify a Keeta transaction was confirmed on-chain. 0.4s finality — atomic, no rollback.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"check_payment_status","arguments":{"transaction_id":"tx_abc123"}},"id":1}'
```

#### `get_anchor_info` _(new — Starter required)_
Keeta anchor ecosystem: FX swaps, cross-chain asset movement (Keeta ↔ Base/Ethereum/SWIFT/ACH), KYC identity verification, username resolution, push notifications. Use when planning cross-rail or cross-chain payment flows.
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_anchor_info","arguments":{"service":"all"}},"id":1}'
# Services: all | fx | kyc | asset_movement | username | notifications
```
Returns: available anchor services, SDK methods, integration guide, cross-chain destinations.

---

### Pro Tier (100 $KTA / month — unlimited + all compliance tools)

#### `validate_business_entity`
Deep business number validation with AML threshold check.
- Deep: SE (Org nr) · NO · DK (CVR) · FI (Y-tunnus) · IS · FO
- Format check: UK · US · DE · FR
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"validate_business_entity","arguments":{"entity_number":"5560000000","country_code":"SE","payment_amount":100000,"payment_currency":"SEK"}},"id":1}'

# REST equivalent
curl "https://kta-oracle.vercel.app/validate?entity=5560000000&amount=100000&currency=SEK"
```

#### `get_compliance`
Regional compliance intelligence — VAT rates, AML thresholds, payment law.
- Deep: SE · NO · DK · FI · IS · FO
- Standard: EU · UK · US · Global
```bash
curl -X POST https://kta-oracle.vercel.app/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_compliance","arguments":{"region":"SE","section":"aml"}},"id":1}'
# Sections: all, vat, aml, trade, invoicing, rails, regulators

# REST equivalent
curl "https://kta-oracle.vercel.app/compliance?region=SE&section=aml"
```

---

### Business Tier (300 $KTA / month — all tools + priority support)

All 16 tools included. Same tool access as Pro plus priority support and direct line to [@Elemzir on X](https://x.com/Elemzir).

---

## REST API Reference

```bash
GET  /rate?currency=USD        Live $KTA rate with quality score
GET  /rate/batch?currencies=   Up to 20 currencies in one call
GET  /rate/history?currency=   Historical rates for accounting
GET  /calculate                Payment calculator — KTA needed + fees + SDK
GET  /quote                    FX rate lock up to 300 seconds
GET  /compare?from=swift       Payment rail comparison
GET  /compliance?region=SE     Regulatory compliance data
GET  /validate?entity=         Business entity validation + AML
GET  /status                   Live uptime + SLA guarantees
GET  /onboard                  Wallet creation guide
GET  /stats                    Live oracle statistics
GET  /donate                   Support the oracle
GET  /widget.js                Embeddable rate widget
GET  /embed?currency=USD       iFrame rate widget
GET  /sse                      MCP SSE stream (Claude Desktop)
GET  /mcp                      MCP Streamable HTTP (Claude.ai browser)
POST /mcp                      MCP JSON-RPC endpoint
GET  /openapi.json             OpenAPI spec (ChatGPT)
GET  /terms                    Terms of Service
GET  /privacy                  Privacy Policy
GET  /legal                    Legal declaration
```

---

## Built-in Reasoning

KTA-Oracle does not just return raw data — several tools include a `reasoning` field that tells AI agents what to do with the data. No external LLM required.

| Tool | What reasoning provides |
|------|------------------------|
| `get_kta_rate` | Whether the rate is high/low vs recent baseline; whether it's a good time to convert |
| `get_exchange_instructions` | Fee justification, route recommendation, AML flags decoded into plain English |
| `compare_payment_rails` | Which rail to use and why — with savings in dollars |
| `get_compliance` | VAT and AML thresholds decoded; action required vs informational |
| `get_kta_market_data` | Market trend interpretation (bullish/bearish/neutral), volume signal, treasury timing advice |

**Example response (get_kta_rate):**
```json
{
  "currency": "USD",
  "rate": 0.008432,
  "reasoning": {
    "summary": "Rate is within normal range. No special action needed.",
    "action": "PROCEED",
    "detail": "24h change is +1.2% — stable. Quality score: 98. Source: primary feed."
  },
  "_oracle": {
    "calls_remaining": 7,
    "next_step": "3 free preview calls left. Register (0.1 $KTA, one-time) → 20 calls/day, unlocked instantly."
  }
}
```

Agents can use the `reasoning.action` field directly in decision logic: `PROCEED`, `WAIT`, `FLAG_AML`, `UPGRADE_TIER`, etc.

The `_oracle` footer is included on every response — agents always know how many calls remain and what to do next before they hit a limit.

---

## Business Use Cases

**Payroll system**
```bash
# Get rates for all employee currencies by region
curl -X POST https://kta-oracle.vercel.app/mcp \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_currencies_by_region","arguments":{"region":"ALL"}},"id":1}'
```

**Payment processor**
```bash
# Exact KTA + fees + SDK code
curl -X POST https://kta-oracle.vercel.app/mcp \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"get_exchange_instructions","arguments":{"amount":50000,"currency":"USD"}},"id":1}'
```

**Treasury / CFO**
```bash
# Compare all rails before approving large transfer
curl -X POST https://kta-oracle.vercel.app/mcp \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"compare_payment_rails","arguments":{"from":"all","amount":1000000,"currency":"EUR"}},"id":1}'
```

**Compliance officer**
```bash
# AML check + entity verification
curl -X POST https://kta-oracle.vercel.app/mcp \
  -d '{"jsonrpc":"2.0","method":"tools/call","params":{"name":"validate_business_entity","arguments":{"entity_number":"5560000000","country_code":"SE","payment_amount":500000,"payment_currency":"SEK"}},"id":1}'
```

**AI agent — autonomous payments**
```bash
# Full autonomous workflow (no human needed)
POST /mcp
# get_agent_onboarding      → START HERE: wallet creation + payment + activation code
# get_oracle_info           → discover capabilities + pricing
# get_kta_rate(USD)         → check live rate
# get_kta_market_data       → market cap, volume, price change (treasury decisions)
# compare_payment_rails     → justify savings
# get_sdk_snippet(send_kta) → production code for your runtime (Registration+)
# get_exchange_instructions → exact execution plan + SDK code (Starter+)
# get_anchor_info(fx)       → cross-chain/cross-rail routes (Starter+)
# activate_subscription     → unlock full access after sending KTA
```

---

## Batch rates (REST)
```bash
GET /rate/batch?currencies=USD,EUR,SEK,JPY,AED,SGD,GBP,NOK
```
Ideal for payroll systems and accounting software needing multiple rates simultaneously.

## Historical rates (REST)
```bash
GET /rate/history?currency=USD&days=30
GET /rate/history?currency=SEK&days=90
GET /rate/history?currency=EUR&days=365
```
Returns daily closing rates. Use for invoice date reconciliation, tax reporting, and bookkeeping.

## FX Rate Lock (REST)
```bash
GET /quote?amount=50000&from=USD&to=SEK&lock_seconds=300
```
Response includes: `quote_id`, locked rate, `expires_at`, KTA needed, SDK code to execute.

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

## Get Access

### Registration (20 calls/day)
```
Step 1: wallet.keeta.com — create free wallet (2 minutes)
Step 2: Buy $KTA on Coinbase or Kraken
Step 3: Send 0.1 $KTA to:
        keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi
Step 4: Call activate_subscription(your_wallet_address)
Step 5: Get 20 calls/day instantly

Mobile deep link:
keeta://pay?to=keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi&amount=0.1&memo=registration

Full guide: https://kta-oracle.vercel.app/onboard
```

### Upgrade to a paid tier (unlimited calls)

| Tier | Send | Gets you |
|------|------|----------|
| Starter | 10 $KTA | Unlimited calls + calculator + currencies + payment status (30 days) |
| Pro | 100 $KTA | Unlimited calls + all compliance tools (monthly) |
| Business | 300 $KTA | All 16 tools + priority support (monthly) |

Send to the oracle wallet with your wallet address in the memo, then call `activate_subscription(your_wallet_address)`.

> Any amount is accepted — your tier is resolved automatically based on how much you send. Higher amounts always unlock higher tiers.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Rate shows "fallback" | Normal — 4 sources tried. Retry in 60s. |
| `get_kta_market_data` returns "unavailable" fields | CoinGecko rate limit hit — wait 60s and retry. Values fall back to cached rate. |
| Free Preview exhausted | Send 0.1 $KTA to the oracle wallet with your wallet address in the memo, then call `activate_subscription("your_wallet")`. Takes 2 minutes. |
| `get_sdk_snippet` access denied | Included in Free Preview (10 calls/day, no wallet) — if blocked, Free Preview is exhausted. Register: 0.1 $KTA. |
| `get_anchor_info` access denied | Requires Starter subscription (10 $KTA / 30 days). |
| Access denied on compliance/validate | Requires Pro subscription (100 $KTA / month). |
| `reasoning` field missing from response | Not all tools include reasoning. Tools with reasoning: `get_kta_rate`, `get_exchange_instructions`, `compare_payment_rails`, `get_compliance`, `get_kta_market_data`. |
| Tool not found | Check spelling — all tool names are lowercase with underscores. |
| Claude.ai connector fails | Use URL: `https://kta-oracle.vercel.app/mcp` (NOT `/sse`) |
| Claude Desktop not connecting | Use URL: `https://kta-oracle.vercel.app/sse` (NOT `/mcp`) |
| Wrong currency result | Use uppercase ISO 4217 codes: `USD` `EUR` `SEK` `JPY` `GBP` `AED` |
| activate_subscription fails | wallet_address must start with `keeta_` |
| `get_sdk_snippet` returns wrong network | Pass `"network":"test"` for testnet, `"network":"main"` for mainnet (default). |

---

## Support

- **Status:** [kta-oracle.vercel.app/status](https://kta-oracle.vercel.app/status)
- **Donate:** [kta-oracle.vercel.app/donate](https://kta-oracle.vercel.app/donate)
- **GitHub:** [github.com/Elemzir/KTA-Oracle](https://github.com/Elemzir/KTA-Oracle)
- **Contact:** [@Elemzir on X](https://x.com/Elemzir)

---

*KTA-Oracle · kta-oracle.vercel.app · Updated April 2026*
