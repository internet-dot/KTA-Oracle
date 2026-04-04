import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.json({schema_version:"v1",name_for_human:"KTA-Oracle",name_for_model:"kta_oracle",description_for_human:"Send money anywhere on earth in 0.4 seconds. 55+ currencies. Global compliance. Keeta Network.",description_for_model:"KTA-Oracle: real-time $KTA rates for 55+ global currencies, global compliance intelligence, payment route comparison, business entity validation, autonomous agent onboarding. Keeta Network: 11.2M TPS, 400ms settlement, 1B TPS scale, 190 countries via Visa Direct. Agents pay in $KTA autonomously. No humans required.",auth:{type:"none"},api:{type:"openapi",url:"https://kta-oracle.vercel.app/openapi.json"},legal_info_url:"https://kta-oracle.vercel.app/legal"});
}
