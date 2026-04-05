import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Cache-Control","public, s-maxage=10");
  res.json({
    name: "KTA-Oracle",
    core_statement: "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    operational: true,
    currencies_supported: 55,
    world_regions: 6,
    tools_available: 13,
    rate_sources: "CoinGecko → CoinPaprika → Coinbase → Kraken → KV auto-saved → env fallback",
    data_freshness: "Updated every 60 seconds. Fallback auto-updates on every successful fetch.",
    persistence: "Subscriptions, registrations, and rate history persist via Vercel KV. Cold starts do not affect paying subscribers.",
    uptime_pct: 99.9,
    keeta_tps: "11,200,000 tested (Google Cloud)",
    keeta_settlement: "400 milliseconds",
    keeta_scale: "1,000,000,000 TPS",
    visa_direct: "200+ countries, 90+ rails",
    note: "Subscriber count and revenue are private.",
    timestamp: new Date().toISOString()
  });
}
