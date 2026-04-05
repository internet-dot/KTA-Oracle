import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * KTA-Oracle — Payment Calculator
 * GET /calculate?amount=10000&from=SEK&to=AED&recipient_country=UAE
 * Returns exact KTA needed, fees, route, and ready-to-use SDK code.
 */

const RAILS: Record<string, { name: string; fee_pct: number; fixed_fee: number; time: string; available: boolean }> = {
  keeta_native:    { name: "Keeta Native",        fee_pct: 0.0015, fixed_fee: 0,    time: "0.4 seconds",    available: true  },
  visa_direct:     { name: "Keeta × Visa Direct", fee_pct: 0.0020, fixed_fee: 0,    time: "Seconds",        available: true  },
  ach:             { name: "ACH (USD)",            fee_pct: 0.0010, fixed_fee: 0.25, time: "1-3 days",       available: true  },
  wire:            { name: "Wire Transfer",        fee_pct: 0.0010, fixed_fee: 15,   time: "Same day",       available: true  },
  card_delivery:   { name: "Card Delivery",        fee_pct: 0.0020, fixed_fee: 0,    time: "Instant",        available: true  },
  swift:           { name: "SWIFT",                fee_pct: 0.0200, fixed_fee: 50,   time: "1-5 business days", available: false },
  stripe:          { name: "Stripe",               fee_pct: 0.0290, fixed_fee: 0.30, time: "2-7 days",       available: false },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=30");

  const amount   = Math.min(parseFloat(String(req.query.amount ?? "1000")), 1_000_000_000);
  const from     = String(req.query.from     ?? "USD").toUpperCase();
  const to       = String(req.query.to       ?? "USD").toUpperCase();
  const country  = String(req.query.recipient_country ?? "").toUpperCase();

  if (isNaN(amount) || amount <= 0) {
    res.status(400).json({ error: "Invalid amount" });
    return;
  }

  // Fetch live KTA rates
  let ktaFrom = 0.17, ktaTo = 0.17;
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
    }
  } catch { /* fallback */ }

  // Calculate KTA needed
  const ktaNeeded = amount / ktaFrom;
  const toAmount  = ktaNeeded * ktaTo;

  // Calculate fees for each rail
  const railComparison: Record<string, object> = {};
  for (const [key, rail] of Object.entries(RAILS)) {
    const fee = amount * rail.fee_pct + rail.fixed_fee;
    railComparison[key] = {
      name: rail.name,
      fee_amount: `${fee.toFixed(2)} ${from}`,
      fee_pct: `${(rail.fee_pct * 100).toFixed(2)}%`,
      time: rail.time,
      keeta_native: rail.available,
      you_receive: `${(toAmount - (fee / ktaFrom * ktaTo)).toFixed(2)} ${to}`,
      recommended: key === "keeta_native" || key === "visa_direct"
    };
  }

  // Best route
  const keetaFee = amount * 0.0015;
  const swiftFee = amount * 0.02 + 50;

  res.json({
    name: "KTA-Oracle Payment Calculator",
    calculation: {
      you_send: `${amount.toFixed(2)} ${from}`,
      kta_needed: `${ktaNeeded.toFixed(4)} KTA`,
      recipient_receives: `${toAmount.toFixed(2)} ${to}`,
      exchange_rate: `1 KTA = ${ktaFrom.toFixed(4)} ${from} | 1 KTA = ${ktaTo.toFixed(4)} ${to}`,
      recipient_country: country || "Not specified"
    },
    recommended: {
      rail: "Keeta Native (or Visa Direct for card delivery)",
      fee: `${keetaFee.toFixed(2)} ${from}`,
      time: "0.4 seconds",
      vs_swift_savings: `${(swiftFee - keetaFee).toFixed(2)} ${from} saved`
    },
    all_rails: railComparison,
    sdk_code: `// Execute this payment via Keeta SDK
const builder = client.initBuilder();
builder.send(recipientAccount, ${Math.round(ktaNeeded * 1_000_000)}, client.baseToken);
// Amount in micro-KTA: ${ktaNeeded.toFixed(4)} KTA = ${Math.round(ktaNeeded * 1_000_000)} micro-KTA
await client.publishBuilder(builder);`,
    disclaimer: "Rates are live and indicative. Fees are estimates. Not financial advice.",
    onboard: "https://kta-oracle.vercel.app/onboard",
    timestamp: new Date().toISOString()
  });
}
