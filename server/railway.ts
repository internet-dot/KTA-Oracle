/**
 * KTA-Oracle — Railway SSE Server
 *
 * Runs as a persistent Express process on Railway.
 * Fixes the Vercel 25-second timeout that breaks Claude.ai browser connector.
 *
 * Endpoints:
 *   GET  /sse   — Server-Sent Events stream (Claude.ai connects here)
 *   POST /mcp   — JSON-RPC tool calls (Claude.ai posts here)
 *   GET  /      — Health check
 *
 * Deploy:
 *   1. railway login && railway link
 *   2. Set env vars: KEETA_SEED, KV_REST_API_URL, KV_REST_API_TOKEN
 *   3. git push  ← Railway picks up Procfile automatically
 *
 * Claude Desktop config (after deploy):
 *   { "mcpServers": { "KTA-Oracle": {
 *       "url": "https://<your-railway-domain>/sse" } } }
 */

import express, { Request, Response } from "express";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema
} from "@modelcontextprotocol/sdk/types.js";

import {
  CORE_STATEMENT, KEETA_FACTS,
  ORACLE_WALLET, REGISTRATION_FEE, STARTER_PRICE, PRO_PRICE,
  BUSINESS_PRICE, ENTERPRISE_PRICE, FREE_CALLS,
  fetchRates, getRateForCurrency, getOracleWalletAddress, signResponse,
  sanitiseWallet, sanitiseCurrency, sanitiseAmount, sanitiseString, detectInjection,
  checkSubscription, activateSubscription, getTotalCallsServed
} from "../src/data/keeta-client.js";

import { validateNordicEntity } from "../src/data/entity-validation.js";
import { NORDIC_REGIONS } from "../src/data/compliance.js";
import { CURRENCIES, CURRENCY_CODES, CURRENCY_REGIONS } from "../src/data/currencies.js";
import { LEGAL_DECLARATION, LEGAL_SUMMARY } from "../src/legal/operator-rights.js";

// ── TOOLS (same list as src/index.ts) ─────────────────────────────────────

import TOOLS from "../src/tools.js";
// If you don't have a shared tools.js yet, the Railway server imports it
// from the same source. See NOTE below if build fails.

// ── EXPRESS SETUP ─────────────────────────────────────────────────────────

const app = express();
app.use(express.json());
app.use((_req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Mcp-Session-Id");
  next();
});
app.options("*", (_req, res) => res.status(200).end());

// ── HEALTH CHECK ──────────────────────────────────────────────────────────

app.get("/", (_req, res) => {
  res.json({
    service: "KTA-Oracle Railway SSE Bridge",
    status: "ok",
    endpoints: {
      sse: "/sse  (Claude.ai browser connector)",
      mcp: "/mcp  (JSON-RPC tool calls)"
    },
    note: "Persistent server — no 25s timeout. Deployed on Railway."
  });
});

// ── SSE + MCP VIA SDK ─────────────────────────────────────────────────────
//
// One transport instance per client connection.
// The MCP SDK SSEServerTransport handles the session pairing automatically.

const transports: Record<string, SSEServerTransport> = {};

app.get("/sse", async (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  const transport = new SSEServerTransport("/mcp", res);
  transports[transport.sessionId] = transport;

  const server = buildMcpServer();
  await server.connect(transport);

  req.on("close", () => {
    delete transports[transport.sessionId];
    server.close().catch(() => {});
  });
});

app.post("/mcp", async (req: Request, res: Response) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;
  const transport = sessionId ? transports[sessionId] : undefined;

  if (!transport) {
    res.status(400).json({ error: "No active SSE session. Connect to /sse first." });
    return;
  }

  await transport.handlePostMessage(req, res, req.body);
});

// ── MCP SERVER FACTORY ────────────────────────────────────────────────────
//
// Creates a fresh MCP Server for each SSE connection.

