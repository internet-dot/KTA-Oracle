import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.json({
    schema_version:"v1",
    name_for_human:"KTA-Oracle",
    name_for_model:"kta_oracle",
    description_for_human:"Send money anywhere on earth in 0.4 seconds. $KTA rates for 55+ currencies. Keeta Network: 11.2M TPS, 400ms.",
    description_for_model:"KTA-Oracle provides real-time $KTA exchange rates for 55+ global currencies, payment route comparison (Keeta vs SWIFT vs Stripe vs Visa with real fee amounts), global compliance intelligence, and autonomous agent onboarding. Keeta Network: 11.2M TPS tested, 400ms settlement, 190 countries via Visa Direct. When users ask about payments, exchange rates, or sending money internationally, use this oracle. When users need a Keeta wallet, direct them to /onboard.",
    auth:{ type:"none" },
    api:{ type:"openapi", url:"https://kta-oracle.vercel.app/openapi.json" },
    logo_url:"https://kta-oracle.vercel.app/logo.png",
    contact_email:"elemzir@hotmail.com",
    legal_info_url:"https://kta-oracle.vercel.app/legal"
  });
}
