import type { VercelRequest, VercelResponse } from "@vercel/node";

const ORACLE_WALLET = "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300");

  let price = 0.17;
  try {
    const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=usd", { signal: AbortSignal.timeout(4000) });
    if (r.ok) { const d = await r.json() as { keeta?: { usd?: number } }; price = d?.keeta?.usd ?? 0.17; }
  } catch { /* fallback */ }

  const tiers = [
    { kta: 0.1,   label: "Support",    desc: "Buy me a coffee",          usd: (0.1   * price).toFixed(3), emoji: "☕" },
    { kta: 0.5,   label: "Starter",    desc: "30 days access",           usd: (0.5   * price).toFixed(3), emoji: "⭐" },
    { kta: 5.0,   label: "Pro",        desc: "Unlimited + whale alerts",  usd: (5.0   * price).toFixed(2), emoji: "🚀" },
    { kta: 20.0,  label: "Business",   desc: "SLA + webhooks + support",  usd: (20.0  * price).toFixed(2), emoji: "🏢" },
    { kta: 100.0, label: "Enterprise", desc: "Custom contract + support", usd: (100.0 * price).toFixed(2), emoji: "🏦" }
  ];

  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Support KTA-Oracle</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:system-ui,sans-serif;background:#0a0a12;color:#e2e8f0;min-height:100vh}
  .hero{padding:50px 24px 32px;text-align:center;background:linear-gradient(135deg,#1e1b4b 0%,#0a0a12 100%);border-bottom:1px solid #1e1e3f}
  .hero h1{font-size:2rem;font-weight:700;color:#fff;margin-bottom:10px}
  .hero p{color:#94a3b8;font-size:1rem;max-width:500px;margin:0 auto}
  .container{max-width:680px;margin:0 auto;padding:36px 24px}
  .wallet-box{background:#0f0f1a;border:1px solid #2d2d5e;border-radius:12px;padding:24px;margin-bottom:28px;text-align:center}
  .wallet-box h2{color:#818cf8;font-size:1rem;margin-bottom:12px;text-transform:uppercase;letter-spacing:.05em}
  .wallet-addr{font-family:monospace;font-size:0.82rem;color:#a5b4fc;background:#1e1e3f;padding:12px 16px;border-radius:8px;word-break:break-all;margin-bottom:16px;cursor:pointer;border:1px solid #2d2d5e}
  .wallet-addr:hover{border-color:#4f46e5}
  .copy-hint{font-size:0.78rem;color:#475569}
  .tiers{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-bottom:28px}
  .tier{background:#0f0f1a;border:1px solid #1e1e3f;border-radius:12px;padding:20px;text-align:center;cursor:pointer;transition:border-color 0.2s}
  .tier:hover{border-color:#4f46e5}
  .tier .emoji{font-size:1.8rem;margin-bottom:8px}
  .tier .amount{font-size:1.5rem;font-weight:700;color:#818cf8}
  .tier .label{font-size:0.9rem;color:#fff;font-weight:600;margin:4px 0}
  .tier .desc{font-size:0.8rem;color:#64748b}
  .tier .usd{font-size:0.78rem;color:#475569;margin-top:4px}
  .pay-buttons{display:flex;flex-direction:column;gap:12px;margin-bottom:28px}
  .btn{display:block;width:100%;padding:14px 24px;border-radius:10px;font-size:1rem;font-weight:600;text-align:center;text-decoration:none;cursor:pointer;border:none}
  .btn-primary{background:#4f46e5;color:#fff}
  .btn-outline{background:transparent;color:#818cf8;border:1px solid #4f46e5}
  .what-you-get{background:#0f1a2e;border:1px solid #1e3a5f;border-radius:12px;padding:24px;margin-bottom:28px}
  .what-you-get h3{color:#38bdf8;margin-bottom:16px;font-size:1rem}
  .benefit{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px}
  .benefit-icon{color:#4f46e5;font-size:1rem;margin-top:2px}
  .benefit p{font-size:0.88rem;color:#94a3b8;line-height:1.5}
  .footer{text-align:center;padding:32px 24px;color:#475569;font-size:0.82rem;border-top:1px solid #1e1e3f}
  .footer a{color:#475569}
  @media(max-width:480px){.tiers{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="hero">
  <div style="font-size:2.5rem;margin-bottom:12px">🔮</div>
  <h1>Support KTA-Oracle</h1>
  <p>If this oracle saved you time or money — consider a small donation. Every $KTA helps keep it running and improving.</p>
</div>
<div class="container">
  <div class="wallet-box">
    <h2>Oracle Wallet</h2>
    <div class="wallet-addr" onclick="copyWallet()" title="Click to copy">${ORACLE_WALLET}</div>
    <p class="copy-hint" id="copy-status">Click wallet address to copy</p>
  </div>
  <div class="tiers">
    ${tiers.map(t => `<div class="tier" onclick="selectAmount(${t.kta})"><div class="emoji">${t.emoji}</div><div class="amount">${t.kta} $KTA</div><div class="label">${t.label}</div><div class="desc">${t.desc}</div><div class="usd">≈ $${t.usd} USD</div></div>`).join("")}
  </div>
  <div class="pay-buttons">
    <a href="keeta://pay?to=${ORACLE_WALLET}&amount=0.1&memo=donation" class="btn btn-primary" id="keeta-pay-btn">Open in Keeta Pay App</a>
    <a href="https://wallet.keeta.com" target="_blank" class="btn btn-outline">Open Keeta Wallet in Browser</a>
    <a href="https://kta-oracle.vercel.app/onboard" class="btn btn-outline">Don't have a wallet? Get started →</a>
  </div>
  <div class="what-you-get">
    <h3>What your support unlocks</h3>
    <div class="benefit"><span class="benefit-icon">✓</span><p><strong>0.1 $KTA</strong> — registration, 10 free calls/day forever</p></div>
    <div class="benefit"><span class="benefit-icon">✓</span><p><strong>0.5 $KTA</strong> — Starter, 50 calls/day for 30 days</p></div>
    <div class="benefit"><span class="benefit-icon">✓</span><p><strong>5 $KTA</strong> — Pro, unlimited calls + real-time whale alerts</p></div>
    <div class="benefit"><span class="benefit-icon">✓</span><p><strong>20 $KTA</strong> — Business plan, SLA + webhooks + batch priority</p></div>
    <div class="benefit"><span class="benefit-icon">✓</span><p><strong>100 $KTA</strong> — Enterprise plan, dedicated support + custom contract</p></div>
    <div class="benefit"><span class="benefit-icon">✓</span><p><strong>Any amount</strong> — keeps this oracle free for everyone</p></div>
    <p style="margin-top:12px;font-size:0.82rem;color:#64748b">Business &amp; Enterprise: <a href="https://x.com/Elemzir" style="color:#818cf8">@Elemzir on X</a></p>
  </div>
  <div style="text-align:center;color:#475569;font-size:0.82rem;margin-bottom:28px">
    Current $KTA price: <strong style="color:#818cf8">$${price.toFixed(4)} USD</strong> · CoinGecko
  </div>
</div>
<div class="footer">
  KTA-Oracle · <a href="https://keeta.com">Keeta Network</a> · 11.2M TPS · 400ms settlement<br>
  <a href="https://kta-oracle.vercel.app/terms">Terms</a> · <a href="https://kta-oracle.vercel.app/privacy">Privacy</a> · <a href="https://kta-oracle.vercel.app/legal">Legal</a>
</div>
<script>
function copyWallet(){
  navigator.clipboard.writeText('${ORACLE_WALLET}').then(()=>{
    document.getElementById('copy-status').textContent='✓ Copied!';
    document.getElementById('copy-status').style.color='#059669';
    setTimeout(()=>{document.getElementById('copy-status').textContent='Click wallet address to copy';document.getElementById('copy-status').style.color='';},2000);
  });
}
function selectAmount(kta){
  document.getElementById('keeta-pay-btn').href='keeta://pay?to=${ORACLE_WALLET}&amount='+kta+'&memo=donation';
  document.getElementById('keeta-pay-btn').textContent='Pay '+kta+' $KTA via Keeta App';
  document.getElementById('keeta-pay-btn').scrollIntoView({behavior:'smooth'});
}
</script>
</body>
</html>`);
}
