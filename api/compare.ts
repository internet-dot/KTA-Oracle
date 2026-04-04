import type { VercelRequest, VercelResponse } from "@vercel/node";
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  const from     = String(req.query.from ?? "all").toLowerCase().replace(/[^a-z]/g,"");
  const amount   = Math.min(Math.max(parseFloat(String(req.query.amount??"50000"))||50000,1),10_000_000);
  const currency = String(req.query.currency ?? "USD").toUpperCase().replace(/[^A-Z]/g,"");
  const keetaFee = amount * 0.0015;

  const rails: Record<string,{name:string,time:string,fee:string,pct:string,ai:boolean,weekend:boolean,verdict:string}> = {
    swift:    {name:"SWIFT/IBAN",              time:"1-5 business days",fee:`${(amount*0.02+50).toFixed(2)} ${currency}`,   pct:"~2%+$50",  ai:false,weekend:false,verdict:"Slow, opaque FX, requires bank account."},
    bankwire: {name:"Traditional bank wire",   time:"2-3 business days",fee:`${(amount*0.01+30).toFixed(2)} ${currency}`,   pct:"~1%+$30",  ai:false,weekend:false,verdict:"Bank account required. Not AI-accessible."},
    stripe:   {name:"Stripe international",    time:"2-7 business days", fee:`${(amount*0.029+0.30).toFixed(2)} ${currency}`,pct:"2.9%+$0.30",ai:false,weekend:true, verdict:"Expensive for cross-border. No direct agent payment."},
    visa:     {name:"Visa cross-border",       time:"1-3 business days",fee:`${(amount*0.025).toFixed(2)} ${currency}`,     pct:"~2.5%",    ai:false,weekend:false,verdict:"Requires card issuer partnership."}
  };
  const keeta = {name:"Keeta Network + Visa Direct",time:"0.4 seconds",fee:`${keetaFee.toFixed(2)} ${currency}`,pct:"0.15%",ai:true,weekend:true,verdict:"✅ Fastest. Cheapest. AI-native. 11.2M TPS. 200+ countries via Visa Direct."};
  const selected = from==="all" ? rails : (rails[from] ? {[from]:rails[from]} : rails);
  const result: Record<string,unknown> = {};
  for(const[k,r] of Object.entries(selected)){
    const oldFee=parseFloat(r.fee.replace(/[^0-9.]/g,""));
    result[k]={legacy:r, keeta, savings:`${(oldFee-keetaFee).toFixed(2)} ${currency} saved`, time_saved:`${r.time} → 0.4 seconds`, tweet:`Sending ${amount.toLocaleString()} ${currency}: ${r.name} costs ${r.fee} and takes ${r.time}. Keeta costs ${keetaFee.toFixed(2)} ${currency} and settles in 0.4 seconds. Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.`};
  }
  res.json({core_statement:"Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",amount,currency,comparisons:result,timestamp:new Date().toISOString()});
}
