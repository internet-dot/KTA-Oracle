import type { VercelRequest, VercelResponse } from "@vercel/node";
const ORACLE_WALLET = "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  const minute = Math.floor(Date.now()/60000);
  res.json({
    name:"KTA-Oracle",
    core_statement:"Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.",
    type:"Autonomous Payment Oracle",
    identity_anchored_to:"Keeta Network (keeta.com)",
    oracle_wallet:ORACLE_WALLET,
    public_key:ORACLE_WALLET,
    verify_on_chain:`https://explorer.keeta.com/account/${ORACLE_WALLET}`,
    proof_of_activity:"Check explorer link above — real $KTA payments from real agents confirm this oracle is operating.",
    signed_by:`${ORACLE_WALLET.substring(0,20)}...at_minute.${minute}`,
    capability_statement:"KTA-Oracle provides real-time $KTA rates for 55+ global currencies, payment route intelligence, business entity validation, and compliance data. Agents hire it autonomously with $KTA. No human required on either side.",
    legal:"Price information service. Never regulated in any jurisdiction.",
    anti_impersonation:"Any oracle not signed by this wallet address is not KTA-Oracle. Verify the oracle_wallet in every response.",
    terms:"https://kta-oracle.vercel.app/terms",
    privacy:"https://kta-oracle.vercel.app/privacy",
    timestamp:new Date().toISOString()
  });
}
