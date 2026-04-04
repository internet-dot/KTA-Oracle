import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Content-Type","text/plain; charset=utf-8");
  res.send(`KTA-Oracle — Privacy Policy | April 2026 | GDPR Compliant

WHAT WE COLLECT
  IP addresses — fraud prevention only. Daily reset. Not stored permanently.
  Keeta wallet addresses — subscription management only.

WHAT WE DO NOT DO
  No personal data sold or shared.
  No cookies. No tracking. No analytics.
  No attempt to link wallets to real-world identities.
  No marketing communications.

WHY (Legal basis GDPR)
  IPs: Legitimate interest — prevent abuse. Art 6(1)(f).
  Wallets: Contract performance. Art 6(1)(b).

THIRD PARTIES
  Rates fetched from CoinGecko, CoinPaprika, Coinbase, Kraken.
  Your IP is not shared with them.
  Keeta Network transactions are public by blockchain nature.

YOUR RIGHTS
  Access, deletion, objection: Contact via Keeta Discord #builders.
  IP data resets daily. Wallet subscriptions expire automatically.

SECURITY
  KEETA_SEED held in encrypted environment variables only.
  Never exposed in any response or log.

CHILDREN
  Not directed at anyone under 18.

Contact: Keeta Discord #builders`);
}
