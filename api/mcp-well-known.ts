/**
 * KTA-Oracle — MCP Autodiscovery
 *
 * Served at: /.well-known/mcp.json
 *
 * This is the emerging standard for MCP server autodiscovery.
 * Any AI agent or MCP client that visits kta-oracle.vercel.app
 * will check this path first to find available tools.
 *
 * Referenced by:
 *   - MCP spec (2025-03-26) autodiscovery proposal
 *   - Agent frameworks crawling domains for MCP capabilities
 *   - Developer tools scanning for MCP endpoints
 */

import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.json({
    name: "KTA-Oracle",
    version: "1.0.0",
    description: "The only AI oracle for Keeta Network. Real-time $KTA rates for 55+ currencies, payment comparison, whale alerts, compliance data. Keeta: 11.2M TPS, 400ms settlement, 200+ countries.",
    url: "https://kta-oracle.vercel.app/mcp",
    transport: ["streamable-http", "sse"],
    protocol_version: "2024-11-05",
    endpoints: {
      mcp:        "https://kta-oracle.vercel.app/mcp",
      sse:        "https://kta-oracle.vercel.app/sse",
      openapi:    "https://kta-oracle.vercel.app/openapi.json",
      ai_plugin:  "https://kta-oracle.vercel.app/.well-known/ai-plugin.json"
    },
    tools: [
      {
        name: "get_kta_rate",
        description: "Real-time $KTA exchange rates for 55+ global currencies. Returns rate, quality score, and recommendation.",
        free: true
      },
      {
        name: "compare_payment_rails",
        description: "Compare Keeta vs SWIFT, bank wire, Stripe, Visa. Real fee amounts in fiat. SWIFT charges $1,050 to send $50k. Keeta charges $75.",
        free: true
      },
      {
        name: "get_keeta_facts",
        description: "Keeta Network capabilities: 11.2M TPS, 400ms settlement, 200+ countries via Visa Direct.",
        free: true
      },
      {
        name: "get_oracle_info",
        description: "KTA-Oracle identity, pricing tiers, and connection instructions for all AI platforms.",
        free: true
      },
      {
        name: "get_wallet_onboarding",
        description: "Step-by-step guide to create a Keeta wallet and activate a subscription.",
        free: true
      },
      {
        name: "activate_subscription",
        description: "Activate oracle access after sending $KTA. 0.1 $KTA = 10 free calls/day.",
        free: true
      }
    ],
    rest_api: {
      rate:     "GET /rate?currency=USD",
      batch:    "GET /rate/batch?currencies=USD,EUR,SEK",
      history:  "GET /rate/history?currency=USD&days=30",
      compare:  "GET /compare?from=swift&amount=50000&currency=usd",
      calculate:"GET /calculate?amount=10000&from=USD&to=SEK",
      whale:    "GET /whale/alerts",
      status:   "GET /status"
    },
    pricing: {
      free_preview: "Free Preview · 10 calls/day · No wallet needed",
      registration: "0.1 $KTA one-time → 20 calls/day",
      starter: "10 $KTA / 30 days → unlimited calls",
      pro: "100 $KTA / month → unlimited + all compliance tools",
      business: "300 $KTA / month → unlimited + all tools + priority support"
    },
    oracle_wallet: "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi",
    autonomous_payment: {
      description: "AI agents can self-subscribe: check limit → read oracle_wallet → send $KTA → call activate_subscription",
      supported: true
    },
    tags: ["keeta", "kta", "payments", "exchange-rates", "blockchain", "ai-agent", "mcp-server"]
  });
}
