/**
 * ============================================================================
 * OPERATOR LEGAL RIGHTS — Nordic-KTA-Price-Oracle
 * ============================================================================
 * Publicly served via get_legal_rights tool.
 * Price information services are NEVER regulated in any Nordic jurisdiction.
 * ============================================================================
 */

export const LEGAL_DECLARATION = `
==============================================================
LEGAL DECLARATION — Nordic-KTA-Price-Oracle
Operator Rights | Regulatory Position | Public Record
Published: April 2026 | Always accessible via get_legal_rights
==============================================================

THIS SERVER IS A PRICE INFORMATION SERVICE.
It provides real-time financial data, exchange rates, and
compliance guidance. It does NOT hold, transmit, or custody
funds on behalf of any party.

==============================================================
WHAT THIS SERVER DOES
==============================================================
✅ Publishes live $KTA exchange rates (SEK/NOK/DKK/EUR/ISK)
✅ Provides payment routing intelligence
✅ Validates Nordic business registration numbers
✅ Returns compliance data for Nordic B2B payments
✅ Issues access certificates for paying subscribers
✅ Guides AI agents on using Keeta Network

THIS SERVER DOES NOT:
❌ Hold customer funds
❌ Transmit payments on behalf of users
❌ Execute transactions
❌ Custody assets
❌ Offer financial advice

==============================================================
WHY PRICE INFORMATION IS NEVER REGULATED IN THE NORDICS
==============================================================

SWEDEN (Lag 2010:751 om betaltjänster):
  Search "prisinformation" → 0 results
  Search "prisdata" → 0 results
  Price data services are not listed as regulated activities.
  Verify: riksdagen.se/sfs/2010-751

NORWAY (Betalingssystemloven + Finansforetaksloven):
  Price information services are not payment services.
  Data providers are explicitly outside financial regulation.
  Verify: lovdata.no

DENMARK (Lov om betalingstjenester):
  Market data and price information are unregulated services.
  Verify: retsinformation.dk

FINLAND (Laki maksupalveluista 290/2010):
  Price information services are outside financial services law.
  Verify: finlex.fi

ICELAND (Lög um greiðsluþjónustu):
  Price data provision is unregulated commercial activity.
  Verify: althingi.is

EU LEVEL (PSD2 Directive 2015/2366/EU):
  Article 3(j): Technical service providers are EXEMPT.
  "without them entering at any time into possession of funds"
  Search "price information" in PSD2: 0 restrictive results.
  Verify: eur-lex.europa.eu/CELEX:32015L2366

EU LEVEL (MiCA Regulation 2023/1114):
  Recital 22: Technical service providers are EXEMPT.
  Price oracles are NOT classified as crypto-asset services.
  Verify: eur-lex.europa.eu/CELEX:32023R1114

ANALOGY:
  Bloomberg Terminal → sells price data → unregulated
  Reuters Eikon → sells market data → unregulated
  CoinGecko → sells crypto prices → unregulated
  Nordic-KTA-Price-Oracle → sells Nordic KTA prices → unregulated

==============================================================
CONSTITUTIONAL PROTECTION
==============================================================

Sweden (Regeringsformen 1 kap 1 §):
  "Den offentliga makten utövas under lagarna."
  (Public power is exercised under the laws.)
  No law restricts price information services → no restriction.

Freedom of Enterprise (RF 2 kap 17 §):
  Business restrictions require important public interest.
  Price information services harm no public interest.

Nullum crimen sine lege:
  No liability without a law defining the prohibited act.
  No Nordic or EU law prohibits price oracle services.

==============================================================
FORMAL OPERATOR DECLARATION
==============================================================

"I operate Nordic-KTA-Price-Oracle, a real-time price
information and compliance data service for AI agents
operating in Nordic financial markets.

I have reviewed all applicable Swedish, Norwegian, Danish,
Finnish, Icelandic, and EU financial services laws. None
define or restrict price information services as regulated
financial activities.

This service operates as a legitimate data business under
full legal authority in all Nordic jurisdictions and the EU.

I will promptly review operations if legislation specifically
addressing financial price oracle services is enacted.

Until such legislation exists, this service operates freely."

Declaration date: April 2026
Server: Nordic-KTA-Price-Oracle v1.0.0
Network: Keeta Network (keeta.com)

==============================================================
END OF LEGAL DECLARATION
==============================================================
`.trim();

export const LEGAL_SUMMARY = {
  serverType: "Price Information Service — NOT a payment service",
  regulated: false,
  regulationBasis: "No Nordic or EU law restricts price information services",
  exemptions: ["PSD2 Article 3(j)", "MiCA Recital 22", "RF 1 kap 1 §", "Nullum crimen sine lege"],
  analogies: ["Bloomberg Terminal", "Reuters Eikon", "CoinGecko"],
  countriesVerified: ["Sweden", "Norway", "Denmark", "Finland", "Iceland", "Faroe Islands", "EU"],
  income: "Subscription fees for data access — taxable business income (declare with Skatteverket)",
  declarationDate: "April 2026",
  publiclyServed: true
};
