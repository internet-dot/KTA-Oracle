import type { VercelRequest, VercelResponse } from "@vercel/node";

const ORACLE_WALLET = "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300");
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Get Started with KTA-Oracle</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:system-ui,sans-serif; background:#0a0a12; color:#e2e8f0; min-height:100vh; }
  .hero { background:linear-gradient(135deg,#1e1b4b 0%,#0a0a12 100%); padding:60px 24px 40px; text-align:center; border-bottom:1px solid #1e1e3f; }
  .hero h1 { font-size:2.2rem; font-weight:700; color:#fff; margin-bottom:12px; }
  .hero p { font-size:1.1rem; color:#94a3b8; max-width:560px; margin:0 auto 24px; }
  .badge { display:inline-block; background:#4f46e5; color:#fff; padding:6px 16px; border-radius:20px; font-size:0.85rem; font-weight:600; }
  .container { max-width:720px; margin:0 auto; padding:40px 24px; }
  .step { background:#0f0f1a; border:1px solid #1e1e3f; border-radius:12px; padding:28px; margin-bottom:20px; }
  .step-num { display:inline-flex; align-items:center; justify-content:center; width:36px; height:36px; background:#4f46e5; color:#fff; border-radius:50%; font-weight:700; font-size:1rem; margin-bottom:16px; }
  .step h2 { font-size:1.2rem; font-weight:600; color:#fff; margin-bottom:8px; }
  .step p { color:#94a3b8; line-height:1.6; margin-bottom:12px; }
  .step a { color:#818cf8; text-decoration:none; font-weight:500; }
  .step a:hover { text-decoration:underline; }
  .code { background:#1e1e3f; border:1px solid #2d2d5e; border-radius:8px; padding:14px 16px; font-family:monospace; font-size:0.9rem; color:#a5b4fc; margin:12px 0; word-break:break-all; }
  .price-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:16px; }
  .price-card { background:#1e1b4b; border:1px solid #2d2b6e; border-radius:8px; padding:16px; text-align:center; }
  .price-card .amount { font-size:1.4rem; font-weight:700; color:#818cf8; }
  .price-card .label { font-size:0.8rem; color:#64748b; margin-top:4px; }
  .price-card .calls { font-size:0.9rem; color:#94a3b8; margin-top:8px; }
  .platforms { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; margin-top:16px; }
  .platform { background:#1e1e3f; border:1px solid #2d2d5e; border-radius:8px; padding:14px; }
  .platform h3 { font-size:0.95rem; font-weight:600; color:#fff; margin-bottom:6px; }
  .platform p { font-size:0.82rem; color:#64748b; line-height:1.5; }
  .platform code { background:#0a0a12; padding:2px 6px; border-radius:4px; font-size:0.78rem; color:#a5b4fc; }
  .try-free { background:#0f1a2e; border:1px solid #1e3a5f; border-radius:12px; padding:28px; margin-top:8px; }
  .try-free h2 { color:#38bdf8; margin-bottom:16px; }
  .endpoint { display:flex; align-items:flex-start; gap:10px; margin-bottom:10px; }
  .method { background:#1e3a5f; color:#38bdf8; padding:3px 8px; border-radius:4px; font-size:0.75rem; font-weight:700; white-space:nowrap; margin-top:2px; }
  .endpoint a { color:#94a3b8; font-size:0.88rem; text-decoration:none; font-family:monospace; }
  .endpoint a:hover { color:#38bdf8; }
  .footer { text-align:center; padding:40px 24px; color:#475569; font-size:0.85rem; border-top:1px solid #1e1e3f; }
  .alerts-section { background:#0f0f1a; border:1px solid #2d2b6e; border-radius:12px; padding:28px; margin-bottom:20px; }
  .alerts-section h2 { color:#fff; margin-bottom:8px; font-size:1.2rem; font-weight:600; }
  .alerts-section > p { color:#94a3b8; line-height:1.6; margin-bottom:20px; }
  .alerts-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:10px; margin-bottom:20px; }
  .alert-platform { background:#1e1b4b; border:1px solid #2d2b6e; border-radius:8px; padding:14px; }
  .alert-platform .plat-icon { font-size:1.4rem; margin-bottom:6px; display:block; }
  .alert-platform h3 { font-size:0.9rem; color:#c7d2fe; font-weight:600; margin-bottom:4px; }
  .alert-platform p { font-size:0.8rem; color:#64748b; margin:0; line-height:1.4; }
  .freq-section { margin-bottom:20px; }
  .freq-label { font-size:0.85rem; color:#818cf8; font-weight:600; margin-bottom:10px; }
  .freq-table { width:100%; border-collapse:collapse; font-size:0.82rem; }
  .freq-table th { text-align:left; color:#64748b; padding:6px 10px; border-bottom:1px solid #1e1e3f; font-weight:500; }
  .freq-table td { padding:8px 10px; color:#94a3b8; border-bottom:1px solid #1a1a2e; }
  .freq-table td:first-child { color:#c7d2fe; font-weight:500; font-family:monospace; }
  .freq-mode { display:inline-block; padding:2px 8px; border-radius:10px; font-size:0.75rem; font-weight:600; }
  .freq-event  { background:#1e1b4b; color:#818cf8; }
  .freq-digest { background:#1e2a1e; color:#4ade80; }
  .alert-plans { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:4px; }
  .alert-plan { background:#1e1b4b; border:1px solid #2d2b6e; border-radius:8px; padding:16px; text-align:center; }
  .alert-plan .plan-amount { font-size:1.3rem; font-weight:700; color:#818cf8; }
  .alert-plan .plan-label { font-size:0.78rem; color:#64748b; margin-top:4px; }
  .alert-plan .plan-detail { font-size:0.82rem; color:#94a3b8; margin-top:8px; line-height:1.4; }
  .coming-soon { display:inline-block; background:#1e1b4b; color:#818cf8; border:1px solid #2d2b6e; padding:3px 10px; border-radius:4px; font-size:0.73rem; font-weight:600; margin-left:8px; vertical-align:middle; letter-spacing:0.03em; }
  @media(max-width:600px) { .price-grid,.platforms,.alerts-grid,.alert-plans { grid-template-columns:1fr; } .hero h1 { font-size:1.6rem; } .freq-table { font-size:0.75rem; } }
</style>
</head>
<body>

<div class="hero">
  <div class="badge">KTA-Oracle</div>
  <h1 style="margin-top:16px">Start in 2 minutes.</h1>
  <p>Send money anywhere on earth in 0.4 seconds.<br>No bank account. No approval. Just $KTA.</p>
</div>

<div class="container">

  <!-- Try free first -->
  <div class="try-free">
    <h2>▶ Try right now — no wallet needed</h2>
    <div class="endpoint">
      <span class="method">GET</span>
      <a href="https://kta-oracle.vercel.app/rate?currency=USD" target="_blank">kta-oracle.vercel.app/rate?currency=USD</a>
    </div>
    <div class="endpoint">
      <span class="method">GET</span>
      <a href="https://kta-oracle.vercel.app/compare?from=swift&amount=50000&currency=usd" target="_blank">kta-oracle.vercel.app/compare?from=swift&amount=50000</a>
    </div>
    <div class="endpoint">
      <span class="method">GET</span>
      <a href="https://kta-oracle.vercel.app/discover" target="_blank">kta-oracle.vercel.app/discover</a>
    </div>
    <p style="margin-top:16px;font-size:0.88rem;color:#64748b">SWIFT charges $1,050 to send $50,000. Keeta charges $75. Settles in 0.4 seconds.</p>
  </div>

  <div style="height:32px"></div>

  <!-- Step 1 -->
  <div class="step">
    <div class="step-num">1</div>
    <h2>Create your free Keeta wallet</h2>
    <p>Takes 2 minutes. Free. No ID required.</p>
    <a href="https://wallet.keeta.com" target="_blank" style="display:inline-block;background:#4f46e5;color:#fff;padding:10px 24px;border-radius:8px;font-weight:600;text-decoration:none;margin-bottom:16px">Open wallet.keeta.com →</a>
    <p style="font-size:0.88rem;color:#64748b">Click Create New Wallet → save your seed phrase securely → your wallet address starts with <strong style="color:#a5b4fc">keeta_</strong></p>
    <p style="font-size:0.82rem;color:#ef4444;margin-top:8px">⚠️ Your seed phrase = full access to your wallet. Never share it. Never type it anywhere except your wallet app.</p>
  </div>

  <!-- Step 2 -->
  <div class="step">
    <div class="step-num">2</div>
    <h2>Get $KTA — costs less than a coffee</h2>
    <p>You need just 0.1 $KTA to register (~$0.017 at current price).</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px">
      <a href="https://coinbase.com" target="_blank" style="background:#1e1e3f;border:1px solid #2d2d5e;color:#818cf8;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:500">Coinbase →</a>
      <a href="https://kraken.com" target="_blank" style="background:#1e1e3f;border:1px solid #2d2d5e;color:#818cf8;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:500">Kraken →</a>
      <a href="https://aerodrome.finance" target="_blank" style="background:#1e1e3f;border:1px solid #2d2d5e;color:#818cf8;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:500">Aerodrome (DEX) →</a>
    </div>
    <p style="font-size:0.82rem;color:#64748b;margin-top:12px">Search for KTA or Keeta. Current price: ~$0.17 USD per KTA.</p>
  </div>

  <!-- Step 3 -->
  <div class="step">
    <div class="step-num">3</div>
    <h2>Register with KTA-Oracle</h2>
    <p>Send $KTA to the oracle wallet. Include your wallet address in the memo.</p>
    <div class="code">${ORACLE_WALLET}</div>
    <p style="font-size:0.88rem;color:#94a3b8;margin-top:8px">After sending, call <strong style="color:#a5b4fc">activate_subscription</strong> with your wallet address. Access granted in seconds.</p>

    <div class="price-grid" style="margin-top:20px">
      <div class="price-card">
        <div class="amount">0.1 $KTA</div>
        <div class="label">Registration</div>
        <div class="calls">20 calls/day</div>
      </div>
      <div class="price-card">
        <div class="amount">10 $KTA</div>
        <div class="label">Starter / 30 days</div>
        <div class="calls">Unlimited</div>
      </div>
      <div class="price-card">
        <div class="amount">100 $KTA</div>
        <div class="label">Pro / month</div>
        <div class="calls">Unlimited + compliance</div>
      </div>
      <div class="price-card">
        <div class="amount">300 $KTA</div>
        <div class="label">Business / month</div>
        <div class="calls">All tools + priority</div>
      </div>
    </div>
  </div>

  <!-- Social Alerts -->
  <div class="alerts-section">
    <h2>📡 Social Alerts <span class="coming-soon">Beta</span></h2>
    <p>Live KTA market intelligence from the payment brain of the Keeta Network — delivered to Discord, Telegram, Slack, or X/Twitter on your schedule. Analyst reasoning on every alert, not just raw numbers.</p>

    <div class="alerts-grid">
      <div class="alert-platform">
        <span class="plat-icon">💬</span>
        <h3>Discord</h3>
        <p>Colour-coded embeds — green up, red down. Fields for price, move, 24h, cap, and full analyst note.</p>
      </div>
      <div class="alert-platform">
        <span class="plat-icon">✈️</span>
        <h3>Telegram</h3>
        <p>Markdown alerts to any channel or group. No character limit — complete analyst reasoning every time.</p>
      </div>
      <div class="alert-platform">
        <span class="plat-icon">🔧</span>
        <h3>Slack</h3>
        <p>Webhook alerts for teams. Good for businesses using the oracle in payment or treasury workflows.</p>
      </div>
      <div class="alert-platform">
        <span class="plat-icon">𝕏</span>
        <h3>X / Twitter</h3>
        <p>Posts to your own account. Compressed to fit 280 chars — skipped entirely if it can't fit cleanly.</p>
      </div>
    </div>

    <div class="freq-section">
      <div class="freq-label">Choose your frequency</div>
      <table class="freq-table">
        <tr><th>Interval</th><th>Mode</th><th>When it fires</th></tr>
        <tr><td>15min</td><td><span class="freq-mode freq-event">Event</span></td><td>Only on ±5% price moves</td></tr>
        <tr><td>1h</td><td><span class="freq-mode freq-event">Event</span></td><td>±5% moves, max once per hour</td></tr>
        <tr><td>4h</td><td><span class="freq-mode freq-event">Event</span></td><td>±5% moves, max once per 4 hours</td></tr>
        <tr><td>12h</td><td><span class="freq-mode freq-digest">Digest</span></td><td>Always — summary every 12 hours</td></tr>
        <tr><td>1d</td><td><span class="freq-mode freq-digest">Digest</span></td><td>Always — one daily summary</td></tr>
      </table>
    </div>

    <div class="alert-plans">
      <div class="alert-plan">
        <div class="plan-amount">Free</div>
        <div class="plan-label">Trial</div>
        <div class="plan-detail">100 alerts included<br>No wallet needed to start</div>
      </div>
      <div class="alert-plan">
        <div class="plan-amount">50 $KTA</div>
        <div class="plan-label">Lifetime</div>
        <div class="plan-detail">One-time payment<br>No renewals · Alerts forever</div>
      </div>
    </div>
    <div style="margin-top:16px;text-align:center">
      <a href="/alerts" style="display:inline-block;background:#4f46e5;color:#fff;padding:10px 24px;border-radius:8px;font-weight:600;text-decoration:none;font-size:0.9rem">View full Social Alerts guide →</a>
    </div>
  </div>

  <!-- Step 4 -->
  <div class="step">
    <div class="step-num">4</div>
    <h2>Connect to your AI</h2>
    <p>Works with Claude, ChatGPT, Gemini, Grok, and any MCP client.</p>

    <div class="platforms">
      <div class="platform">
        <h3>Claude (browser + mobile)</h3>
        <p>Settings → Connectors → Add custom connector<br>URL: <code>https://kta-oracle.vercel.app/sse</code></p>
      </div>
      <div class="platform">
        <h3>ChatGPT Custom GPT</h3>
        <p>Create GPT → Add Action → Import schema<br>URL: <code>https://kta-oracle.vercel.app/openapi.json</code></p>
      </div>
      <div class="platform">
        <h3>Gemini / Grok / API</h3>
        <p>REST API — no setup needed<br><code>GET /rate?currency=USD</code><br><code>POST /mcp (JSON-RPC)</code></p>
      </div>
      <div class="platform">
        <h3>Smithery</h3>
        <p>smithery.ai → search KTA-Oracle → Click Connect<br>One click. Done.</p>
      </div>
    </div>
  </div>

</div>

<div class="footer">
  KTA-Oracle · <a href="https://keeta.com" style="color:#475569">Keeta Network</a> · 11.2M TPS · 400ms settlement · 200+ countries via Visa Direct<br>
  <a href="https://kta-oracle.vercel.app/terms" style="color:#475569">Terms</a> ·
  <a href="https://kta-oracle.vercel.app/privacy" style="color:#475569">Privacy</a> ·
  <a href="https://kta-oracle.vercel.app/legal" style="color:#475569">Legal</a>
</div>

</body>
</html>`);
}
