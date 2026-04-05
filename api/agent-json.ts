import type { VercelRequest, VercelResponse } from "@vercel/node";
const ORACLE_WALLET = "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.json({
    "$schema":"https://agentprotocol.ai/agent.json",
    name:"KTA-Oracle",
    description:"Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA. Real-time rates for 55+ global currencies. Global compliance intelligence. Powered by Keeta Network: 11.2M TPS, 400ms settlement, scales to 1B TPS. Agents hire autonomously.",
    url:"https://kta-oracle.vercel.app",
    protocol:"mcp",
    capabilities:["rates-55-currencies","global-compliance","payment-routes","entity-validation","autonomous-onboarding","keeta-network","visa-direct-190-countries"],
    pricing:{
      model:"pay-per-use",currency:"KTA",
      tiers:[
        {name:"registration",price:0.1,unit:"one-time",calls_per_day:15},
        {name:"starter",price:10.0,unit:"30-days",calls_per_day:-1},
        {name:"pro",price:100.0,unit:"monthly",calls_per_day:-1},
        {name:"business",price:300.0,unit:"monthly",calls_per_day:-1}
      ],
      payment_wallet:ORACLE_WALLET,
      instructions:"Send KTA to payment_wallet with your wallet address in memo. Call activate_subscription."
    },
    categories:["finance","payments","data","compliance","global"],
    keywords:["keeta","kta","payment","oracle","global","mcp","autonomous","ai-agent","blockchain","visa-direct","55-currencies"],
    network:{name:"Keeta Network",tps:"11,200,000 tested",settlement:"400ms",scale:"1,000,000,000 TPS",visa_direct:"200+ countries"},
    legal:{type:"price_information_service",regulated:false},
    terms:"https://kta-oracle.vercel.app/terms",
    privacy:"https://kta-oracle.vercel.app/privacy"
  });
}
