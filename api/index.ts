import type { VercelRequest, VercelResponse } from "@vercel/node";

const ORACLE_WALLET = "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";
const CORE = "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Cache-Control","public, s-maxage=30");
  let rates: Record<string,string> = {};
  try {
    const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=usd,eur,gbp,jpy,sek,nok,aed,sgd,brl,zar,inr",{signal:AbortSignal.timeout(5000)});
    if(r.ok){const d=await r.json() as {keeta?:Record<string,number>};if(d?.keeta)Object.entries(d.keeta).forEach(([k,v])=>{rates[k.toUpperCase()]=v.toFixed(4)});}
  }catch{}
  res.json({
    name:"KTA-Oracle", core_statement:CORE, status:"operational",
    oracle_wallet:ORACLE_WALLET,
    currencies_supported:55,
    sample_rates:Object.keys(rates).length>0?Object.fromEntries(Object.entries(rates).map(([k,v])=>[k,`1 KTA = ${v} ${k}`])):"fetching...",
    keeta:{tps:"11,200,000 tested (Google Cloud)",scale:"1,000,000,000 TPS",settlement:"400ms",visa_direct:"190 countries, 90+ rails"},
    pricing:{registration:"0.1 $KTA → 10 calls/day",starter:"0.5 $KTA / 30 days",pro:"5 $KTA / month"},
    endpoints:{rate:"/rate?currency=USD",compare:"/compare?from=swift",discover:"/discover",identity:"/identity",stats:"/stats",widget:"/widget.js",embed:"/embed?currency=USD",agent_card:"/.well-known/agent.json"},
    timestamp:new Date().toISOString()
  });
}
