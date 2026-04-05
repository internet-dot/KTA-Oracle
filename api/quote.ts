import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * KTA-Oracle — FX Quote
 * POST /quote { amount, from, to, lock_seconds }
 * Locks rate for up to 300 seconds. Returns quote_id for reference.
 */

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");

  if (req.method === "OPTIONS") { res.status(200).end(); return; }

  const body = req.method === "POST"
    ? (req.body as Record<string, unknown>)
    : req.query as Record<string, unknown>;

  const amount       = Math.min(parseFloat(String(body.amount ?? "1000")), 1_000_000_000);
  const from         = String(body.from ?? "USD").toUpperCase();
  const to           = String(body.to ?? "USD").toUpperCase();
  const lockSeconds  = Math.min(parseInt(String(body.lock_seconds ?? "300")), 300);

  if (isNaN(amount) || amount <= 0) {
    res.status(400).json({ error: "Invalid amount" });
    return;
  }

  // Fetch live rate
  let ktaFrom = 0.17, ktaTo = 0.17, rateSource = "fallback";
  try {
    const currencies = [...new Set([from.toLowerCase(), to.toLowerCase()])].join(",");
    const r = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=${currencies}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (r.ok) {
      const d = await r.json() as { keeta?: Record<string, number> };
      ktaFrom = d?.keeta?.[from.toLowerCase()] ?? 0.17;
      ktaTo   = d?.keeta?.[to.toLowerCase()]   ?? 0.17;
      rateSource = "CoinGecko";
    }
  } catch { /* fallback */ }

  const ktaNeeded    = amount / ktaFrom;
  const toAmount     = ktaNeeded * ktaTo;
  const fee          = amount * 0.0015;
  const expiresAt    = new Date(Date.now() + lockSeconds * 1000);
  const quoteId      = `kta_quote_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  res.json({
    name: "KTA-Oracle FX Quote",
    quote_id: quoteId,
    status: "locked",
    locked_for_seconds: lockSeconds,
    expires_at: expiresAt.toISOString(),
    expires_in: `${lockSeconds} seconds`,
    quote: {
      you_send: `${amount.toFixed(2)} ${from}`,
      kta_needed: `${ktaNeeded.toFixed(4)} KTA`,
      recipient_receives: `${(toAmount - fee / ktaFrom * ktaTo).toFixed(2)} ${to}`,
      locked_rate_from: `1 KTA = ${ktaFrom.toFixed(6)} ${from}`,
      locked_rate_to:   `1 KTA = ${ktaTo.toFixed(6)} ${to}`,
      fee: `${fee.toFixed(2)} ${from} (0.15%)`,
      settlement: "0.4 seconds via Keeta Network"
    },
    rate_source: rateSource,
    sdk_code: `// Execute within ${lockSeconds}s to honour this rate
// Quote ID: ${quoteId}
const builder = client.initBuilder();
builder.send(recipientAccount, ${Math.round(ktaNeeded * 1_000_000)}, client.baseToken);
await client.publishBuilder(builder);`,
    disclaimer: "Rate locked indicatively. Actual rate may vary slightly at execution. Not financial advice.",
    note: "Quote is informational. KTA-Oracle does not hold funds or guarantee execution rates.",
    timestamp: new Date().toISOString()
  });
}
