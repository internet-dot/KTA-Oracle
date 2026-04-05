import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * KTA-Oracle — Historical Rate Data
 * GET /rate/history?currency=USD&days=30
 * GET /rate/history?currency=SEK&from=2026-01-01&to=2026-04-01
 *
 * Returns historical KTA rates for accounting and reporting.
 * Data sourced from CoinGecko market chart API.
 */

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=3600");

  const currency = String(req.query.currency ?? "USD").toUpperCase();
  const days     = Math.min(parseInt(String(req.query.days ?? "30")), 365);

  if (!currency || currency.length !== 3) {
    res.status(400).json({ error: "Invalid currency code" });
    return;
  }

  try {
    // CoinGecko market chart (free, no API key)
    const r = await fetch(
      `https://api.coingecko.com/api/v3/coins/keeta/market_chart?vs_currency=${currency.toLowerCase()}&days=${days}&interval=daily`,
      { signal: AbortSignal.timeout(10000) }
    );

    if (!r.ok) {
      res.status(503).json({
        error: "Historical data temporarily unavailable",
        fallback: `Try live rate: https://kta-oracle.vercel.app/rate?currency=${currency}`,
        note: "CoinGecko free tier may rate limit. Try again in 60 seconds."
      });
      return;
    }

    const data = await r.json() as { prices?: [number, number][] };
    const prices = data?.prices ?? [];

    if (prices.length === 0) {
      res.status(404).json({ error: `No historical data for KTA/${currency}` });
      return;
    }

    // Format data points
    const history = prices.map(([timestamp, price]) => ({
      date: new Date(timestamp).toISOString().split("T")[0],
      rate: parseFloat(price.toFixed(6)),
      formatted: `1 KTA = ${price.toFixed(4)} ${currency}`
    }));

    // Stats
    const rateValues = prices.map(([, p]) => p);
    const high = Math.max(...rateValues);
    const low  = Math.min(...rateValues);
    const avg  = rateValues.reduce((a, b) => a + b, 0) / rateValues.length;
    const first = rateValues[0];
    const last  = rateValues[rateValues.length - 1];
    const change = ((last - first) / first * 100);

    res.json({
      name: "KTA-Oracle Historical Rates",
      currency,
      period_days: days,
      data_points: history.length,
      statistics: {
        high:    `${high.toFixed(4)} ${currency}`,
        low:     `${low.toFixed(4)} ${currency}`,
        average: `${avg.toFixed(4)} ${currency}`,
        start:   `${first.toFixed(4)} ${currency}`,
        end:     `${last.toFixed(4)} ${currency}`,
        change:  `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`
      },
      history,
      use_case: "Use specific date rates for accounting, invoicing, and tax reporting.",
      source: "CoinGecko",
      disclaimer: "Historical rates are indicative. Not financial advice. Verify with your accountant.",
      live_rate: `https://kta-oracle.vercel.app/rate?currency=${currency}`,
      timestamp: new Date().toISOString()
    });

  } catch (e) {
    res.status(503).json({
      error: "Historical data temporarily unavailable",
      message: e instanceof Error ? e.message : "Fetch failed",
      fallback: `https://kta-oracle.vercel.app/rate?currency=${currency}`
    });
  }
}
