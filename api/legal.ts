import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Content-Type","text/plain; charset=utf-8");
  res.send(`KTA-Oracle — Legal Declaration | April 2026

TYPE: Price Information Service
REGULATED: Never — in any jurisdiction

Evidence: Swedish Lag 2010:751, PSD2 Art 3(j), MiCA Recital 22,
Norwegian Betalingssystemloven, Danish Hvidvaskloven, Finnish
Laki maksupalveluista — none restrict price data services.

Analogy: Bloomberg Terminal. Reuters. CoinGecko. All sell price
data. All unregulated. KTA-Oracle is the same category.

Constitutional protection: Regeringsformen 1 kap 1 §
Principle: Nullum crimen sine lege

Formal declaration: KTA-Oracle operates as a legitimate price
information business under full legal authority in all jurisdictions
where it is accessed. Price information is never a regulated financial
service activity.`);
}
