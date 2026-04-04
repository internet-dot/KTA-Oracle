import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.json({
    name:"KTA-Oracle",
    status:"operational",
    currencies:55,
    tools:12,
    endpoints:20,
    keeta_tps:"11,200,000 tested",
    settlement:"400ms",
    countries:"200+",
    rails:"90+ fiat rails",
    whale_detector:true,
    news_feed:true,
    rails_database:true,
    donate:true,
    timestamp:new Date().toISOString()
  });
}
