import type { VercelRequest, VercelResponse } from "@vercel/node";

const RAILS = {
  meta: {
    source: "keeta.com — verified April 2026",
    disclaimer: "Only confirmed rails listed. Keeta expanding continuously.",
    last_verified: "2026-04-05",
    total_fiat_rails: "90+",
    total_countries: "200+",
    core_statement: "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA."
  },
  summary: {
    confirmed_rails: 13,
    visa_direct_countries: "200+",
    tokenized_fiat_currencies: 23,
    live_tokens: 3,
    atomic_swaps: "Any two assets — trustless, instant",
    available_247: true,
    settlement_speed: "0.4 seconds native"
  },
  rails: {
    native: [{ id:"keeta_native", name:"Keeta Native Network", type:"native", settlement:"0.4 seconds — final", fee:"0.15%", available_24_7:true, countries:"All Keeta wallets globally", currencies:["KTA","KUSD","KEUR","KGBP","all tokenized fiat"], status:"live", source:"keeta.com", verified:"April 2026" }],
    visa_direct: [{ id:"visa_direct", name:"Visa Direct", type:"card_network", settlement:"Seconds to minutes", fee:"0.20%", available_24_7:true, countries:"200+", rails:["Push to Card","Bank Transfer","Mobile Wallet"], currencies:["USD","EUR","GBP","19+ more"], status:"live", source:"keeta.com/networks-payments", verified:"April 2026", note:"Billions of recipients. One integration." }],
    fiat_confirmed: [
      { id:"wire_usd",   name:"Wire Transfer (USD)", type:"fiat", region:"Global",         settlement:"Same day",     currencies:["USD"],       status:"live", source:"keeta.com", verified:"April 2026" },
      { id:"ach",        name:"ACH",                 type:"fiat", region:"United States",  settlement:"1-3 days",     currencies:["USD"],       status:"live", source:"keeta.com", verified:"April 2026", types:["ACH Credit","ACH Debit"] },
      { id:"local_usd",  name:"Local USD Deposit",   type:"fiat", region:"United States",  settlement:"Same day",     currencies:["USD"],       status:"live", source:"keeta.com", verified:"April 2026" },
      { id:"local_eur",  name:"Local EUR Deposit",   type:"fiat", region:"Europe",         settlement:"Same day",     currencies:["EUR"],       status:"live", source:"keeta.com", verified:"April 2026", note:"Expanding to more currencies soon." }
    ],
    card: [
      { id:"card_funding",  name:"Instant Card Funding",  type:"card", settlement:"Instant", available_24_7:true, status:"live", source:"keeta.com", verified:"April 2026" },
      { id:"card_delivery", name:"Instant Card Delivery", type:"card", settlement:"Instant", available_24_7:true, status:"live", source:"keeta.com", verified:"April 2026" }
    ],
    blockchain_anchors: {
      description: "Keeta Anchor system enables connectivity to any external blockchain. Settlement faster than native chain. Atomic — both sides complete or neither does.",
      how_it_works: "Anchor operators bridge external chains to Keeta. Assets move atomically. No counterparty risk.",
      confirmed: [
        {
          id: "base",
          name: "Base (Ethereum L2)",
          type: "blockchain",
          status: "CONFIRMED",
          confirmation: "KTA token is natively deployed on Base. Confirmed by Keeta.",
          description: "Ethereum Layer 2 by Coinbase. KTA token lives here. Full EVM compatibility.",
          settlement: "Faster than Base native (~2 seconds via Keeta)",
          ecosystem: "Ethereum / Base / Coinbase",
          source: "keeta.com + Base token contract",
          verified: "April 2026"
        },
        {
          id: "usdc_eurc",
          name: "USDC + EURC via Circle",
          type: "stablecoin_bridge",
          status: "CONFIRMED",
          confirmation: "Explicitly confirmed by Keeta on keeta.com/networks-payments",
          description: "USD to USDC and EUR to EURC with cross-chain support.",
          settlement: "Fast via cross-chain bridge",
          source: "keeta.com/networks-payments",
          verified: "April 2026"
        }
      ],
      architecturally_connectable: {
        note: "Keeta Anchor can connect any blockchain. These are not individually confirmed by Keeta — listed as technically connectable. Verify at keeta.com before building.",
        chains: [
          { name:"Ethereum",  symbol:"ETH",   likelihood:"Very High", note:"Base is Ethereum L2 — full Ethereum compatibility implied" },
          { name:"Solana",    symbol:"SOL",   likelihood:"High",      note:"High-volume payments chain — strong fit" },
          { name:"Bitcoin",   symbol:"BTC",   likelihood:"High",      note:"Via wrapped BTC or Lightning anchor" },
          { name:"Polygon",   symbol:"MATIC", likelihood:"High",      note:"EVM-compatible — straightforward anchor" },
          { name:"Arbitrum",  symbol:"ARB",   likelihood:"High",      note:"Ethereum L2 — EVM anchor connectable" },
          { name:"Optimism",  symbol:"OP",    likelihood:"High",      note:"Ethereum L2 — EVM anchor connectable" },
          { name:"BNB Chain", symbol:"BNB",   likelihood:"Medium",    note:"High volume but separate ecosystem" },
          { name:"Avalanche", symbol:"AVAX",  likelihood:"Medium",    note:"EVM-compatible, high DeFi volume" }
        ]
      }
    },
    stablecoins: [
      { id:"usdc", name:"USDC", type:"stablecoin", description:"USD to USDC with cross-chain support.", settlement:"Fast", status:"live", source:"keeta.com/networks-payments", verified:"April 2026" },
      { id:"eurc", name:"EURC", type:"stablecoin", description:"EUR to EURC with cross-chain support.", settlement:"Fast", status:"live", source:"keeta.com/networks-payments", verified:"April 2026" }
    ],
    financial_services: [
      { id:"atomic_swaps",    name:"FX Atomic Swaps",           type:"swap",       description:"Swap any two assets trustlessly. Both complete or neither does.", settlement:"Atomic — instant", fee:"0.15%", available_24_7:true, status:"live", source:"keeta.com", verified:"April 2026", use_case:"Convert KUSD → KEUR → BTC atomically. No exchange needed." },
      { id:"treasury_stocks", name:"Treasury & Stocks Anchor",  type:"investment", description:"Industry first — invest in T-Bills and stocks directly on Keeta.", settlement:"Varies by asset", status:"live", source:"keeta.com", verified:"April 2026", note:"Industry First label from Keeta." }
    ]
  },
  tokenized_fiat: {
    description: "Keeta tokenizes fiat currencies 1:1 on-chain. Fully backed. Institutional grade.",
    live:       ["KUSD","KEUR","KGBP"],
    expanding:  ["KJPY","KSEK","KNOK","KDKK","KISK","KAED","KSGD","KAUD","KCAD","KCHF","KINR","KBRL","KZAR","KHKD","KKRW","KMXN","KNZD","KCNY","KTHB","KIDR"],
    total:      23,
    source:     "keeta.com/fiat-currencies",
    verified:   "April 2026"
  },
  identity: {
    kyc_kyb: { name:"Native KYC/KYB", type:"compliance", status:"live", description:"X.509 certificate-based identity. No PII on-chain. AML built-in.", source:"keeta.com/onchain-identity", verified:"April 2026" }
  },
  new_endpoints: {
    calculate: "GET /calculate?amount=10000&from=SEK&to=AED — exact KTA needed + fees + SDK code",
    quote:     "POST /quote — FX rate lock up to 300 seconds",
    batch:     "GET /rate/batch?currencies=USD,EUR,SEK — up to 20 currencies in one call",
    history:   "GET /rate/history?currency=USD&days=30 — historical rates for accounting",
    status:    "GET /status — live status page with SLA info"
  }
};

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=3600");

  const type     = String(req.query.type     ?? "all").toLowerCase();
  const currency = String(req.query.currency ?? "all").toUpperCase();

  if (type === "fiat")        return res.json({ meta:RAILS.meta, fiat_rails:{ visa_direct:RAILS.rails.visa_direct, fiat_confirmed:RAILS.rails.fiat_confirmed, card:RAILS.rails.card } });
  if (type === "blockchain")  return res.json({ meta:RAILS.meta, blockchain_anchors:RAILS.rails.blockchain_anchors });
  if (type === "stablecoins") return res.json({ meta:RAILS.meta, stablecoins:RAILS.rails.stablecoins });
  if (type === "investment")  return res.json({ meta:RAILS.meta, financial_services:RAILS.rails.financial_services });
  if (type === "tokenized")   return res.json({ meta:RAILS.meta, tokenized_fiat:RAILS.tokenized_fiat });
  if (currency !== "ALL")     return res.json({ meta:RAILS.meta, currency, note:"Filter by currency coming soon", all_rails:RAILS.rails.native });

  return res.json({ ...RAILS });
}
