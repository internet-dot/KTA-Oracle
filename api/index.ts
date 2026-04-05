import type { VercelRequest, VercelResponse } from "@vercel/node";

const ORACLE_WALLET = "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=30");

  let rates: Record<string, number> = {};
  let change24h = 0;
  let volume24h = 0;
  let marketCap = 0;
  let rateSource = "fallback";

  try {
    const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=usd,eur,gbp,jpy,sek,nok,aed,sgd", { signal: AbortSignal.timeout(5000) });
    if (r.ok) { const d = await r.json() as { keeta?: Record<string,number> }; if (d?.keeta) { rates = d.keeta; rateSource = "CoinGecko"; } }
  } catch { /* use fallback */ }

  try {
    const r = await fetch("https://api.coingecko.com/api/v3/coins/keeta?localization=false&tickers=false&community_data=false&developer_data=false", { signal: AbortSignal.timeout(5000) });
    if (r.ok) { const d = await r.json() as { market_data?: { price_change_percentage_24h?: number; total_volume?: { usd?: number }; market_cap?: { usd?: number } } }; change24h = d?.market_data?.price_change_percentage_24h ?? 0; volume24h = d?.market_data?.total_volume?.usd ?? 0; marketCap = d?.market_data?.market_cap?.usd ?? 0; }
  } catch { /* use fallback */ }

  const usdPrice = rates.usd ?? 0.17;
  const swiftFee = 50000 * 0.02 + 50;
  const keetaFee = 50000 * 0.0015;
  const sentiment = change24h >= 5 ? "BULLISH" : change24h >= 0 ? "NEUTRAL" : "BEARISH";

  res.json({
    name: "KTA-Oracle",
    tagline: "The only AI oracle for Keeta Network. Whale alerts. Live rates. 200+ countries. The most complete Keeta intelligence ever built.",
    core_statement: "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    live_market: {
      kta_usd: usdPrice.toFixed(4),
      change_24h: `${change24h >= 0 ? "+" : ""}${change24h.toFixed(2)}%`,
      sentiment,
      volume_24h: volume24h > 0 ? `$${(volume24h / 1_000_000).toFixed(2)}M` : "Loading...",
      market_cap: marketCap > 0 ? `$${(marketCap / 1_000_000).toFixed(2)}M` : "Loading...",
      source: rateSource
    },
    live_rates: {
      USD: rates.usd ? `1 KTA = ${rates.usd.toFixed(4)} USD` : "Loading...",
      EUR: rates.eur ? `1 KTA = ${rates.eur.toFixed(4)} EUR` : "Loading...",
      GBP: rates.gbp ? `1 KTA = ${rates.gbp.toFixed(4)} GBP` : "Loading...",
      SEK: rates.sek ? `1 KTA = ${rates.sek.toFixed(4)} SEK` : "Loading...",
      NOK: rates.nok ? `1 KTA = ${rates.nok.toFixed(4)} NOK` : "Loading...",
      JPY: rates.jpy ? `1 KTA = ${rates.jpy.toFixed(2)} JPY` : "Loading...",
      AED: rates.aed ? `1 KTA = ${rates.aed.toFixed(4)} AED` : "Loading...",
      SGD: rates.sgd ? `1 KTA = ${rates.sgd.toFixed(4)} SGD` : "Loading..."
    },
    proof_of_value: {
      scenario: "Send $50,000 internationally",
      swift: { fee:`$${swiftFee.toFixed(0)}`, time:"1-5 business days" },
      keeta: { fee:`$${keetaFee.toFixed(2)}`, time:"0.4 seconds" },
      you_save: `$${(swiftFee-keetaFee).toFixed(0)} and 5 days`,
      verify: "https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd"
    },
    capabilities: {
      rates: "55+ global currencies with quality scoring",
      rails: "Visa Direct (200+ countries), ACH, Wire, Card, USDC/EURC, Atomic Swaps",
      compliance: "Deep: SE/NO/DK/FI/IS/FO. Standard: EU/UK/US/GLOBAL",
      whale_detector: "/whale/alerts — monitor large $KTA movements",
      news_feed: "/news/latest — Keeta announcements and market updates",
      entity_validation: "Business number validation worldwide",
      donations: "/donate — support the oracle"
    },
    try_free_now: {
      message: "3 calls free — no wallet needed",
      rate: "/rate?currency=USD",
      compare: "/compare?from=swift&amount=50000&currency=usd",
      whale: "/whale/alerts",
      news: "/news/latest",
      rails: "/rails",
      donate: "/donate",
      onboard: "/onboard"
    },
    connect_your_ai: {
      claude:  "/sse — Settings → Connectors",
      chatgpt: "/openapi.json — Custom GPT Actions",
      gemini:  "REST API — GET /rate?currency=USD",
      grok:    "REST API — GET /rate?currency=USD",
      mcp:     "POST /mcp — JSON-RPC 2.0",
      smithery:"smithery.ai → KTA-Oracle → Connect"
    },
    pricing: {
      free_preview: "Free Preview · 10 calls/day · No wallet needed",
      registration: "0.1 $KTA → 20 calls/day",
      starter: "10 $KTA / 30 days → unlimited calls",
      pro: "100 $KTA / month → unlimited + all compliance tools",
      business: "300 $KTA / month → unlimited + all tools + priority support",
      oracle_wallet: ORACLE_WALLET
    },
    keeta_network: {
      tps: "11,200,000 tested — Google Cloud",
      settlement: "400 milliseconds",
      scale: "1,000,000,000 TPS",
      countries: "200+ via Visa Direct",
      rails: "90+ fiat rails",
      atomic_swaps: "Any two assets, trustless, instant",
      bank_acquisition: "Announced January 2026",
      investors: "Eric Schmidt — $20M raised"
    },
    support: {
      donate: "https://kta-oracle.vercel.app/donate",
      github: "https://github.com/Elemzir/KTA-Oracle",
      discord: "Keeta Discord #builders"
    },
    timestamp: new Date().toISOString()
  });
}
