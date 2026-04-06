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
<title>KTA Oracle — Social Agent</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:system-ui,sans-serif; background:#0a0a12; color:#e2e8f0; min-height:100vh; }
  .hero { background:linear-gradient(135deg,#1e1b4b 0%,#0a0a12 100%); padding:60px 24px 40px; text-align:center; border-bottom:1px solid #1e1e3f; }
  .hero h1 { font-size:2rem; font-weight:700; color:#fff; margin-bottom:12px; }
  .hero p  { font-size:1.05rem; color:#94a3b8; max-width:540px; margin:0 auto 24px; line-height:1.6; }
  .badge   { display:inline-block; background:#4f46e5; color:#fff; padding:6px 16px; border-radius:20px; font-size:0.85rem; font-weight:600; }
  .container { max-width:720px; margin:0 auto; padding:40px 24px; }

  /* Cards */
  .card { background:#0f0f1a; border:1px solid #1e1e3f; border-radius:12px; padding:28px; margin-bottom:20px; }
  .card h2 { font-size:1.15rem; font-weight:600; color:#fff; margin-bottom:12px; }
  .card p  { color:#94a3b8; line-height:1.6; font-size:0.95rem; }

  /* Platform grid */
  .plat-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:10px; margin-top:16px; }
  .plat { background:#1e1b4b; border:1px solid #2d2b6e; border-radius:8px; padding:14px; }
  .plat .icon { font-size:1.5rem; margin-bottom:6px; display:block; }
  .plat h3 { font-size:0.9rem; color:#c7d2fe; font-weight:600; margin-bottom:4px; }
  .plat p  { font-size:0.8rem; color:#64748b; line-height:1.4; margin:0; }

  /* Frequency table */
  .freq-table { width:100%; border-collapse:collapse; font-size:0.85rem; margin-top:12px; }
  .freq-table th { text-align:left; color:#64748b; padding:6px 10px; border-bottom:1px solid #1e1e3f; font-weight:500; }
  .freq-table td { padding:8px 10px; color:#94a3b8; border-bottom:1px solid #1a1a2e; }
  .freq-table td:first-child { color:#c7d2fe; font-weight:600; font-family:monospace; }
  .mode { display:inline-block; padding:2px 8px; border-radius:10px; font-size:0.75rem; font-weight:600; }
  .event  { background:#1e1b4b; color:#818cf8; }
  .digest { background:#1e2a1e; color:#4ade80; }

  /* Plans */
  .plan-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:16px; }
  .plan { background:#1e1b4b; border:1px solid #2d2b6e; border-radius:10px; padding:20px; text-align:center; }
  .plan .amount { font-size:1.6rem; font-weight:700; color:#818cf8; }
  .plan .label  { font-size:0.8rem; color:#64748b; margin-top:4px; }
  .plan .detail { font-size:0.85rem; color:#94a3b8; margin-top:10px; line-height:1.5; }
  .plan.highlight { border-color:#4f46e5; background:#1a1745; }
  .plan.highlight .amount { color:#a5b4fc; }

  /* Code blocks */
  .code { background:#1e1e3f; border:1px solid #2d2d5e; border-radius:8px; padding:14px 16px; font-family:monospace; font-size:0.82rem; color:#a5b4fc; margin:12px 0; overflow-x:auto; white-space:pre; line-height:1.6; }

  /* Steps */
  .step-num { display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; background:#4f46e5; color:#fff; border-radius:50%; font-weight:700; font-size:0.85rem; margin-right:10px; flex-shrink:0; }
  .step-row { display:flex; align-items:flex-start; margin-bottom:20px; }
  .step-row > div { flex:1; }
  .step-row h3 { font-size:1rem; font-weight:600; color:#fff; margin-bottom:6px; }
  .step-row p  { color:#94a3b8; font-size:0.9rem; line-height:1.5; }

  /* Alert example */
  .alert-ex { background:#0d1219; border:1px solid #1e2d3d; border-left:3px solid #2ecc71; border-radius:8px; padding:16px; font-family:monospace; font-size:0.82rem; color:#94a3b8; line-height:1.7; margin-top:12px; }
  .alert-ex .t { color:#c7d2fe; font-weight:600; }
  .alert-ex .g { color:#4ade80; }
  .alert-ex .m { color:#818cf8; }

  /* Wallet */
  .wallet { background:#1e1e3f; border:1px solid #2d2d5e; border-radius:8px; padding:12px 14px; font-family:monospace; font-size:0.78rem; color:#818cf8; word-break:break-all; margin-top:10px; }

  .footer { text-align:center; padding:40px 24px; color:#475569; font-size:0.85rem; border-top:1px solid #1e1e3f; }
  .footer a { color:#475569; text-decoration:none; }
  .footer a:hover { color:#818cf8; }
  a { color:#818cf8; text-decoration:none; }
  a:hover { text-decoration:underline; }
  @media(max-width:600px) { .plat-grid,.plan-grid { grid-template-columns:1fr; } .hero h1 { font-size:1.5rem; } }
</style>
</head>
<body>

<div class="hero">
  <div class="badge">KTA Oracle Agent</div>
  <h1 style="margin-top:16px">Social Agent</h1>
  <p>Live $KTA market intelligence from the payment brain of the Keeta Network — delivered to Discord, Telegram, Slack, or X/Twitter on your schedule.</p>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:8px">
    <a href="#register" style="background:#4f46e5;color:#fff;padding:10px 22px;border-radius:8px;font-weight:600;text-decoration:none">Register →</a>
    <a href="#pricing"  style="background:#1e1e3f;border:1px solid #2d2d5e;color:#818cf8;padding:10px 22px;border-radius:8px;font-weight:600;text-decoration:none">See pricing</a>
  </div>
</div>

<div class="container">

  <!-- Platforms -->
  <div class="card">
    <h2>📡 Four platforms supported</h2>
    <p>Choose where you want your alerts delivered. Each platform gets formatting optimised for it.</p>
    <div class="plat-grid">
      <div class="plat">
        <span class="icon">💬</span>
        <h3>Discord</h3>
        <p>Rich colour-coded embeds. Green up, red down. Full analyst reasoning in the description.</p>
      </div>
      <div class="plat">
        <span class="icon">✈️</span>
        <h3>Telegram</h3>
        <p>Clean markdown to any channel or group. No character limit — complete reasoning every time.</p>
      </div>
      <div class="plat">
        <span class="icon">🔧</span>
        <h3>Slack</h3>
        <p>Webhook alerts for teams and businesses using KTA for payment or treasury workflows.</p>
      </div>
      <div class="plat">
        <span class="icon">𝕏</span>
        <h3>X / Twitter</h3>
        <p>Posts to your own account. Compressed to fit 280 chars — skipped if it can't fit cleanly.</p>
      </div>
    </div>
  </div>

  <!-- Frequency -->
  <div class="card">
    <h2>⏱ Choose your frequency</h2>
    <p>Event mode fires only when the price moves ±5%. Digest mode sends a summary on schedule regardless.</p>
    <table class="freq-table">
      <tr><th>Interval</th><th>Mode</th><th>When it fires</th></tr>
      <tr><td>15min</td><td><span class="mode event">Event</span></td><td>Only on ±5% price moves</td></tr>
      <tr><td>1h</td>   <td><span class="mode event">Event</span></td><td>±5% moves, max once per hour</td></tr>
      <tr><td>4h</td>   <td><span class="mode event">Event</span></td><td>±5% moves, max once per 4 hours</td></tr>
      <tr><td>12h</td>  <td><span class="mode digest">Digest</span></td><td>Always — summary every 12 hours</td></tr>
      <tr><td>1d</td>   <td><span class="mode digest">Digest</span></td><td>Always — one daily summary</td></tr>
    </table>
  </div>

  <!-- Alert example -->
  <div class="card">
    <h2>📋 What an alert looks like</h2>
    <p>Every alert includes analyst reasoning — not just raw numbers.</p>
    <div class="alert-ex">
<span class="t">📈 KTA Price Alert — +5.3%</span>

<span class="m">$KTA up 5.3% — steady, nothing unusual. 24h: +5.3%.
Rate is within normal range. Predictable for treasury,
payroll, and scheduled payments.</span>

Price      <span class="g">0.0089 USD</span>
Move       <span class="g">+5.3%</span>
24h Change <span class="g">+5.30%</span>
Market Cap $17.1M

🔗 kta-oracle.vercel.app/onboard
<span style="color:#64748b;font-size:0.8em">KTA Oracle Agent · Trial 12/100</span>
    </div>
  </div>

  <!-- Plans -->
  <div class="card" id="pricing">
    <h2>💳 Pricing</h2>
    <p>Start free. Upgrade once if you want to keep going.</p>
    <div class="plan-grid">
      <div class="plan">
        <div class="amount">Free</div>
        <div class="label">Trial</div>
        <div class="detail">100 alerts included<br>No payment needed to start<br>All platforms supported</div>
      </div>
      <div class="plan highlight">
        <div class="amount">50 $KTA</div>
        <div class="label">Lifetime</div>
        <div class="detail">One-time payment<br>No renewals · Alerts forever<br><strong style="color:#818cf8">+ Oracle API Starter included</strong></div>
      </div>
    </div>
  </div>

  <!-- How to register -->
  <div class="card" id="register">
    <h2>🚀 How to register</h2>

    <div class="step-row">
      <span class="step-num">1</span>
      <div>
        <h3>Get your platform credentials</h3>
        <p><strong style="color:#c7d2fe">Discord:</strong> Channel Settings → Integrations → Webhooks → New Webhook → Copy URL<br>
        <strong style="color:#c7d2fe">Telegram:</strong> Message @BotFather → /newbot → copy token. Add bot to channel, get Chat ID<br>
        <strong style="color:#c7d2fe">Slack:</strong> api.slack.com → Your Apps → Incoming Webhooks → Add → Copy URL<br>
        <strong style="color:#c7d2fe">X/Twitter:</strong> developer.x.com → App → Keys and Tokens → generate</p>
      </div>
    </div>

    <div class="step-row">
      <span class="step-num">2</span>
      <div>
        <h3>Register via API</h3>
        <p>Send a POST request with your wallet and credentials:</p>
        <div class="code">POST https://kta-oracle.vercel.app/api/alerts/register
Content-Type: application/json

{
  "wallet":         "keeta_your_wallet...",
  "platform":       "discord",
  "discordWebhook": "https://discord.com/api/webhooks/...",
  "frequency":      "15min",
  "currency":       "USD"
}</div>
        <p style="font-size:0.82rem;color:#64748b;margin-top:6px">Need a wallet? <a href="https://wallet.keeta.com" target="_blank">wallet.keeta.com</a> — free, 2 minutes</p>
      </div>
    </div>

    <div class="step-row">
      <span class="step-num">3</span>
      <div>
        <h3>Done — alerts start within 15 minutes</h3>
        <p>The oracle runs every 15 minutes. Your first alert will arrive on the next cycle that triggers your frequency threshold.</p>
      </div>
    </div>
  </div>

  <!-- Upgrade -->
  <div class="card">
    <h2>⬆️ Upgrading to lifetime</h2>
    <p>When your 100 trial alerts are used up, you'll receive an upgrade notification in your channel.</p>
    <br>
    <p><strong style="color:#c7d2fe">Step 1</strong> — Send 50 $KTA to the oracle wallet from your registered wallet address:</p>
    <div class="wallet">${ORACLE_WALLET}</div>
    <br>
    <p><strong style="color:#c7d2fe">Step 2</strong> — Claim your upgrade:</p>
    <div class="code">POST https://kta-oracle.vercel.app/api/alerts/upgrade
Content-Type: application/json

{ "wallet": "keeta_your_wallet..." }</div>
    <p style="font-size:0.85rem;color:#94a3b8;margin-top:8px">The oracle verifies your payment on the Keeta chain (~0.4s). Alerts resume on the next cycle. The same 50 KTA also activates Oracle API Starter tier.</p>
  </div>

  <!-- Change settings -->
  <div class="card">
    <h2>⚙️ Changing frequency or credentials</h2>
    <p>Re-register with the same wallet and new values. Your trial count and paid status are preserved.</p>
    <div class="code">POST https://kta-oracle.vercel.app/api/alerts/register
{
  "wallet":    "keeta_your_wallet...",
  "platform":  "discord",
  "webhook":   "https://discord.com/api/webhooks/new...",
  "frequency": "1d",
  "currency":  "EUR"
}</div>
  </div>

</div>

<div class="footer">
  KTA Oracle Agent · <a href="https://keeta.com">Keeta Network</a> · 11.2M TPS · 400ms settlement<br>
  <a href="/onboard">Get started</a> ·
  <a href="/donate">Support</a> ·
  <a href="/terms">Terms</a> ·
  <a href="/privacy">Privacy</a>
</div>

</body>
</html>`);
}
