/**
 * KTA-Oracle — Rails Intelligence
 * CONFIRMED Keeta Network payment rails only.
 * Source: keeta.com verified April 2026.
 * Nothing hardcoded that Keeta has not confirmed.
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";

const VERIFIED = "April 4, 2026";
const SOURCE   = "keeta.com/networks-payments";

const RAILS = {
  native: [
    {
      id: "keeta_native",
      name: "Keeta Native Network",
      type: "native",
      description: "Primary Keeta Network rail. Direct wallet-to-wallet in 0.4 seconds.",
      settlement: "0.4 seconds",
      fee: "0.15%",
      available_24_7: true,
      countries: "All Keeta wallets globally",
      currencies: ["KTA","KUSD","KEUR","KGBP","all tokenized fiat"],
      status: "live",
      source: SOURCE, verified: VERIFIED
    }
  ],
  visa_direct: [
    {
      id: "visa_direct",
      name: "Visa Direct",
      type: "card_network",
      description: "Instant payments to 200+ countries via Visa Direct. Bank Transfer, Push to Card, Mobile Wallet.",
      settlement: "Seconds to minutes",
      fee: "0.20%",
      available_24_7: true,
      countries: "200+",
      rails: ["Push to Card","Bank Transfer","Mobile Wallet"],
      currencies: ["USD","EUR","GBP","19+ more"],
      status: "live",
      source: SOURCE, verified: VERIFIED,
      note: "Billions of recipients. One integration covers them all."
    }
  ],
  fiat_confirmed: [
    {
      id: "wire_usd",
      name: "Wire Transfer (USD)",
      type: "fiat",
      region: "Global",
      description: "Global USD wire transfers.",
      settlement: "Same day to 1 business day",
      currencies: ["USD"],
      status: "live",
      source: SOURCE, verified: VERIFIED
    },
    {
      id: "ach",
      name: "ACH",
      type: "fiat",
      region: "United States",
      description: "US ACH Credit and ACH Debit.",
      settlement: "1-3 business days",
      currencies: ["USD"],
      types: ["ACH Credit","ACH Debit"],
      status: "live",
      source: SOURCE, verified: VERIFIED
    },
    {
      id: "local_usd",
      name: "Local USD Deposit",
      type: "fiat",
      region: "United States",
      description: "Deposit locally in USD.",
      currencies: ["USD"],
      status: "live",
      source: SOURCE, verified: VERIFIED
    },
    {
      id: "local_eur",
      name: "Local EUR Deposit",
      type: "fiat",
      region: "Europe",
      description: "Deposit locally in EUR. More currencies expanding soon.",
      currencies: ["EUR"],
      status: "live",
      source: SOURCE, verified: VERIFIED,
      note: "Keeta confirmed expanding to more local currencies."
    }
  ],
  card: [
    {
      id: "card_funding",
      name: "Instant Card Funding",
      type: "card",
      description: "Fund your Keeta wallet instantly via linked debit card.",
      settlement: "Instant",
      available_24_7: true,
      status: "live",
      source: SOURCE, verified: VERIFIED
    },
    {
      id: "card_delivery",
      name: "Instant Card Delivery",
      type: "card",
      description: "Send funds to any linked debit card instantly.",
      settlement: "Instant",
      available_24_7: true,
      status: "live",
      source: SOURCE, verified: VERIFIED
    }
  ],
  crypto: [
    {
      id: "usdc",
      name: "USDC",
      type: "stablecoin",
      description: "USD to USDC with cross-chain support.",
      settlement: "Fast",
      available_24_7: true,
      status: "live",
      source: SOURCE, verified: VERIFIED
    },
    {
      id: "eurc",
      name: "EURC",
      type: "stablecoin",
      description: "EUR to EURC with cross-chain support.",
      settlement: "Fast",
      available_24_7: true,
      status: "live",
      source: SOURCE, verified: VERIFIED
    },
    {
      id: "cross_chain",
      name: "Cross-Chain Connectivity",
      type: "blockchain",
      description: "Send and receive from external blockchains via Keeta Anchor. Faster than native chain.",
      settlement: "Faster than native network",
      available_24_7: true,
      status: "live",
      source: SOURCE, verified: VERIFIED,
      note: "Specific chains not individually named by Keeta yet. Any blockchain connectable via anchor."
    }
  ],
  financial: [
    {
      id: "atomic_swaps",
      name: "FX Atomic Swaps",
      type: "swap",
      description: "Swap any two assets trustlessly. No middlemen. Atomic = both sides complete or neither does.",
      settlement: "Atomic — instant and final",
      fee: "0.15%",
      available_24_7: true,
      status: "live",
      source: SOURCE, verified: VERIFIED,
      use_case: "Convert KUSD → KEUR in one atomic step. No exchange needed."
    },
    {
      id: "treasury_stocks",
      name: "Treasury & Stocks Anchor",
      type: "investment",
      description: "Industry first — invest in T-Bills and stocks directly on Keeta Network.",
      settlement: "Varies by asset",
      available_24_7: true,
      status: "live",
      source: SOURCE, verified: VERIFIED,
      note: "Labeled 'Industry First' by Keeta."
    }
  ],
  tokenized_fiat: [
    { code:"KUSD", name:"Keeta USD",  backed_by:"USD 1:1", status:"live"      },
    { code:"KEUR", name:"Keeta EUR",  backed_by:"EUR 1:1", status:"live"      },
    { code:"KGBP", name:"Keeta GBP",  backed_by:"GBP 1:1", status:"live"     },
    { code:"KJPY", name:"Keeta JPY",  backed_by:"JPY 1:1", status:"expanding" },
    { code:"KSEK", name:"Keeta SEK",  backed_by:"SEK 1:1", status:"expanding" },
    { code:"KNOK", name:"Keeta NOK",  backed_by:"NOK 1:1", status:"expanding" },
    { code:"KDKK", name:"Keeta DKK",  backed_by:"DKK 1:1", status:"expanding" },
    { code:"KISK", name:"Keeta ISK",  backed_by:"ISK 1:1", status:"expanding" },
    { code:"KAED", name:"Keeta AED",  backed_by:"AED 1:1", status:"expanding" },
    { code:"KSGD", name:"Keeta SGD",  backed_by:"SGD 1:1", status:"expanding" },
    { code:"KAUD", name:"Keeta AUD",  backed_by:"AUD 1:1", status:"expanding" },
    { code:"KCAD", name:"Keeta CAD",  backed_by:"CAD 1:1", status:"expanding" },
    { code:"KCHF", name:"Keeta CHF",  backed_by:"CHF 1:1", status:"expanding" },
    { code:"KINR", name:"Keeta INR",  backed_by:"INR 1:1", status:"expanding" },
    { code:"KBRL", name:"Keeta BRL",  backed_by:"BRL 1:1", status:"expanding" },
    { code:"KZAR", name:"Keeta ZAR",  backed_by:"ZAR 1:1", status:"expanding" },
    { code:"KHKD", name:"Keeta HKD",  backed_by:"HKD 1:1", status:"expanding" },
    { code:"KKRW", name:"Keeta KRW",  backed_by:"KRW 1:1", status:"expanding" },
    { code:"KMXN", name:"Keeta MXN",  backed_by:"MXN 1:1", status:"expanding" },
    { code:"KNZD", name:"Keeta NZD",  backed_by:"NZD 1:1", status:"expanding" },
    { code:"KCNY", name:"Keeta CNY",  backed_by:"CNY 1:1", status:"expanding" },
    { code:"KTHB", name:"Keeta THB",  backed_by:"THB 1:1", status:"expanding" },
    { code:"KIDR", name:"Keeta IDR",  backed_by:"IDR 1:1", status:"expanding" }
  ]
};

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=3600");

  const type = String(req.query.type ?? "all").toLowerCase();

  const allRails = [
    ...RAILS.native, ...RAILS.visa_direct,
    ...RAILS.fiat_confirmed, ...RAILS.card,
    ...RAILS.crypto, ...RAILS.financial
  ];

  const views: Record<string, unknown> = {
    native:     { category:"Keeta Native",       rails: RAILS.native },
    visa:       { category:"Visa Direct",         rails: RAILS.visa_direct },
    fiat:       { category:"Fiat Rails",          rails: RAILS.fiat_confirmed },
    card:       { category:"Card Rails",          rails: RAILS.card },
    blockchain: { category:"Crypto & Blockchain", rails: RAILS.crypto },
    crypto:     { category:"Crypto & Blockchain", rails: RAILS.crypto },
    swap:       { category:"FX Atomic Swaps",     rails: RAILS.financial.filter(r => r.id === "atomic_swaps") },
    atomic:     { category:"FX Atomic Swaps",     rails: RAILS.financial.filter(r => r.id === "atomic_swaps") },
    investment: { category:"Treasury & Stocks",   rails: RAILS.financial.filter(r => r.id === "treasury_stocks") },
    tokenized:  { category:"Tokenized Fiat",      tokens: RAILS.tokenized_fiat },
    tokens:     { category:"Tokenized Fiat",      tokens: RAILS.tokenized_fiat }
  };

  if (type !== "all" && views[type]) {
    return res.json({ ...views[type], source: SOURCE, verified: VERIFIED, disclaimer: "Keeta is expanding continuously. Check keeta.com for latest." });
  }

  res.json({
    name: "Keeta Network — Payment Rails Intelligence",
    core_statement: "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    accuracy_note: "Only confirmed rails from official Keeta sources. No speculation.",
    source: SOURCE,
    verified: VERIFIED,
    disclaimer: "Keeta is expanding rails continuously. Check keeta.com/networks-payments for latest.",
    summary: {
      confirmed_rails: allRails.length,
      visa_direct_countries: "200+",
      tokenized_fiat_currencies: RAILS.tokenized_fiat.length,
      live_tokens: RAILS.tokenized_fiat.filter(t => t.status === "live").length,
      atomic_swaps: "Any two assets",
      available_247: true,
      settlement_speed: "0.4 seconds native, seconds via Visa Direct"
    },
    rails: {
      native:             RAILS.native,
      visa_direct:        RAILS.visa_direct,
      fiat_confirmed:     RAILS.fiat_confirmed,
      card:               RAILS.card,
      crypto_blockchain:  RAILS.crypto,
      financial_services: RAILS.financial
    },
    tokenized_fiat: RAILS.tokenized_fiat,
    query_options: {
      all:        "GET /rails",
      fiat:       "GET /rails?type=fiat",
      card:       "GET /rails?type=card",
      blockchain: "GET /rails?type=blockchain",
      tokens:     "GET /rails?type=tokenized",
      swaps:      "GET /rails?type=atomic",
      investment: "GET /rails?type=investment"
    }
  });
}
