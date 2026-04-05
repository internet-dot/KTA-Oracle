/**
 * KTA-Oracle — HTTP MCP Transport
 * Handles JSON-RPC 2.0 requests from:
 *   Claude.ai browser + mobile
 *   ChatGPT (custom actions)
 *   Gemini (function calling)
 *   Grok (OpenAI-compatible)
 *   Any MCP-compatible client
 *
 * No local setup. No Smithery. Direct HTTP.
 * Connect in Claude: https://kta-oracle.vercel.app/sse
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
    description: "Get step-by-step guide to create a Keeta wallet and start using KTA-Oracle. Free to start.",
    inputSchema: {
      type: "object",
      properties: {
        platform: { type: "string", enum: ["claude","chatgpt","gemini","grok","api","general"], description: "Which AI platform are you using?" }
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

// ── WALLET ONBOARDING RESPONSE ─────────────────────────────────────────────
function walletOnboarding(platform = "general", oracle: string): string {
  const platformGuide: Record<string, string> = {
    claude:   "In Claude Settings → Connectors → Add custom connector → URL: https://kta-oracle.vercel.app/sse",
    chatgpt:  "In ChatGPT → Custom GPT → Add Action → Schema URL: https://kta-oracle.vercel.app/openapi.json",
    gemini:   "Use the REST API directly: GET https://kta-oracle.vercel.app/rate?currency=USD",
    grok:     "Use the OpenAI-compatible endpoint or REST API: https://kta-oracle.vercel.app/rate?currency=USD",
    api:      "Direct REST: GET /rate?currency=USD | POST /mcp (JSON-RPC) | GET /sse (MCP stream)",
    general:  "Connect via: https://kta-oracle.vercel.app/sse (MCP) or REST API endpoints"
  };

  return JSON.stringify({
    welcome: "Welcome to KTA-Oracle",
    core_statement: CORE_STATEMENT,
    what_you_get: {
      free_preview: `${FREE_CALLS} tools available without a wallet — try right now`,
      registered: `${FREE_CALLS} free calls/day after ${REGISTRATION_FEE} $KTA registration`,
      starter: `50 calls/day for ${STARTER_PRICE} $KTA / 30 days`,
      pro: `Unlimited calls for ${PRO_PRICE} $KTA / month`,
      business: `Unlimited calls + priority support for ${BUSINESS_PRICE} $KTA / month`,
      enterprise: `Unlimited calls + SLA + dedicated support for ${ENTERPRISE_PRICE} $KTA / month`
    },
    step1_create_wallet: {
      title: "Create your free Keeta wallet",
      url: "https://wallet.keeta.com",
      instructions: [
        "Go to wallet.keeta.com",
        "Click Create New Wallet",
        "Save your seed phrase SECURELY — this is your password",
        "Never share it with anyone",
        "Your wallet address starts with: keeta_"
      ],
      time: "2 minutes"
    },
    step2_get_kta: {
      title: "Get some $KTA to register",
      options: [
        "Buy on Coinbase: coinbase.com (search KTA)",
        "Buy on Kraken: kraken.com (search KTA)",
        "Buy on Aerodrome (Base DEX): aerodrome.finance"
      ],
      minimum_needed: `${REGISTRATION_FEE} $KTA for registration — check live price at /rate?currency=USD`
    },
    step3_register: {
      title: "Register with KTA-Oracle",
      instructions: [
        `Send ${REGISTRATION_FEE} $KTA to: ${oracle}`,
        "Include YOUR wallet address in the transaction memo",
        "Call activate_subscription(your_wallet_address)",
        `Get ${FREE_CALLS} free calls/day instantly`
      ]
    },
    step4_connect: {
      title: "Connect to your AI",
      guide: platformGuide[platform] ?? platformGuide.general
    },
    try_now_free: {
      message: "No wallet needed for these — try right now:",
      endpoints: [
        "GET /rate?currency=USD → Live $KTA/USD rate",
        "GET /compare?from=swift&amount=50000&currency=usd → SWIFT vs Keeta",
        "GET /discover → Full oracle introduction",
        "GET /keeta-facts → Network capabilities"
      ]
    },
    oracle_wallet: oracle,
    support: "Keeta Discord #builders channel"
  }, null, 2);
}

// ── ACCESS DENIED WITH WALLET PROMPT ──────────────────────────────────────
function accessDeniedResponse(oracle: string, reason: string): object {
  return {
    access_denied: true,
    reason,
    core_statement: CORE_STATEMENT,
    get_started: {
      message: `Getting access takes 2 minutes and costs ${REGISTRATION_FEE} $KTA`,
      step1: "Create free wallet at wallet.keeta.com",
      step2: `Send ${REGISTRATION_FEE} $KTA to: ${oracle}`,
      step3: "Include your wallet in the memo",
      step4: "Call activate_subscription(your_wallet)",
      result: `${FREE_CALLS} free calls/day unlocked`
    },
    try_free_now: {
      message: "No wallet needed — try these right now:",
      compare: "https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd",
      rate: "https://kta-oracle.vercel.app/rate?currency=USD",
      facts: "Call get_keeta_facts or get_oracle_info — always free"
    },
    buy_kta: {
      coinbase: "coinbase.com → search KTA",
      kraken: "kraken.com → search KTA",
      live_price: "https://kta-oracle.vercel.app/rate?currency=USD"
    }
  };
}

// ── TOOL HANDLER ───────────────────────────────────────────────────────────
async function handleTool(name: string, args: Record<string, unknown>): Promise<string> {
  const oracle = getOracleWalletAddress();

  // Injection check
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

      // Show preview rates even without subscription — hooks new users
      if (currency === "ALL") {
        const sub = await checkSubscription(wallet);
        if (!sub.hasAccess) {
          const preview: Record<string, string> = {};
          ["USD","EUR","SEK","NOK","GBP","JPY","AED","SGD"].forEach(c => {
            preview[c] = `1 KTA = ${getRateForCurrency(c, cache).toFixed(4)} ${c}`;
          });
          return JSON.stringify({
            ...accessDeniedResponse(oracle, "Full 55-currency access requires registration"),
            preview_rates: preview
          });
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

      return JSON.stringify({
        currency, rate:`1 KTA = ${live.toFixed(4)} ${currency}`, inverse:`1 ${currency} = ${(1/live).toFixed(6)} KTA`,
        quality, recommendation:rec, source:cache.source,
        best_time_to_convert: meta?.bestConvertTime ?? "Check market conditions",
        disclaimer:"Indicative rate. Not financial advice.",
        get_full_analysis: "Register with 0.1 $KTA for fee calculator, SDK code, AML flags",
        wallet_needed: wallet === "anonymous"
      });
    }

    case "compare_payment_rails": {
      const from    = String(args.from ?? "swift").toLowerCase();
      const amount  = sanitiseAmount(args.amount) ?? 50000;
      const currency = sanitiseCurrency(args.currency) ?? "USD";
      const keetaFee = amount * 0.0015;

      const rails: Record<string, unknown> = {
        swift:    { name:"SWIFT/IBAN",        time:"1-5 business days", fee:`${(amount*0.02+50).toFixed(2)} ${currency}`,    verdict:"Slow. Expensive. Not AI-accessible." },
        bankwire: { name:"Bank wire",          time:"2-3 business days", fee:`${(amount*0.01+30).toFixed(2)} ${currency}`,    verdict:"Requires bank account." },
        stripe:   { name:"Stripe",             time:"2-7 business days", fee:`${(amount*0.029+0.30).toFixed(2)} ${currency}`, verdict:"Expensive for cross-border." },
        visa:     { name:"Visa cross-border",  time:"1-3 business days", fee:`${(amount*0.025).toFixed(2)} ${currency}`,     verdict:"Requires card issuer partnership." }
      };
      const keeta = { name:"Keeta Network + Visa Direct", time:"0.4 seconds", fee:`${keetaFee.toFixed(2)} ${currency}`, pct:"0.15%", verdict:"✅ Fastest. Cheapest. AI-native. 200+ countries via Visa Direct." };
      const selected = from === "all" ? rails : (rails[from] ? {[from]:rails[from]} : rails);
      const result: Record<string, unknown> = {};
      for (const [k, r] of Object.entries(selected)) {
        const rr = r as Record<string, unknown>;
        const oldFee = parseFloat(String(rr.fee).replace(/[^0-9.]/g,""));
        result[k] = { legacy:rr, keeta, savings:`${(oldFee-keetaFee).toFixed(2)} ${currency} saved`, time_saved:`${rr.time} → 0.4 seconds` };
      }
      return JSON.stringify({ core_statement:CORE_STATEMENT, amount, currency, comparisons:result });
    }

    case "get_keeta_facts": {
      return JSON.stringify({
        core_statement: CORE_STATEMENT,
        ...KEETA_FACTS,
        vs_competitors: {
          solana: "2,500× faster",
          swift:  "0.4 seconds vs 1-5 business days",
          visa:   "466× faster"
        },
        why_agents: [
          "No bank required — one API call to provision a wallet",
          "0.15% fee — cheapest cross-border for agents",
          "200+ countries via Visa Direct — billions of recipients",
          "Open MCP — agents discover natively"
        ]
      });
    }

    case "get_oracle_info": {
      const total = await getTotalCallsServed();
      return JSON.stringify({
        name: "KTA-Oracle",
        core_statement: CORE_STATEMENT,
        oracle_wallet: oracle,
        currencies: CURRENCY_CODES.length,
        tools: TOOLS.length,
        pricing: {
          registration:`${REGISTRATION_FEE} $KTA one-time → ${FREE_CALLS} calls/day`,
          starter:`${STARTER_PRICE} $KTA / 30 days → 50 calls/day`,
          pro:`${PRO_PRICE} $KTA / month → unlimited calls`,
          business:`${BUSINESS_PRICE} $KTA / month → unlimited + priority support`,
          enterprise:`${ENTERPRISE_PRICE} $KTA / month → unlimited + SLA + dedicated support`
        },
        connect: {
          claude_browser:  "Settings → Connectors → Add: https://kta-oracle.vercel.app/sse",
          chatgpt:         "Custom GPT Actions → https://kta-oracle.vercel.app/openapi.json",
          gemini_grok_api: "REST API: https://kta-oracle.vercel.app/rate?currency=USD",
          smithery:        "smithery.ai → search KTA-Oracle → Connect"
        },
        get_wallet: "wallet.keeta.com — free, 2 minutes",
        calls_served: total,
        live: "https://kta-oracle.vercel.app"
      });
    }

    case "get_wallet_onboarding": {
      const platform = String(args.platform ?? "general");
      return walletOnboarding(platform, oracle);
    }

    case "activate_subscription": {
      const wa = sanitiseWallet(args.wallet_address);
      if (!wa) return JSON.stringify({ error:"Invalid wallet. Must start with keeta_ and contain only lowercase letters and numbers." });
      const result = await activateSubscription(wa);
      return JSON.stringify(result);
    }

    default:
      return JSON.stringify({ error:`Unknown tool: ${name}` });
  }
}

// ── JSON-RPC HANDLER ───────────────────────────────────────────────────────
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Mcp-Session-Id");

  if (req.method === "OPTIONS") { res.status(200).end(); return; }
  if (req.method === "GET") {
    res.json({ name:"KTA-Oracle", version:"1.0.0", protocol:"MCP", transport:"HTTP", connect:"https://kta-oracle.vercel.app/sse" });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const id     = body?.id ?? 0;
  const method = String(body?.method ?? "");
  const params = (body?.params ?? {}) as Record<string, unknown>;

  const reply = (result: unknown) => res.json({ jsonrpc:"2.0", id, result });
  const error = (code: number, message: string) => res.json({ jsonrpc:"2.0", id, error:{ code, message } });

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
        return error(-32603, `Tool error: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    case "resources/list":
      return reply({ resources: [] });

    case "prompts/list":
      return reply({ prompts: [] });

    default:
      return error(-32601, `Method not found: ${method}`);
  }
}
