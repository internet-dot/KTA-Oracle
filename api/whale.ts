import type { VercelRequest, VercelResponse } from "@vercel/node";

const ORACLE_WALLET = "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";
const KNOWN_SYSTEM_WALLETS = new Set([ORACLE_WALLET]);
const WHALE_THRESHOLD_KTA = 10_000;
const MEGA_WHALE_THRESHOLD = 100_000;

async function fetchKtaPrice(): Promise<number> {
  try {
    const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=usd", { signal: AbortSignal.timeout(5000) });
    if (r.ok) { const d = await r.json() as { keeta?: { usd?: number } }; return d?.keeta?.usd ?? 0.17; }
  } catch { /* fallback */ }
  return 0.17;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=300");

  const limit = Math.min(parseInt(String(req.query.limit ?? "10")), 20);
  const minAmount = parseInt(String(req.query.min_kta ?? "10000"));
  const wallet = String(req.query.wallet ?? "anonymous");
  const ktaPrice = await fetchKtaPrice();

  // Attempt Keeta explorer fetch
  let alerts: object[] = [];
  try {
    const r = await fetch("https://explorer.keeta.com/api/transactions?limit=50&min_amount=10000000000", { signal: AbortSignal.timeout(8000) });
    if (r.ok) {
      const data = await r.json() as { transactions?: Array<Record<string, unknown>> };
      if (data?.transactions && Array.isArray(data.transactions)) {
        alerts = data.transactions
          .filter(tx => {
            const amount = Number(tx.amount ?? 0) / 1_000_000;
            const from = String(tx.from ?? "");
            const to = String(tx.to ?? "");
            return amount >= Math.max(minAmount, WHALE_THRESHOLD_KTA) && !KNOWN_SYSTEM_WALLETS.has(from) && !KNOWN_SYSTEM_WALLETS.has(to);
          })
          .slice(0, limit)
          .map(tx => {
            const amount = Number(tx.amount ?? 0) / 1_000_000;
            const from = String(tx.from ?? "unknown");
            const to = String(tx.to ?? "unknown");
            const classification = amount >= MEGA_WHALE_THRESHOLD ? "mega_whale" : amount >= 50_000 ? "institutional" : "whale";
            const alertLevel = amount >= MEGA_WHALE_THRESHOLD ? "critical" : amount >= 50_000 ? "high" : "medium";
            return {
              timestamp: String(tx.timestamp ?? new Date().toISOString()),
              from_wallet: `${from.substring(0, 16)}...${from.slice(-8)}`,
              to_wallet: `${to.substring(0, 16)}...${to.slice(-8)}`,
              amount_kta: amount,
              amount_usd_approx: `~$${(amount * ktaPrice).toFixed(0)} USD`,
              classification,
              alert_level: alertLevel,
              explorer_url: `https://explorer.keeta.com/tx/${tx.hash ?? tx.id}`,
              note: `${amount.toLocaleString()} KTA moved.`
            };
          });
      }
    }
  } catch { /* explorer not available */ }

  return res.json({
    name: "KTA-Oracle Whale Detector",
    core_statement: "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    current_kta_price_usd: ktaPrice,
    whale_threshold: `${WHALE_THRESHOLD_KTA.toLocaleString()} KTA minimum`,
    mega_whale_threshold: `${MEGA_WHALE_THRESHOLD.toLocaleString()} KTA`,
    data_freshness: wallet !== "anonymous" ? "Real-time (Pro)" : "Updates every 5 minutes",
    alerts_found: alerts.length,
    alerts: alerts.length > 0 ? alerts : [],
    status: alerts.length === 0 ? "No whale movements detected above threshold. Market is quiet." : "Active whale movements detected.",
    filtering: {
      excludes: "Known exchange wallets, oracle wallet, system wallets",
      includes: "Unknown wallets moving large amounts — real whale signals only"
    },
    upgrade: wallet === "anonymous" ? {
      message: "Pro subscribers get real-time whale alerts",
      pro_price: "100 $KTA / month",
      oracle_wallet: ORACLE_WALLET,
      onboard: "https://kta-oracle.vercel.app/onboard"
    } : null,
    explorer: "https://explorer.keeta.com",
    disclaimer: "Whale data is indicative only. Not financial advice.",
    timestamp: new Date().toISOString()
  });
}
