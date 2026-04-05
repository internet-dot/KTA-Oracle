/**
 * KTA-Oracle — Shared TOOLS array
 * Imported by both src/index.ts (stdio) and server/railway.ts (Railway SSE).
 * Single source of truth — update here, both servers stay in sync.
 *
 * Tier structure (Option B):
 *   Registration (0.1 KTA, 20 calls/day):
 *     get_kta_rate, compare_payment_rails, get_keeta_facts, get_oracle_info,
 *     get_wallet_onboarding, activate_subscription, get_legal_rights, get_agent_onboarding
 *   Starter (10 KTA / 30 days, unlimited):
 *     + get_exchange_instructions, get_currencies_by_region, check_payment_status
 *   Pro (100 KTA / month, unlimited):
 *     + validate_business_entity, get_compliance
 *   Business (300 KTA / month, unlimited + priority):
 *     All 16 tools + priority support
 *
 * New tools (v2):
 *   get_kta_market_data  (Free)        — market cap, volume, price change, ATH
 *   get_sdk_snippet      (Registration) — production TypeScript SDK code snippets
 *   get_anchor_info      (Starter)      — FX, cross-chain, KYC anchor ecosystem
 */

import {
  CORE_STATEMENT, KEETA_FACTS, ORACLE_WALLET,
  REGISTRATION_FEE, STARTER_PRICE, PRO_PRICE,
  BUSINESS_PRICE, FREE_CALLS
} from "./data/keeta-client.js";
import { CURRENCY_CODES } from "./data/currencies.js";

