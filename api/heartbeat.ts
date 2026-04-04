import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.json({name:"KTA-Oracle",status:"operational",currencies:55,tools:12,keeta_tps:"11,200,000 tested",settlement:"400ms",timestamp:new Date().toISOString()});
}