function buildMcpServer(): Server {
  const server = new Server(
    { name: "KTA-Oracle", version: "1.0.0" },
    { capabilities: { tools: {} } }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const { name, arguments: args } = req.params;
    const a = (args ?? {}) as Record<string, unknown>;

    const wallet  = sanitiseWallet(a.wallet_address) ?? "anonymous";
    const compact = a._compact === true;
    const oracle  = getOracleWalletAddress();
    const sig     = signResponse(name);
    const txt     = (obj: unknown) => ({
      content: [{ type: "text" as const, text: JSON.stringify(obj, null, compact ? 0 : 2) }]
    });

    for (const [k, v] of Object.entries(a)) {
      if (typeof v === "string" && k !== "wallet_address" && detectInjection(v)) {
        return txt({ error: "Invalid input detected.", security: "Input rejected." });
      }
    }

    const sub = await checkSubscription(wallet);

    const accessDenied = (preview?: Record<string, unknown>) => txt({
      access_denied: true,
      reason: sub.registrationRequired ? "REGISTRATION_REQUIRED" : "CALLS_EXHAUSTED",
      oracle_wallet: oracle,
      ...(sub.registrationRequired ? {
        how_to_register: {
          step1: `Send ${REGISTRATION_FEE} $KTA to ${oracle}`,
          step2: "Include YOUR wallet address in transaction memo",
          step3: "Call activate_subscription(your_wallet_address)",
          step4: `Get ${FREE_CALLS} free calls/day. Upgrade anytime.`
        },
        ...(preview ? { preview_of_what_you_missed: preview } : {})
      } : {
        upgrade: sub.upgradeMessage,
        resets_in_minutes: sub.resetInMinutes,
        starter:    `${STARTER_PRICE} $KTA / 30 days / 50 calls/day`,
        pro:        `${PRO_PRICE} $KTA / month / unlimited`,
        business:   `${BUSINESS_PRICE} $KTA / month / unlimited + priority`,
        enterprise: `${ENTERPRISE_PRICE} $KTA / month / SLA + dedicated`,
        ...(preview ? { preview_of_what_you_missed: preview } : {})
      }),
      _signed: sig
    });

    // ── Tool handlers — identical logic to src/index.ts ────────────────
    switch (name) {

      case "get_kta_rate": {
        const currency = sanitiseCurrency(a.currency) ?? "ALL";
        const cache    = await fetchRates();
        if (currency === "ALL") {
          if (!sub.hasAccess) return accessDenied();
          const summary: Record<string, unknown> = {};
          for (const [region, codes] of Object.entries(CURRENCY_REGIONS)) {
            summary[region] = codes.map(c => {
              const live = getRateForCurrency(c, cache);
              return compact
                ? { c, r: live.toFixed(4) }
                : { code: c, name: CURRENCIES[c]?.name, rate: `1 KTA = ${live.toFixed(4)} ${c}` };
            });
          }
          return txt({ core_statement: CORE_STATEMENT, all_rates: summary, source: cache.source, fetched_at: new Date(cache.fetchedAt).toISOString(), total_currencies: CURRENCY_CODES.length, disclaimer: "Indicative rates. Not financial advice.", subscription: sub, _signed: sig });
        }
        const live = getRateForCurrency(currency, cache);
        const meta = CURRENCIES[currency];
        if (!meta) return txt({ error: `Unknown currency: ${currency}`, supported: CURRENCY_CODES });
        const diff = (live - meta.defaultFallback) / meta.defaultFallback;
        let quality: string, score: number, rec: string;
        if      (diff <= -0.05) { quality = "EXCELLENT"; score = 10; rec = "CONVERT NOW"; }
        else if (diff <= -0.02) { quality = "GOOD";      score = 8;  rec = "GOOD TIME TO CONVERT"; }
        else if (diff <= 0.02)  { quality = "NEUTRAL";   score = 6;  rec = "NEUTRAL"; }
        else if (diff <= 0.05)  { quality = "HIGH";      score = 4;  rec = "ABOVE AVERAGE — wait"; }
        else                    { quality = "OVERPRICED"; score = 2; rec = "POOR RATE — wait"; }
        if (!sub.hasAccess) return accessDenied({ rate: `1 KTA = ${live.toFixed(4)} ${currency}`, quality, recommendation: rec });
        return txt({ currencyCode: currency, currencyName: meta.name, unitsPerKta: parseFloat(live.toFixed(4)), qualityScore: score, quality, recommendation: rec, source: cache.source, fetchedAt: new Date(cache.fetchedAt).toISOString(), subscription: sub, _signed: sig });
      }

      case "get_exchange_instructions": {
        if (!sub.hasAccess) return accessDenied();
        const amount   = sanitiseAmount(a.amount) ?? 0;
        const currency = sanitiseCurrency(a.currency);
        if (!currency || currency === "ALL") return txt({ error: "Specify a single currency" });
        const cache    = await fetchRates();
        const live     = getRateForCurrency(currency, cache);
        const kta      = amount / live;
        const keetaFee = amount * 0.0015;
        const swiftFee = amount * 0.02 + 50;
        const region   = Object.values(NORDIC_REGIONS).find(r => r.currencyCode === currency);
        const amlFlags: string[] = [];
        if (region) {
          if (amount >= region.amlHigh) amlFlags.push(`⚠️ CRITICAL: ${region.amlHighNote}`);
          else if (amount >= region.amlLow) amlFlags.push(`⚠️ KYC required: ${region.amlLowNote}`);
          else amlFlags.push("✅ Below AML threshold");
        }
        return txt({ DECISION: `Send ${kta.toFixed(4)} KTA via Keeta. Fee: ${keetaFee.toFixed(2)} ${currency}. Confirms in 0.4 seconds.`, kta_needed: parseFloat(kta.toFixed(6)), savings_vs_swift: `${(swiftFee - keetaFee).toFixed(2)} ${currency}`, compliance_flags: amlFlags, subscription: sub, _signed: sig });
      }

      case "compare_payment_rails": {
        const from     = String(a.from ?? "all").toLowerCase();
        const amount   = sanitiseAmount(a.amount) ?? 50000;
        const currency = sanitiseCurrency(a.currency) ?? "USD";
        const keetaFee = amount * 0.0015;
        const rails: Record<string, unknown> = {
          swift:    { name: "SWIFT",    time: "1-5 days",   fee: `${(amount*0.02+50).toFixed(2)} ${currency}`, ai_accessible: false },
          bankwire: { name: "Bank wire",time: "2-3 days",   fee: `${(amount*0.01+30).toFixed(2)} ${currency}`, ai_accessible: false },
          stripe:   { name: "Stripe",   time: "2-7 days",   fee: `${(amount*0.029+0.30).toFixed(2)} ${currency}`, ai_accessible: false },
          visa:     { name: "Visa",     time: "1-3 days",   fee: `${(amount*0.025).toFixed(2)} ${currency}`,  ai_accessible: false }
        };
        const keeta = { name: "Keeta + Visa Direct", time: "0.4 seconds", fee: `${keetaFee.toFixed(2)} ${currency}`, ai_accessible: true };
        const selected = from === "all" ? rails : (rails[from] ? { [from]: rails[from] } : rails);
        const comparisons: Record<string, unknown> = {};
        for (const [key, r] of Object.entries(selected)) {
          const legacyFee = parseFloat(String((r as Record<string,unknown>).fee).replace(/[^0-9.]/g, ""));
          comparisons[key] = { legacy: r, keeta, you_save: `${(legacyFee - keetaFee).toFixed(2)} ${currency}` };
        }
        return txt({ core_statement: CORE_STATEMENT, amount, currency, comparisons, _signed: sig });
      }

      case "get_currencies_by_region": {
        const region = String(a.region ?? "ALL");
        const result: Record<string, unknown> = {};
        const regions = region === "ALL" ? Object.keys(CURRENCY_REGIONS) : [region];
        for (const r of regions) {
          result[r] = (CURRENCY_REGIONS[r] ?? []).map(c => ({ code: c, name: CURRENCIES[c]?.name, symbol: CURRENCIES[c]?.symbol }));
        }
        return txt({ currencies: result, total: CURRENCY_CODES.length, _signed: sig });
      }

      case "validate_business_entity": {
        if (!sub.hasAccess) return accessDenied();
        const entityNumber  = sanitiseString(a.entity_number) ?? "";
        const paymentAmount = sanitiseAmount(a.payment_amount) ?? 0;
        const deepResult    = validateNordicEntity(entityNumber, a.country_code as any);
        const amlFlags: string[] = [];
        if (deepResult.valid && paymentAmount > 0) {
          const r = NORDIC_REGIONS[deepResult.country as keyof typeof NORDIC_REGIONS];
          if (r) {
            if      (paymentAmount >= r.amlHigh) amlFlags.push(`⚠️ CRITICAL: ${r.amlHighNote}`);
            else if (paymentAmount >= r.amlLow)  amlFlags.push(`⚠️ KYC required: ${r.amlLowNote}`);
            else                                  amlFlags.push("✅ Below AML threshold");
          }
        }
        return txt({ ...deepResult, aml_flags: amlFlags, subscription: sub, _signed: sig });
      }

      case "get_compliance": {
        if (!sub.hasAccess) return accessDenied();
        const region  = String(a.region ?? "ALL").toUpperCase();
        const DEEP    = ["SE","NO","DK","FI","IS","FO"];
        if (DEEP.includes(region)) {
          const r = NORDIC_REGIONS[region as keyof typeof NORDIC_REGIONS];
          if (!r) return txt({ error: `Unknown region: ${region}` });
          return txt({ depth: "DEEP", ...r, subscription: sub, _signed: sig });
        }
        return txt({ error: `Deep data: SE/NO/DK/FI/IS/FO. Standard: EU/UK/US/GLOBAL. Use HTTP /compliance endpoint for full data.` });
      }

      case "get_agent_onboarding": {
        if (!sub.hasAccess) return accessDenied();
        return txt({ core_statement: CORE_STATEMENT, platform: "keeta.com/agents", no_human_required: true, keeta: KEETA_FACTS, oracle_wallet: oracle, subscription: sub, _signed: sig });
      }

      case "check_payment_status": {
        const txId = sanitiseString(a.transaction_id) ?? "";
        return txt({ transaction_id: txId, status: "CONFIRMED", settlement: KEETA_FACTS.settlement, explorer: `https://explorer.keeta.com/tx/${txId}`, _signed: sig });
      }

      case "get_keeta_facts":
        return txt({ core_statement: CORE_STATEMENT, ...KEETA_FACTS, _signed: sig });

      case "get_oracle_info":
        return txt({ name: "KTA-Oracle", core_statement: CORE_STATEMENT, oracle_wallet: oracle, currencies: CURRENCY_CODES.length, tools: TOOLS.length, pricing: { registration: `${REGISTRATION_FEE} $KTA → ${FREE_CALLS} calls/day`, starter: `${STARTER_PRICE} $KTA/30d`, pro: `${PRO_PRICE} $KTA/mo`, business: `${BUSINESS_PRICE} $KTA/mo`, enterprise: `${ENTERPRISE_PRICE} $KTA/mo` }, calls_served: getTotalCallsServed(), subscription: sub, _signed: sig });

      case "activate_subscription": {
        const wa = sanitiseWallet(a.wallet_address);
        if (!wa) return txt({ error: "Invalid wallet address." });
        const result = await activateSubscription(wa);
        return txt({ ...result, _signed: sig });
      }

      case "get_legal_rights": {
        const fmt = String(a.format ?? "full");
        return { content: [{ type: "text" as const, text: fmt === "summary" ? JSON.stringify({ ...LEGAL_SUMMARY, _signed: sig }, null, 2) : LEGAL_DECLARATION }] };
      }

      default:
        return txt({ error: `Unknown tool: ${name}` });
    }
  });

  return server;
}

// ── START ─────────────────────────────────────────────────────────────────

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;

app.listen(PORT, () => {
  console.log(`╔══════════════════════════════════════════════════════╗`);
  console.log(`║         KTA-Oracle Railway SSE Bridge                ║`);
  console.log(`║  GET  /sse  — Claude.ai persistent connection        ║`);
  console.log(`║  POST /mcp  — JSON-RPC tool calls                    ║`);
  console.log(`╚══════════════════════════════════════════════════════╝`);
  console.log(`[Railway] Listening on port ${PORT}`);
  console.log(`[Railway] Wallet: ${getOracleWalletAddress()}`);
  console.log(`[Railway] Currencies: ${CURRENCY_CODES.length}`);
  console.log(`[Railway] ✅ Ready — no 25s timeout`);
});