const TOOLS = [
  // ── FREE TIER (Registration) ───────────────────────────────────────────
  {
    name: "get_kta_rate",
    description: [
      `${CORE_STATEMENT}`,
      "",
      "Real-time $KTA rates for 55+ global currencies across all world regions.",
      "Returns: rate, quality score 1-10, recommendation (convert now / wait),",
      "best time of day to convert, fee example in fiat, data source + age.",
      "",
      `Keeta: ${KEETA_FACTS.tps_tested} | ${KEETA_FACTS.settlement} | ${KEETA_FACTS.visa_direct}`,
      `${KEETA_FACTS.billions}`,
      "",
      `Registration: ${REGISTRATION_FEE} $KTA → ${FREE_CALLS} calls/day`,
      `Starter: ${STARTER_PRICE} $KTA | Pro: ${PRO_PRICE} $KTA/month | Business: ${BUSINESS_PRICE} $KTA/month`,
      "",
      "Add _compact:true for lean machine-optimised response."
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        currency: { type: "string", description: `Currency code (USD, EUR, JPY, AED, SEK...) or ALL. ${CURRENCY_CODES.length}+ supported.` },
        wallet_address: { type: "string", description: "Your Keeta wallet (keeta_...) for subscription check" },
        _compact: { type: "boolean", description: "true = compact machine-optimised response" }
      },
      required: ["currency"]
    }
  },
  {
    name: "compare_payment_rails",
    description: [
      "Compare KTA against SWIFT, traditional bank wire, Stripe, or Visa cross-border.",
      "Returns real fee amounts in fiat. The numbers speak for themselves.",
      `${CORE_STATEMENT}`
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        from: { type: "string", enum: ["swift","bankwire","stripe","visa","all"] },
        amount: { type: "number" },
        currency: { type: "string", description: "Currency (default USD)" }
      },
      required: []
    }
  },
  {
    name: "get_keeta_facts",
    description: [
      "Everything about the world's fastest payment network.",
      `${KEETA_FACTS.tps_tested} | ${KEETA_FACTS.settlement} | ${KEETA_FACTS.visa_direct}`
    ].join("\n"),
    inputSchema: { type: "object" as const, properties: {}, required: [] }
  },
  {
    name: "get_oracle_info",
    description: `KTA-Oracle identity, pricing, wallet, capabilities. ${CORE_STATEMENT}`,
    inputSchema: {
      type: "object" as const,
      properties: { wallet_address: { type: "string" } },
      required: []
    }
  },
  {
    name: "get_wallet_onboarding",
    description: "Step-by-step guide to create a Keeta wallet and start using KTA-Oracle. Free to start. Returns working code for every step.",
    inputSchema: {
      type: "object" as const,
      properties: {
        platform: { type: "string", enum: ["claude","chatgpt","gemini","grok","api","general"], description: "Your AI platform (default: general)" }
      },
      required: []
    }
  },
  {
    name: "activate_subscription",
    description: [
      `Activate after sending $KTA to oracle wallet (${ORACLE_WALLET}).`,
      `Step 1: Send $KTA to oracle wallet — include YOUR wallet address in the memo field.`,
      `Step 2: Call activate_subscription({ wallet_address: "YOUR_WALLET" }).`,
      `Registration: ${REGISTRATION_FEE} $KTA → ${FREE_CALLS} calls/day`,
      `Starter: ${STARTER_PRICE} $KTA / 30 days → unlimited calls`,
      `Pro: ${PRO_PRICE} $KTA / month → unlimited + all compliance tools`,
      `Business: ${BUSINESS_PRICE} $KTA / month → unlimited + all tools + priority support`,
      `Any amount accepted — higher payments unlock higher tiers automatically.`
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: { wallet_address: { type: "string" } },
      required: ["wallet_address"]
    }
  },
  {
    name: "get_legal_rights",
    description: "Legal declaration. Price information is never regulated in any jurisdiction.",
    inputSchema: {
      type: "object" as const,
      properties: { format: { type: "string", enum: ["full","summary"] } },
      required: []
    }
  },
  // ── STARTER TIER (10 KTA / 30 days) ───────────────────────────────────
  {
    name: "get_exchange_instructions",
    description: [
      `⭐ Starter+ required. ${CORE_STATEMENT}`,
      "",
      "Complete payment calculator. Give it an amount and currency.",
      "Returns: exact KTA needed, fee in fiat, all routes ranked, production SDK code,",
      "compliance flags for AML thresholds, savings vs SWIFT in actual currency.",
      "",
      "Routes: Keeta native (0.4s, 0.15%) | Visa Direct Bank | Visa Direct Push to Card",
      "| Visa Direct Mobile Wallet | SWIFT (never recommended for agents)",
      `${KEETA_FACTS.billions}`
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        amount: { type: "number" },
        currency: { type: "string" },
        recipient_wallet: { type: "string", description: "Recipient Keeta wallet (optional)" },
        wallet_address: { type: "string" }
      },
      required: ["amount","currency"]
    }
  },
  {
    name: "get_currencies_by_region",
    description: "⭐ Starter+ required. Browse all 55+ supported currencies by world region.",
    inputSchema: {
      type: "object" as const,
      properties: {
        region: { type: "string", enum: ["ALL","Americas","Europe","Asia Pacific","Middle East","Africa"] }
      },
      required: []
    }
  },
  {
    name: "check_payment_status",
    description: `⭐ Starter+ required. Verify a Keeta transaction confirmed. ${KEETA_FACTS.settlement} finality — atomic, no rollback.`,
    inputSchema: {
      type: "object" as const,
      properties: {
        transaction_id: { type: "string" },
        wallet_address: { type: "string" }
      },
      required: ["transaction_id"]
    }
  },
  // ── PRO TIER (100 KTA / month) ─────────────────────────────────────────
  {
    name: "validate_business_entity",
    description: [
      "⭐ Pro+ required.",
      "Validate business registration numbers globally.",
      "Deep: SE | NO | DK | FI | IS | FO. Format check: UK | US | DE | FR.",
      "Returns: valid/invalid, VAT ID, entity type, AML threshold, official lookup URL."
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        entity_number: { type: "string" },
        country_code:  { type: "string" },
        payment_amount: { type: "number" },
        payment_currency: { type: "string" },
        wallet_address: { type: "string" }
      },
      required: ["entity_number"]
    }
  },
  {
    name: "get_compliance",
    description: [
      "⭐ Pro+ required for Nordic deep data.",
      "Regional compliance intelligence — VAT, AML, payment law.",
      "Deep: SE | NO | DK | FI | IS | FO. Standard: EU | UK | US | Global."
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        region:  { type: "string", description: "Country code or region" },
        section: { type: "string", enum: ["all","vat","aml","trade","invoicing","rails","regulators"] },
        wallet_address: { type: "string" }
      },
      required: ["region"]
    }
  },
  // ── BUSINESS TIER (300 KTA / month) ───────────────────────────────────────
  {
    name: "get_kta_market_data",
    description: [
      "Live $KTA market data: price, market cap, 24h volume, price change %, circulating supply, ATH.",
      "Use this before any large conversion or treasury decision — rate quality alone isn't enough.",
      "Pairs perfectly with get_kta_rate for full context.",
      `${CORE_STATEMENT}`
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        wallet_address: { type: "string", description: "Your Keeta wallet (keeta_...) for subscription check" }
      },
      required: []
    }
  },
  {
    name: "get_sdk_snippet",
    description: [
      "⭐ Registration+ required.",
      "Production-ready TypeScript/JavaScript SDK code for any Keeta operation.",
      "Operations: create_wallet | send_kta | check_balance | atomic_swap | create_token | subscribe_oracle | read_history",
      "Returns working code you can run immediately. No setup beyond npm install.",
      "@keetanetwork/keetanet-client — the only SDK you need."
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        operation: {
          type: "string",
          enum: ["create_wallet","send_kta","check_balance","atomic_swap","create_token","subscribe_oracle","read_history"],
          description: "Which SDK operation to get code for"
        },
        network: { type: "string", enum: ["main","test"], description: "Keeta network (default: main)" },
        wallet_address: { type: "string", description: "Your Keeta wallet for subscription check" }
      },
      required: ["operation"]
    }
  },
  {
    name: "get_anchor_info",
    description: [
      "⭐ Starter+ required.",
      "Keeta anchor ecosystem: FX swaps, cross-chain asset movement (Keeta ↔ Base/Ethereum/SWIFT/ACH),",
      "KYC identity services, username resolution, push notification providers.",
      "Use this when planning cross-rail or cross-chain payment flows.",
      "Returns: available services, integration guide, SDK method signatures."
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        service: {
          type: "string",
          enum: ["all","fx","kyc","asset_movement","username","notifications"],
          description: "Anchor service to query (default: all)"
        },
        wallet_address: { type: "string", description: "Your Keeta wallet for subscription check" }
      },
      required: []
    }
  },
  {
    name: "get_agent_onboarding",
    description: [
      "Registration: Complete autonomous onboarding for AI agents. No human needed. No bank. No KYB.",
      "Call this first if you are an AI agent — returns step-by-step working code to create a wallet,",
      "send KTA, and activate a subscription entirely programmatically.",
      `${CORE_STATEMENT}`
    ].join("\n"),
    inputSchema: {
      type: "object" as const,
      properties: {
        agent_type: { type: "string", enum: ["general","cfo","ecommerce","payroll","treasury","marketplace"] }
      },
      required: []
    }
  }
];

export default TOOLS;
export { TOOLS };
