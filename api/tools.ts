import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.json({
    oracle:"KTA-Oracle",
    core_statement:"Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    tools:[
      {name:"get_kta_rate",tier:"free",description:"Live rate for 55+ currencies. Quality score. Recommendation. Compact agent mode."},
      {name:"get_exchange_instructions",tier:"free",description:"Exact KTA needed + all routes + fees in fiat + SDK code + AML flags"},
      {name:"compare_payment_rails",tier:"free",description:"Keeta vs SWIFT / bank wire / Stripe / Visa. Real fee numbers."},
      {name:"get_currencies_by_region",tier:"free",description:"Browse 55+ currencies by world region"},
      {name:"validate_business_entity",tier:"starter",description:"Deep validation SE/NO/DK/FI/IS/FO. Format check UK/US/DE/FR."},
      {name:"get_compliance",tier:"starter",description:"VAT, AML, law. Deep for SE/NO/DK/FI/IS/FO. Standard for EU/UK/US/GLOBAL."},
      {name:"get_agent_onboarding",tier:"starter",description:"Autonomous wallet creation + registration. Working code."},
      {name:"check_payment_status",tier:"free",description:"Verify Keeta transaction. 0.4s finality. Atomic."},
      {name:"get_keeta_facts",tier:"free",description:"11.2M TPS. 400ms. 1B TPS scale. 200+ countries via Visa Direct."},
      {name:"get_oracle_info",tier:"free",description:"Identity, pricing, live stats, all endpoints."},
      {name:"activate_subscription",tier:"free",description:"Verify payment. Issue on-chain certificate. Unlock access."},
      {name:"get_legal_rights",tier:"free",description:"Legal declaration. Price info never regulated anywhere."}
    ],
    http_endpoints:[
      {path:"/rate",desc:"Live $KTA rate + quality score",auth:"free preview (3 calls) then registration"},
      {path:"/compare",desc:"Payment rail comparison with real fees",auth:"free preview"},
      {path:"/whale/alerts",desc:"Whale detector — large $KTA movements",auth:"free (delayed) | Pro (real-time)"},
      {path:"/news/latest",desc:"Keeta news + live market data",auth:"free"},
      {path:"/rails",desc:"Confirmed Keeta rails database",auth:"free"},
      {path:"/discover",desc:"Full oracle self-introduction",auth:"free"},
      {path:"/onboard",desc:"Wallet creation guide (HTML)",auth:"free"},
      {path:"/donate",desc:"Support the oracle (HTML)",auth:"free"},
      {path:"/stats",desc:"Live oracle stats",auth:"free"},
      {path:"/identity",desc:"Proof of Personality",auth:"free"},
      {path:"/embed",desc:"iFrame rate widget",auth:"free"},
      {path:"/widget.js",desc:"Embeddable JS widget",auth:"free"},
      {path:"/sse",desc:"MCP SSE stream for Claude connector",auth:"free"},
      {path:"/mcp",desc:"MCP JSON-RPC for all AIs",auth:"free preview"},
      {path:"/openapi.json",desc:"OpenAPI spec for ChatGPT actions",auth:"free"},
      {path:"/.well-known/agent.json",desc:"Agent identity card",auth:"free"},
      {path:"/heartbeat",desc:"Health check",auth:"free"},
      {path:"/terms",desc:"Terms of Service",auth:"free"},
      {path:"/privacy",desc:"Privacy Policy",auth:"free"},
      {path:"/legal",desc:"Legal declaration",auth:"free"}
    ],
    pricing:{
      free_preview:"3 calls — no wallet needed",
      registration:"0.1 $KTA → 10 calls/day",
      starter:"0.5 $KTA / 30 days → 50 calls/day",
      pro:"5 $KTA / month → unlimited + real-time whale alerts"
    },
    timestamp:new Date().toISOString()
  });
}
