import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * KTA-Oracle — Batch Rate Endpoint
 * GET  /rate/batch?currencies=USD,EUR,SEK,JPY,AED
 * POST /rate/batch  { currencies: ["USD","EUR","SEK"] }
 * Returns all requested rates in one call.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Cache-Control", "public, s-maxage=60");

  if (req.method === "OPTIONS") { res.status(200).end(); return; }

  // Parse currencies from GET or POST
  let currencies: string[] = [];

  if (req.method === "POST") {
    const body = req.body as { currencies?: string[] };
    currencies = body?.currencies ?? [];
  } else {
    const raw = String(req.query.currencies ?? "USD,EUR,GBP,SEK,NOK,JPY,AED,SGD");
    currencies = raw.split(",").map(c => c.trim().toUpperCase()).filter(Boolean);
  }

  // Cap at 20 currencies per batch
  currencies = currencies.slice(0, 20);

  if (currencies.length === 0) {
    res.status(400).json({ error: "Provide currencies as comma-separated list or JSON array" });
    return;
  }

  // Fetch all from CoinGecko in one call
  const ids = currencies.map(c => c.toLowerCase()).join(",");
  let rates: Record<string, number> = {};
  let source = "fallback";

  try {
    const r = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=${ids}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (r.ok) {
      const d = await r.json() as { keeta?: Record<string, number> };
      rates = d?.keeta ?? {};
      source = "CoinGecko";
    }
  } catch { /* use fallback */ }

  // Build response
  const results: Record<string, object> = {};
  for (const currency of currencies) {
    const rate = rates[currency.toLowerCase()];
    if (rate) {
      results[currency] = {
        rate: `1 KTA = ${rate.toFixed(4)} ${currency}`,
        inverse: `1 ${currency} = ${(1/rate).toFixed(6)} KTA`,
        raw: rate
      };
    } else {
      results[currency] = { error: "Rate not available", currency };
    }
  }

  res.json({
    name: "KTA-Oracle Batch Rates",
    currencies_requested: currencies.length,
    currencies_returned: Object.keys(results).filter(k => !(results[k] as Record<string,unknown>).error).length,
    source,
    fetched_at: new Date().toISOString(),
    rates: results,
    disclaimer: "Indicative rates. Not financial advice.",
    single_rate: "GET /rate?currency=USD",
    all_55_currencies: "GET /rate?currency=ALL"
  });
}
