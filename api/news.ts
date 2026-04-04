import type { VercelRequest, VercelResponse } from "@vercel/node";

const KEETA_OFFICIAL = {
  twitter: "https://twitter.com/keetanetwork",
  discord: "https://discord.com/invite/keeta",
  website: "https://keeta.com",
  docs: "https://docs.keeta.com",
  explorer: "https://explorer.keeta.com",
  github: "https://github.com/keetanetwork"
};

const CONFIRMED_MILESTONES = [
  { date:"2026-04-02", title:"Keeta × Visa Direct — 200+ countries live", summary:"Keeta confirmed Visa Direct covering 200+ countries with 90+ rails including Bank Transfer, Push to Card, and Mobile Wallet.", category:"partnership", impact:"critical", source:"keeta.com/networks-payments" },
  { date:"2026-01-01", title:"Bank acquisition announced", summary:"Keeta announced agreement to acquire an undisclosed bank using 35M KTA from reserves. Subject to regulatory approval.", category:"corporate", impact:"high", source:"Keeta official announcement" },
  { date:"2025-09-22", title:"Keeta Mainnet launched", summary:"Keeta Network mainnet went live.", category:"network", impact:"critical", source:"keeta.com" },
  { date:"2025-06-01", title:"11.2M TPS verified by Google Cloud", summary:"Chainspect and Google Cloud verified Keeta at 11,200,000 TPS — fastest blockchain ever tested.", category:"technology", impact:"critical", source:"Chainspect + Google Cloud" }
];

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=300");

  const category = String(req.query.category ?? "all").toLowerCase();
  const limit = Math.min(parseInt(String(req.query.limit ?? "10")), 20);

  let price = 0, change24h = 0, volume24h = 0, marketCap = 0, source = "fallback";
  try {
    const r = await fetch("https://api.coingecko.com/api/v3/coins/keeta?localization=false&tickers=false&community_data=false&developer_data=false", { signal: AbortSignal.timeout(6000) });
    if (r.ok) {
      const d = await r.json() as { market_data?: { current_price?: { usd?: number }; price_change_percentage_24h?: number; total_volume?: { usd?: number }; market_cap?: { usd?: number } } };
      price = d?.market_data?.current_price?.usd ?? 0;
      change24h = d?.market_data?.price_change_percentage_24h ?? 0;
      volume24h = d?.market_data?.total_volume?.usd ?? 0;
      marketCap = d?.market_data?.market_cap?.usd ?? 0;
      source = "CoinGecko";
    }
  } catch { /* fallback */ }

  const sentiment = change24h >= 5 ? "STRONGLY BULLISH" : change24h >= 2 ? "BULLISH" : change24h >= -2 ? "NEUTRAL" : change24h >= -5 ? "BEARISH" : "STRONGLY BEARISH";
  const milestones = CONFIRMED_MILESTONES.filter(m => category === "all" || m.category === category).slice(0, limit);

  return res.json({
    name: "KTA-Oracle News Feed",
    core_statement: "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    market: {
      price_usd: price > 0 ? `$${price.toFixed(4)}` : "Fetching...",
      change_24h: `${change24h >= 0 ? "+" : ""}${change24h.toFixed(2)}%`,
      volume_24h_usd: volume24h > 0 ? `$${(volume24h / 1_000_000).toFixed(2)}M` : "Fetching...",
      market_cap_usd: marketCap > 0 ? `$${(marketCap / 1_000_000).toFixed(2)}M` : "Fetching...",
      sentiment,
      source
    },
    latest_milestones: milestones,
    official_channels: KEETA_OFFICIAL,
    upcoming_confirmed: {
      fiat_anchors_dex: "Fiat on/off-ramps + native DEX — on roadmap",
      keeta_pay: "Non-custodial banking UX for mobile and web — announced",
      keeta_card: "Debit card for spending KUSD — announced",
      public_repos: "Open-source + community grants — announced",
      bank_acquisition: "Pending regulatory approval — announced January 2026"
    },
    disclaimer: "Market data from CoinGecko. Milestones from official Keeta channels. Not financial advice.",
    timestamp: new Date().toISOString()
  });
}
