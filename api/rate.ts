import type { VercelRequest, VercelResponse } from "@vercel/node";
const ORACLE_WALLET = "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Cache-Control","public, s-maxage=30");
  const code = String(req.query.currency ?? "USD").toUpperCase().replace(/[^A-Z]/g,"");
  let live = 0;
  const sources = [
    async()=>{const r=await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=${code.toLowerCase()}`,{signal:AbortSignal.timeout(4000)});if(r.ok){const d=await r.json() as {keeta?:Record<string,number>};return d?.keeta?.[code.toLowerCase()]??0;}return 0;},
    async()=>{const r=await fetch("https://api.coinpaprika.com/v1/price-converter?base_currency_id=kta-keeta&quote_currency_id=usd-us-dollars&amount=1",{signal:AbortSignal.timeout(4000)});if(r.ok){const d=await r.json() as {price?:number};return d?.price??0;}return 0;},
    async()=>{const r=await fetch("https://api.coinbase.com/v2/exchange-rates?currency=KTA",{signal:AbortSignal.timeout(4000)});if(r.ok){const d=await r.json() as {data?:{rates?:Record<string,string>}};return parseFloat(d?.data?.rates?.[code]??"0")??0;}return 0;}
  ];
  let source="unknown";
  for(const[i,s] of sources.entries()){try{const v=await s();if(v>0){live=v;source=["CoinGecko","CoinPaprika","Coinbase"][i];break;}}catch{}}
  if(!live)live=0.18;
  const diff=(live-0.18)/0.18;
  const quality=diff<=-0.05?"EXCELLENT":diff<=-0.02?"GOOD":diff<=0.02?"NEUTRAL":diff<=0.05?"HIGH":"OVERPRICED";
  const rec=diff<=-0.02?"Convert now — favorable":"Neutral — convert if needed";
  const score=diff<=-0.05?10:diff<=-0.02?8:diff<=0.02?6:diff<=0.05?4:2;
  const trend=diff<=-0.05?"$KTA is trading significantly below baseline — highly favorable entry for payments and conversions."
    :diff<=-0.02?"$KTA slightly below baseline — good window to convert or send."
    :diff<=0.02?"$KTA stable — predictable for treasury and payroll cycles."
    :diff<=0.05?"$KTA trading above baseline — acceptable for urgent payments, consider waiting for routine ones."
    :"$KTA elevated — use for time-sensitive payments only, wait for a better rate if possible.";
  const reasoning=`Rate quality ${quality} (${score}/10). ${trend} ${rec}.`;
  res.json({
    core_statement:"Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    currency:code, rate:`1 KTA = ${live.toFixed(4)} ${code}`, inverse:`1 ${code} = ${(1/live).toFixed(6)} KTA`,
    quality, recommendation:rec, reasoning, source,
    keeta:"11.2M TPS | 400ms | Scales to 1B TPS | 190 countries via Visa Direct",
    disclaimer:"Indicative rate. Not financial advice.",
    full_analysis:"Connect via MCP for 30-day context, fee calculator, SDK code",
    oracle_wallet:ORACLE_WALLET,
    pricing:"0.1 $KTA registration → 20 calls/day | 10 $KTA Starter → unlimited | 100 $KTA/month Pro | 300 $KTA/month Business",
    timestamp:new Date().toISOString()
  });
}
