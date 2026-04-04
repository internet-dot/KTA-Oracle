import type { VercelRequest, VercelResponse } from "@vercel/node";
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Content-Type","text/html; charset=utf-8");
  res.setHeader("Cache-Control","public, s-maxage=30");
  const currency=String(req.query.currency??"USD").toUpperCase().replace(/[^A-Z]/g,"");
  const theme=String(req.query.theme??"light");
  const bg=theme==="dark"?"#1a1a2e":"#ffffff";
  const txt=theme==="dark"?"#e2e8f0":"#1e293b";
  const acc=theme==="dark"?"#6366f1":"#4f46e5";
  let rate="Loading..."; let quality=""; let rec="";
  try{
    const r=await fetch(`https://kta-oracle.vercel.app/rate?currency=${currency}`,{signal:AbortSignal.timeout(4000)});
    if(r.ok){const d=await r.json() as {rate?:string,quality?:string,recommendation?:string};rate=d.rate??"";quality=d.quality??"";rec=d.recommendation??"";}
  }catch{}
  res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:system-ui,sans-serif;background:${bg};color:${txt};padding:16px;border-radius:12px}.label{font-size:11px;font-weight:600;color:${acc};text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px}.rate{font-size:24px;font-weight:700;margin-bottom:4px}.quality{font-size:12px;opacity:.7;margin-bottom:8px}.rec{font-size:11px;opacity:.6;margin-bottom:12px}.footer{font-size:10px;opacity:.4}a{color:${acc}}</style></head><body><div class="label">KTA-Oracle</div><div class="rate">${rate}</div><div class="quality">${quality}</div><div class="rec">${rec}</div><div class="footer">Powered by <a href="https://kta-oracle.vercel.app" target="_blank">KTA-Oracle</a> · Keeta 11.2M TPS · 400ms settlement</div></body></html>`);
}
