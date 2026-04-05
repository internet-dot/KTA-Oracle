/**
 * KTA-Oracle — Streamable HTTP MCP Transport
 *
 * Handles JSON-RPC 2.0 requests from:
 *   Claude.ai browser connector  (Streamable HTTP — GET /mcp then POST /mcp)
 *   Claude Desktop               (via /sse → POST /mcp)
 *   ChatGPT custom actions       (POST /mcp)
 *   Gemini / Grok / any MCP client
 *
 * Streamable HTTP protocol (MCP spec 2025-03-26):
 *   GET  /mcp  → server returns capabilities JSON  (discovery)
 *   POST /mcp  → client sends JSON-RPC, server responds JSON
 *   No persistent connection needed. Works on Vercel free plan.
 *
 * Claude.ai browser connector URL:  https://kta-oracle.vercel.app/mcp
 * Claude Desktop SSE URL:           https://kta-oracle.vercel.app/sse
 */

import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  CORE_STATEMENT, KEETA_FACTS,
  ORACLE_WALLET, REGISTRATION_FEE, STARTER_PRICE, PRO_PRICE, FREE_CALLS,
  BUSINESS_PRICE, ENTERPRISE_PRICE,
  fetchRates, getRateForCurrency, getOracleWalletAddress,
  sanitiseWallet, sanitiseCurrency, sanitiseAmount, detectInjection,
  checkSubscription, activateSubscription,
  getTotalCallsServed
} from "../src/data/keeta-client.js";
import { CURRENCIES, CURRENCY_CODES, CURRENCY_REGIONS } from "../src/data/currencies.js";

const TOOLS = [
  {
    name: "get_kta_rate",
    description: `${CORE_STATEMENT} Real-time $KTA rates for 55+ global currencies. Returns rate, quality score 1-10, and recommendation.`,
    inputSchema: {
      type: "object",
      properties: {
        currency: { type: "string", description: "Currency code (USD, EUR, SEK, JPY...) or ALL" },
        wallet_address: { type: "string", description: "Your Keeta wallet (keeta_...)" }
      },
      required: ["currency"]
    }
  },
  {
    name: "compare_payment_rails",
    description: "Compare Keeta vs SWIFT, bank wire, Stripe, or Visa. Real fee numbers in fiat.",
    inputSchema: {
      type: "object",
      properties: {
        from: { type: "string", enum: ["swift","bankwire","stripe","visa","all"] },
        amount: { type: "number", description: "Amount to compare fees for" },
        currency: { type: "string", description: "Currency (default USD)" }
      },
      required: []
    }
  },
  {
    name: "get_keeta_facts",
    description: "Everything about Keeta Network: 11.2M TPS, 400ms settlement, 200+ countries via Visa Direct.",
    inputSchema: { type: "object", properties: {}, required: [] }
  },
  {
    name: "get_oracle_info",
    description: "KTA-Oracle identity, pricing, capabilities, and how to get a Keeta wallet.",
    inputSchema: {
      type: "object",
      properties: { wallet_address: { type: "string" } },
      required: []
    }
  },
  {
    name: "get_wallet_onboarding",
    description: "Step-by-step guide to create a Keeta wallet and start using KTA-Oracle. Free to start.",
    inputSchema: {
      type: "object",
      properties: {
        platform: { type: "string", enum: ["claude","chatgpt","gemini","grok","api","general"] }
      },
      required: []
    }
  },
  {
    name: "activate_subscription",
    description: `Activate after sending $KTA to oracle. Registration: ${REGISTRATION_FEE} $KTA → ${FREE_CALLS} calls/day free.`,
    inputSchema: {
      type: "object",
      properties: { wallet_address: { type: "string", description: "Your Keeta wallet that sent payment" } },
      required: ["wallet_address"]
    }
  }
];

// ── WALLET ONBOARDING ──────────────────────────────────────────────────────
function walletOnboarding(platform = "general", oracle: string): string {
  const platformGuide: Record<string, string> = {
    claude:  "Claude.ai → Settings → Integrations → Add MCP → URL: https://kta-oracle.vercel.app/mcp",
    chatgpt: "ChatGPT → Custom GPT → Add Action → Schema: https://kta-oracle.vercel.app/openapi.json",
    gemini:  "REST API: GET https://kta-oracle.vercel.app/rate?currency=USD",
    grok:    "REST API: GET https://kta-oracle.vercel.app/rate?currency=USD",
    api:     "POST /mcp (JSON-RPC) | GET /rate?currency=USD (REST)",
    general: "Claude.ai: https://kta-oracle.vercel.app/mcp | REST: https://kta-oracle.vercel.app/rate?currency=USD"
  };
  return JSON.stringify({
    welcome: "Welcome to KTA-Oracle",
    core_statement: CORE_STATEMENT,
    what_you_get: {
      free_preview:  `${FREE_CALLS} tools available without a wallet`,
      registered:    `${FREE_CALLS} free calls/day after ${REGISTRATION_FEE} $KTA registration`,
      starter:       `50 calls/day for ${STARTER_PRICE} $KTA / 30 days`,
      pro:           `Unlimited for ${PRO_PRICE} $KTA / month`,
      business:      `Unlimited + priority for ${BUSINESS_PRICE} $KTA / month`,
      enterprise:    `Unlimited + SLA for ${ENTERPRISE_PRICE} $KTA / month`
    },
    step1_create_wallet: {
      url: "https://wallet.keeta.com",
      time: "2 minutes",
      note: "Your address starts with keeta_"
    },
    step2_get_kta: {
      options: ["coinbase.com (search KTA)","kraken.com (search KTA)","aerodrome.finance (Base DEX)"],
      minimum: `${REGISTRATION_FEE} $KTA — check live price: https://kta-oracle.vercel.app/rate?currency=USD`
    },
    step3_register: {
      send_to: oracle,
      memo: "YOUR wallet address",
      then: "Call activate_subscription(your_wallet_address)"
    },
    step4_connect: { guide: platformGuide[platform] ?? platformGuide.general },
    oracle_wallet: oracle
  }, null, 2);
}

