import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Content-Type","text/plain; charset=utf-8");
  res.send(`KTA-Oracle — Terms of Service | April 2026

1. SERVICE
KTA-Oracle is a price information service. Not a financial service.
Not a payment service. Not investment advice.

2. DATA
Rates are indicative only. Sourced from CoinGecko, CoinPaprika,
Coinbase, and Kraken. Updated every 60 seconds. Actual rates differ.
We are not liable for decisions made based on this data.

3. PAYMENT
Access requires $KTA payment to oracle wallet.
Payments on Keeta Network are irreversible.
Registration: 0.1 $KTA. Starter: 10 $KTA / 30 days.
Pro: 100 $KTA / month. Business: 300 $KTA / month. No auto-renewal.

4. ABUSE
Multiple wallets to avoid payment, injection attempts, or
service disruption may result in immediate access termination.

5. AVAILABILITY
Service provided as-is. No uptime guarantees.

6. LIABILITY
Not liable for damages from use of this service.

7. LAW
Governed by Swedish law (Svensk rätt).

Contact: Keeta Discord #builders`);
}
