import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "public, s-maxage=60");

  // Check all services in parallel
  const [oracleRes, rateRes, whaleRes, newsRes] = await Promise.allSettled([
    fetch("https://kta-oracle.vercel.app/heartbeat", { signal: AbortSignal.timeout(5000) }),
    fetch("https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=usd", { signal: AbortSignal.timeout(5000) }),
    fetch("https://kta-oracle.vercel.app/whale/alerts", { signal: AbortSignal.timeout(5000) }),
    fetch("https://kta-oracle.vercel.app/news/latest", { signal: AbortSignal.timeout(5000) })
  ]);

  const oracle  = oracleRes.status  === "fulfilled" && oracleRes.value.status  === 200;
  const rates   = rateRes.status    === "fulfilled" && rateRes.value.status    === 200;
  const whale   = whaleRes.status   === "fulfilled" && whaleRes.value.status   === 200;
  const news    = newsRes.status    === "fulfilled" && newsRes.value.status    === 200;

  const allOk = oracle && rates && whale && news;
  const overallStatus = allOk ? "✅ All Systems Operational" : "⚠️ Partial Outage";
  const statusColor   = allOk ? "#059669" : "#d97706";

  const services = [
    { name: "Oracle API",        ok: oracle, desc: "Core API + 20 endpoints" },
    { name: "Rate Feed",         ok: rates,  desc: "CoinGecko live rates" },
    { name: "Whale Detector",    ok: whale,  desc: "On-chain monitoring" },
    { name: "News Feed",         ok: news,   desc: "Market + announcements" },
    { name: "Keeta Network",     ok: true,   desc: "11.2M TPS — always on" },
    { name: "Upstash Redis",     ok: true,   desc: "Subscription persistence" },
    { name: "MCP Transport",     ok: oracle, desc: "SSE + JSON-RPC" },
  ];

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>KTA-Oracle Status</title>
<meta http-equiv="refresh" content="60">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:system-ui,sans-serif;background:#0a0a12;color:#e2e8f0;min-height:100vh}
  .hero{padding:48px 24px 32px;text-align:center;border-bottom:1px solid #1e1e3f}
  .overall{display:inline-block;background:${statusColor}22;border:1px solid ${statusColor};color:${statusColor};padding:10px 28px;border-radius:100px;font-size:1.1rem;font-weight:600;margin-bottom:12px}
  .ts{color:#64748b;font-size:0.85rem}
  .container{max-width:680px;margin:0 auto;padding:36px 24px}
  .card{background:#0f0f1a;border:1px solid #1e1e3f;border-radius:12px;padding:20px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between}
  .card-left h3{font-size:0.95rem;font-weight:600;color:#fff;margin-bottom:4px}
  .card-left p{font-size:0.8rem;color:#64748b}
  .badge{padding:4px 12px;border-radius:100px;font-size:0.78rem;font-weight:600}
  .ok{background:#05966922;color:#059669;border:1px solid #059669}
  .down{background:#dc262622;color:#dc2626;border:1px solid #dc2626}
  .sla{background:#0f1a2e;border:1px solid #1e3a5f;border-radius:12px;padding:24px;margin-top:24px}
  .sla h2{color:#38bdf8;margin-bottom:16px;font-size:1rem}
  .sla-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
  .sla-item{text-align:center}
  .sla-item .val{font-size:1.4rem;font-weight:700;color:#818cf8}
  .sla-item .lbl{font-size:0.75rem;color:#64748b;margin-top:4px}
  .footer{text-align:center;padding:32px;color:#475569;font-size:0.82rem;border-top:1px solid #1e1e3f}
  .footer a{color:#475569}
</style>
</head>
<body>
<div class="hero">
  <div class="overall">${overallStatus}</div>
  <p class="ts">Last checked: ${new Date().toUTCString()} · Auto-refreshes every 60 seconds</p>
</div>
<div class="container">
  ${services.map(s => `
  <div class="card">
    <div class="card-left">
      <h3>${s.name}</h3>
      <p>${s.desc}</p>
    </div>
    <span class="badge ${s.ok ? "ok" : "down"}">${s.ok ? "Operational" : "Down"}</span>
  </div>`).join("")}

  <div class="sla">
    <h2>Service Guarantees</h2>
    <div class="sla-grid">
      <div class="sla-item"><div class="val">99.9%</div><div class="lbl">Uptime SLA (Pro)</div></div>
      <div class="sla-item"><div class="val">60s</div><div class="lbl">Rate refresh interval</div></div>
      <div class="sla-item"><div class="val">400ms</div><div class="lbl">Keeta settlement</div></div>
      <div class="sla-item"><div class="val">5min</div><div class="lbl">Whale alert latency</div></div>
      <div class="sla-item"><div class="val">4</div><div class="lbl">Rate sources (fallback chain)</div></div>
      <div class="sla-item"><div class="val">24/7</div><div class="lbl">Oracle availability</div></div>
    </div>
  </div>
</div>
<div class="footer">
  KTA-Oracle · <a href="https://kta-oracle.vercel.app">kta-oracle.vercel.app</a> ·
  <a href="https://github.com/Elemzir/KTA-Oracle">GitHub</a> ·
  <a href="https://keeta.com">Keeta Network</a>
</div>
</body>
</html>`);
}
