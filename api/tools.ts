import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.json({
    oracle:"KTA-Oracle",
    core_statement:"Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    tools:[
      {name:"get_kta_rate",tier:"registration",description:"Live rate for 55+ currencies. Quality score. Recommendation. Compact agent mode."},
      {name:"compare_payment_rails",tier:"registration",description:"Keeta vs SWIFT / bank wire / Stripe / Visa. Real fee numbers."},
      {name:"get_keeta_facts",tier:"registration",description:"11.2M TPS. 400ms. 1B TPS scale. 200+ countries via Visa Direct."},
      {name:"get_oracle_info",tier:"registration",description:"Identity, pricing, live stats, all endpoints."},
      {name:"get_wallet_onboarding",tier:"registration",description:"Step-by-step wallet creation + connection guide for any platform."},
      {name:"activate_subscription",tier:"registration",description:"Verify payment. Issue on-chain certificate. Unlock access."},
      {name:"get_legal_rights",tier:"registration",description:"Legal declaration. Price info never regulated anywhere."},
      {name:"get_exchange_instructions",tier:"starter",description:"Exact KTA needed + all routes + fees in fiat + SDK code + AML flags"},
      {name:"get_currencies_by_region",tier:"starter",description:"Browse 55+ currencies by world region"},
      {name:"check_payment_status",tier:"starter",description:"Verify Keeta transaction. 0.4s finality. Atomic."},
      {name:"validate_business_entity",tier:"pro",description:"Deep validation SE/NO/DK/FI/IS/FO. Format check UK/US/DE/FR."},
      {name:"get_compliance",tier:"pro",description:"VAT, AML, law. Deep for SE/NO/DK/FI/IS/FO. Standard for EU/UK/US/GLOBAL."},
      {name:"get_agent_onboarding",tier:"registration",description:"AI agent autonomous onboarding. Call this first — wallet creation + payment + activation code. No human needed."}
    ],
    http_endpoints:[
      {path:"/rate",desc:"Live $KTA rate + quality score",auth:"Free Preview · no wallet needed"},
      {path:"/compare",desc:"Payment rail comparison with real fees",auth:"Free Preview · no wallet needed"},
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
      free_preview:"Free Preview · 10 calls/day · No wallet needed",
      registration:"0.1 $KTA → 20 calls/day",
      starter:"10 $KTA / 30 days → unlimited calls",
      pro:"100 $KTA / month → unlimited + all compliance tools",
      business:"300 $KTA / month → unlimited + all tools + priority support"
    },
    timestamp:new Date().toISOString()
  });
}