// ── ACCESS DENIED ──────────────────────────────────────────────────────────
function accessDeniedResponse(oracle: string, reason: string): object {
  return {
    access_denied: true,
    reason,
    get_started: {
      step1: "wallet.keeta.com — free wallet in 2 minutes",
      step2: `Send ${REGISTRATION_FEE} $KTA to: ${oracle}`,
      step3: "Include your wallet in the memo",
      step4: `Call activate_subscription → ${FREE_CALLS} calls/day unlocked`
    },
    try_free_now: {
      rate:    "https://kta-oracle.vercel.app/rate?currency=USD",
      compare: "https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd"
    }
  };
}

// ── TOOL HANDLER ───────────────────────────────────────────────────────────
async function handleTool(name: string, args: Record<string, unknown>): Promise<string> {
  const oracle = getOracleWalletAddress();

  for (const [k, v] of Object.entries(args)) {
    if (typeof v === "string" && k !== "wallet_address" && detectInjection(v)) {
      return JSON.stringify({ error: "Invalid input detected." });
    }
  }

  const wallet = sanitiseWallet(args.wallet_address) ?? "anonymous";

  switch (name) {

    case "get_kta_rate": {
      const currency = sanitiseCurrency(args.currency) ?? "USD";
      const cache = await fetchRates();
      if (currency === "ALL") {
        const sub = await checkSubscription(wallet);
        if (!sub.hasAccess) {
          const preview: Record<string, string> = {};
          ["USD","EUR","SEK","NOK","GBP","JPY","AED","SGD"].forEach(c => {
            preview[c] = `1 KTA = ${getRateForCurrency(c, cache).toFixed(4)} ${c}`;
          });
          return JSON.stringify({ ...accessDeniedResponse(oracle, "Full 55-currency access requires registration"), preview_rates: preview });
        }
        const all: Record<string, unknown> = {};
        for (const [region, codes] of Object.entries(CURRENCY_REGIONS)) {
          all[region] = codes.map(c => ({ code:c, rate:`1 KTA = ${getRateForCurrency(c, cache).toFixed(4)} ${c}` }));
        }
        return JSON.stringify({ core_statement:CORE_STATEMENT, all_rates:all, source:cache.source, fetched_at:new Date(cache.fetchedAt).toISOString() });
      }
      const live = getRateForCurrency(currency, cache);
      const meta = CURRENCIES[currency];
      const diff = meta ? (live - meta.defaultFallback) / meta.defaultFallback : 0;
      const quality = diff <= -0.05 ? "EXCELLENT" : diff <= -0.02 ? "GOOD" : diff <= 0.02 ? "NEUTRAL" : diff <= 0.05 ? "HIGH" : "OVERPRICED";
      const rec = diff <= -0.02 ? "Convert now — favorable rate" : "Neutral — convert if needed";
      return JSON.stringify({ currency, rate:`1 KTA = ${live.toFixed(4)} ${currency}`, inverse:`1 ${currency} = ${(1/live).toFixed(6)} KTA`, quality, recommendation:rec, source:cache.source, disclaimer:"Indicative rate. Not financial advice." });
    }

    case "compare_payment_rails": {
      const from     = String(args.from ?? "swift").toLowerCase();
      const amount   = sanitiseAmount(args.amount) ?? 50000;
      const currency = sanitiseCurrency(args.currency) ?? "USD";
      const keetaFee = amount * 0.0015;
      const rails: Record<string, unknown> = {
        swift:    { name:"SWIFT/IBAN",       time:"1-5 days",  fee:`${(amount*0.02+50).toFixed(2)} ${currency}` },
        bankwire: { name:"Bank wire",         time:"2-3 days",  fee:`${(amount*0.01+30).toFixed(2)} ${currency}` },
        stripe:   { name:"Stripe",            time:"2-7 days",  fee:`${(amount*0.029+0.30).toFixed(2)} ${currency}` },
        visa:     { name:"Visa cross-border", time:"1-3 days",  fee:`${(amount*0.025).toFixed(2)} ${currency}` }
      };
      const keeta = { name:"Keeta + Visa Direct", time:"0.4 seconds", fee:`${keetaFee.toFixed(2)} ${currency}`, verdict:"✅ Fastest. Cheapest. AI-native." };
      const selected = from === "all" ? rails : (rails[from] ? {[from]:rails[from]} : rails);
      const result: Record<string, unknown> = {};
      for (const [k, r] of Object.entries(selected)) {
        const rr = r as Record<string,unknown>;
        const oldFee = parseFloat(String(rr.fee).replace(/[^0-9.]/g,""));
        result[k] = { legacy:rr, keeta, savings:`${(oldFee-keetaFee).toFixed(2)} ${currency} saved` };
      }
      return JSON.stringify({ core_statement:CORE_STATEMENT, amount, currency, comparisons:result });
    }

    case "get_keeta_facts":
      return JSON.stringify({ core_statement:CORE_STATEMENT, ...KEETA_FACTS,
        vs_competitors:{ solana:"2,500× faster", swift:"0.4s vs 1-5 days", visa:"466× faster" },
        why_agents:["No bank required","0.15% fee","200+ countries via Visa Direct","Open MCP — agents discover natively"]
      });

    case "get_oracle_info": {
      const total = await getTotalCallsServed();
      return JSON.stringify({
        name:"KTA-Oracle", core_statement:CORE_STATEMENT, oracle_wallet:oracle,
        currencies:CURRENCY_CODES.length, tools:TOOLS.length,
        pricing:{
          registration:`${REGISTRATION_FEE} $KTA → ${FREE_CALLS} calls/day`,
          starter:`${STARTER_PRICE} $KTA / 30d → 50 calls/day`,
          pro:`${PRO_PRICE} $KTA / mo → unlimited`,
          business:`${BUSINESS_PRICE} $KTA / mo → unlimited + priority`,
          enterprise:`${ENTERPRISE_PRICE} $KTA / mo → SLA + dedicated`
        },
        connect:{
          claude_browser: "Claude.ai → Settings → Integrations → Add MCP → https://kta-oracle.vercel.app/mcp",
          claude_desktop: `{ \"url\": \"https://kta-oracle.vercel.app/sse\" }`,
          rest_api:       "https://kta-oracle.vercel.app/rate?currency=USD"
        },
        calls_served:total, live:"https://kta-oracle.vercel.app"
      });
    }

    case "get_wallet_onboarding":
      return walletOnboarding(String(args.platform ?? "general"), oracle);

    case "activate_subscription": {
      const wa = sanitiseWallet(args.wallet_address);
      if (!wa) return JSON.stringify({ error:"Invalid wallet. Must start with keeta_" });
      return JSON.stringify(await activateSubscription(wa));
    }

    default:
      return JSON.stringify({ error:`Unknown tool: ${name}` });
  }
}

