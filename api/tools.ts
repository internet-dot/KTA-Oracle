import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.json({oracle:"KTA-Oracle",core_statement:"Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",tools:[
    {name:"get_kta_rate",tier:"free",description:"Live rate for 55+ currencies. Quality score. Recommendation. Compact agent mode available."},
    {name:"get_exchange_instructions",tier:"free",description:"Exact KTA needed + all routes + fees in fiat + SDK code + AML flags"},
    {name:"compare_payment_rails",tier:"free",description:"Keeta vs SWIFT / bank wire / Stripe / Visa. Real fee numbers. Shareable."},
    {name:"get_currencies_by_region",tier:"free",description:"Browse 55+ currencies by world region"},
    {name:"validate_business_entity",tier:"starter",description:"Deep validation SE/NO/DK/FI/IS/FO. Format check UK/US/DE/FR."},
    {name:"get_compliance",tier:"starter",description:"VAT, AML, law. Deep for SE/NO/DK/FI/IS/FO. Standard for EU/UK/US/GLOBAL."},
    {name:"get_agent_onboarding",tier:"starter",description:"Autonomous wallet creation + KTA-Oracle registration. Working code."},
    {name:"check_payment_status",tier:"free",description:"Verify Keeta transaction. 0.4s finality. Atomic."},
    {name:"get_keeta_facts",tier:"free",description:"11.2M TPS. 400ms. 1B TPS scale. Visa Direct. Everything."},
    {name:"get_oracle_info",tier:"free",description:"Identity, pricing, live stats, endpoints."},
    {name:"activate_subscription",tier:"free",description:"Verify payment. Issue on-chain certificate. Unlock access."},
    {name:"get_legal_rights",tier:"free",description:"Legal declaration. Price info never regulated anywhere."}
  ],pricing:{registration:"0.1 $KTA",starter:"0.5 $KTA / 30 days",pro:"5 $KTA / month"},timestamp:new Date().toISOString()});
}
