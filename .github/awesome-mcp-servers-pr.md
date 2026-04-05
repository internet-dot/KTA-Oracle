# PR template for punkpeye/awesome-mcp-servers

Copy this into your PR at: https://github.com/punkpeye/awesome-mcp-servers/edit/main/README.md

---

## PR Title
`Add KTA-Oracle — Keeta Network payment intelligence oracle`

## Find this section in README.md
Look for the **Finance** or **Payments** category. If it doesn't exist, add it under the appropriate section.

## Add this line
```
- [KTA-Oracle](https://github.com/Elemzir/KTA-Oracle) - Real-time $KTA payment oracle for Keeta Network. Live rates for 55+ currencies, SWIFT vs Keeta comparison, whale alerts, compliance data. 11.2M TPS, 400ms settlement, 200+ countries. Works with Claude, ChatGPT, Gemini, Grok.
```

## PR Description (paste this)
```
Adding KTA-Oracle — a live, production MCP server for Keeta Network payment intelligence.

**What it does:**
- Real-time $KTA exchange rates for 55+ global currencies
- Payment comparison: Keeta vs SWIFT vs Stripe vs Visa (real fee amounts)
- Whale detector — large $KTA on-chain movement alerts
- Compliance data: SE, NO, DK, FI, IS, EU, UK, US
- Historical rates for accounting and tax
- Payment calculator with ready SDK code

**Endpoints:**
- MCP (Streamable HTTP): https://kta-oracle.vercel.app/mcp
- MCP (SSE): https://kta-oracle.vercel.app/sse
- REST: https://kta-oracle.vercel.app/rate?currency=USD

**Status:** Live on Vercel, listed on Smithery / Glama / mcp.so / Agentverse
**License:** MIT
```

## Steps
1. Go to: https://github.com/punkpeye/awesome-mcp-servers
2. Click README.md → Edit (pencil icon)
3. Find the Finance/Payments section (or Miscellaneous)
4. Paste the line above
5. Submit PR with the title and description above