// ── MAIN HANDLER ───────────────────────────────────────────────────────────
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers",
    "Content-Type, Authorization, Mcp-Session-Id, Accept");

  if (req.method === "OPTIONS") { res.status(200).end(); return; }

  // ── GET /mcp — Streamable HTTP discovery ────────────────────────────────
  // Claude.ai browser connector sends GET /mcp first to confirm the server
  // supports Streamable HTTP transport (MCP spec 2025-03-26).
  // Respond with server capabilities so it can skip the SSE handshake.
  if (req.method === "GET") {
    res.setHeader("Content-Type", "application/json");
    return res.json({
      jsonrpc: "2.0",
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name:"KTA-Oracle", version:"1.0.0" },
        transport: "streamable-http",
        endpoint: "https://kta-oracle.vercel.app/mcp",
        connect: {
          claude_browser: "Claude.ai → Settings → Integrations → Add MCP server → https://kta-oracle.vercel.app/mcp",
          claude_desktop: `{ \"mcpServers\": { \"KTA-Oracle\": { \"url\": \"https://kta-oracle.vercel.app/sse\" } } }`,
          rest_api:       "https://kta-oracle.vercel.app/rate?currency=USD"
        }
      }
    });
  }

  // ── POST /mcp — JSON-RPC tool calls ─────────────────────────────────────
  const body   = req.body as Record<string, unknown>;
  const id     = body?.id ?? 0;
  const method = String(body?.method ?? "");
  const params = (body?.params ?? {}) as Record<string, unknown>;

  const reply = (result: unknown) => res.json({ jsonrpc:"2.0", id, result });
  const err   = (code: number, message: string) =>
    res.json({ jsonrpc:"2.0", id, error:{ code, message } });

  switch (method) {

    case "initialize":
      return reply({
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name:"KTA-Oracle", version:"1.0.0" }
      });

    case "notifications/initialized":
      return res.status(200).end();

    case "tools/list":
      return reply({ tools: TOOLS });

    case "tools/call": {
      const toolName = String(params.name ?? "");
      const toolArgs = (params.arguments ?? {}) as Record<string, unknown>;
      try {
        const result = await handleTool(toolName, toolArgs);
        return reply({ content: [{ type:"text", text: result }] });
      } catch (e) {
        return err(-32603, `Tool error: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    case "resources/list": return reply({ resources: [] });
    case "prompts/list":   return reply({ prompts: [] });

    default:
      return err(-32601, `Method not found: ${method}`);
  }
}
