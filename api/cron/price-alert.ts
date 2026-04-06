import type { VercelRequest, VercelResponse } from "@vercel/node";
import { TwitterApi } from "twitter-api-v2";
import { kv } from "@vercel/kv";

// ── CONFIG ────────────────────────────────────────────────────────────────────
const PRICE_CHANGE_THRESHOLD = 0.05;  // 5% move triggers subscriber alerts
const ORACLE_URL             = "https://kta-oracle.vercel.app";

// ── SUBSCRIBER SYSTEM ─────────────────────────────────────────────────────────
// Single unified alert system. All subscribers — including the developer —
// go through here. Developer registers via POST /api/alerts/dev-register
// (protected by DEV_SECRET env var) and gets paid=true with no trial limit.
// Public registration: POST /api/alerts/register (coming soon)

const TRIAL_ALERT_LIMIT  = 100;
const LIFETIME_PRICE_KTA = 50;

type AlertFrequency = "15min" | "1h" | "4h" | "12h" | "1d";
const FREQ_MS: Record<AlertFrequency, number> = {
  "15min": 15 * 60 * 1000,
  "1h":     1 * 60 * 60 * 1000,
  "4h":     4 * 60 * 60 * 1000,
  "12h":   12 * 60 * 60 * 1000,
  "1d":    24 * 60 * 60 * 1000,
};
const DIGEST_FREQUENCIES: AlertFrequency[] = ["12h", "1d"];

type SocialPlatform = "discord" | "telegram" | "slack" | "twitter";

interface SocialSubscriber {
  wallet:            string;          // Keeta wallet — identity + payment proof
  platform:          SocialPlatform;
  discordWebhook?:   string;          // Discord webhook URL
  telegramBotToken?: string;          // Telegram bot token from @BotFather
  telegramChatId?:   string;          // Telegram channel/group chat ID
  slackWebhook?:     string;          // Slack incoming webhook URL
  twitterCreds?: {                    // Subscriber's own X/Twitter app credentials
    apiKey: string; apiSecret: string;
    accessToken: string; accessSecret: string;
  };
  frequency:    AlertFrequency;       // How often to receive alerts
  currency:     string;               // Price display currency e.g. "USD", "EUR", "GBP"
  lastAlertAt:  number;               // Timestamp of last delivered alert
  alertCount:   number;               // Total alerts delivered
  paid:         boolean;              // true = lifetime access (50 KTA paid)
  registeredAt: number;
}

// ── HELPERS ───────────────────────────────────────────────────────────────────

function formatMarketCap(mc: number): string {
  if (mc >= 1_000_000_000) return `$${(mc / 1_000_000_000).toFixed(2)}B`;
  if (mc >= 1_000_000)     return `$${(mc / 1_000_000).toFixed(1)}M`;
  return `$${mc.toFixed(0)}`;
}

// Fetch KTA price in subscriber's preferred currency from the oracle
async function fetchRateForCurrency(currency: string): Promise<number | null> {
  try {
    const r = await fetch(`${ORACLE_URL}/rate?currency=${currency}`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return null;
    const data = await r.json() as { rate?: string };
    const match = data?.rate?.match(/= ([0-9.]+)/);
    return match ? parseFloat(match[1]) : null;
  } catch { return null; }
}

// Fetch all unique non-USD currencies needed this cron cycle in one batch
async function fetchCurrencyRates(currencies: string[]): Promise<Record<string, number>> {
  const rates: Record<string, number> = {};
  const unique = [...new Set(currencies.filter(c => c !== "USD"))];
  await Promise.all(unique.map(async (c) => {
    const rate = await fetchRateForCurrency(c);
    if (rate) rates[c] = rate;
  }));
  return rates;
}

// ── ANALYST REASONING ────────────────────────────────────────────────────────

function buildAnalystNote(priceChange: number, change24h: number, marketCap: number): string {
  const up    = priceChange > 0;
  const big   = Math.abs(priceChange) >= 0.08;
  const crash = !up && Math.abs(priceChange) >= 0.20;
  const pct   = (Math.abs(priceChange) * 100).toFixed(1);
  const d24   = change24h.toFixed(1);
  const mc    = marketCap > 0 ? ` Market cap sitting at ${formatMarketCap(marketCap)}.` : "";

  if (crash)
    return `$KTA is down ${pct}% since the last alert, with the 24h trend also negative at ${d24}%. ` +
      `Moves of this size usually reflect broader market selling rather than project-specific events — ` +
      `fundamentals on the Keeta network are unchanged.${mc} ` +
      `For buyers, this range could be an entry. For payment users, conversions are currently favorable.`;
  if (!up && big)
    return `$KTA pulled back ${pct}% since the last alert. 24h trend: ${d24}%.${mc} ` +
      `Moderate dip — not unusual. Payment conversions are cheaper than average right now. ` +
      `Worth watching if the trend continues into the next cycle.`;
  if (up && big)
    return `$KTA moved up ${pct}% since the last alert. 24h: ${d24}%.${mc} ` +
      `Positive momentum, but elevated rates mean conversion costs are slightly higher than normal. ` +
      `Good time to receive KTA — worth waiting for routine outbound payments if timing allows.`;
  if (up)
    return `$KTA up ${pct}% — steady, nothing unusual. 24h: ${d24}%.${mc} ` +
      `Rate is within normal range. Predictable for treasury, payroll, and scheduled payments.`;
  return `$KTA down a modest ${pct}% since last alert. 24h: ${d24}%.${mc} ` +
    `Nothing alarming. Market appears stable. Conversions and payments can proceed as normal.`;
}

// ── MESSAGE BUILDERS ─────────────────────────────────────────────────────────

function buildPriceAlert(
  price: number, priceChange: number, change24h: number, marketCap: number,
  alertCount: number, paid: boolean, currency = "USD", convertedPrice?: number
): string {
  const dir    = priceChange > 0 ? "📈" : "📉";
  const sign   = priceChange > 0 ? "+" : "";
  const pct    = (priceChange * 100).toFixed(1);
  const c24    = `${change24h >= 0 ? "+" : ""}${change24h.toFixed(2)}%`;
  const mc     = marketCap > 0 ? `\nCap      ${formatMarketCap(marketCap)}` : "";
  const disp   = (convertedPrice ?? price).toFixed(4);
  const note   = buildAnalystNote(priceChange, change24h, marketCap);
  const link   = paid ? `🔗 keeta.com` : `🔗 kta-oracle.vercel.app/onboard`;
  const footer = paid ? `KTA Oracle Agent` : `KTA Oracle Agent · Trial ${alertCount + 1}/${TRIAL_ALERT_LIMIT}`;

  return [`${dir} KTA Price Alert`, ``, `Price    ${disp} ${currency}`,
    `Move     ${sign}${pct}%`, `24h      ${c24}${mc}`, ``, note, ``, link, ``, footer].join("\n");
}

function buildWhaleAlert(
  price: number, amountKta: number, classification: string,
  alertCount: number, paid: boolean, currency = "USD", convertedPrice?: number
): string {
  const usdVal   = (amountKta * price).toFixed(0);
  const locVal   = convertedPrice ? (amountKta * convertedPrice).toFixed(0) : null;
  const emoji    = classification === "mega_whale" ? "🚨" : classification === "institutional" ? "🏦" : "🐋";
  const label    = classification.replace(/_/g, " ");
  const valStr   = locVal && currency !== "USD"
    ? `~${parseInt(locVal).toLocaleString()} ${currency} (~$${parseInt(usdVal).toLocaleString()})`
    : `~$${parseInt(usdVal).toLocaleString()}`;
  const link     = paid ? `🔗 keeta.com` : `🔗 kta-oracle.vercel.app/onboard`;
  const footer   = paid ? `KTA Oracle Agent` : `KTA Oracle Agent · Trial ${alertCount + 1}/${TRIAL_ALERT_LIMIT}`;

  return [`${emoji} Whale Alert — Keeta Network`, ``, `Amount   ${amountKta.toLocaleString()} KTA`,
    `Value    ${valStr}`, `Type     ${label}`, ``, `Settled in 0.4s on Keeta Network.`, ``, link, ``, footer].join("\n");
}

function buildDiscordPriceEmbed(
  price: number, priceChange: number, change24h: number, marketCap: number,
  alertCount: number, paid: boolean, currency = "USD", convertedPrice?: number
) {
  const up     = priceChange > 0;
  const sign   = up ? "+" : "";
  const pct    = (priceChange * 100).toFixed(1);
  const c24    = `${change24h >= 0 ? "+" : ""}${change24h.toFixed(2)}%`;
  const mc     = marketCap > 0 ? formatMarketCap(marketCap) : "—";
  const disp   = (convertedPrice ?? price).toFixed(4);
  const footer = paid ? `KTA Oracle Agent` : `KTA Oracle Agent · Trial ${alertCount + 1}/${TRIAL_ALERT_LIMIT}`;
  const url    = paid ? "https://keeta.com" : "https://kta-oracle.vercel.app/onboard";

  return {
    embeds: [{
      title:       `${up ? "📈" : "📉"} KTA Price Alert — ${sign}${pct}%`,
      color:       up ? 0x2ecc71 : 0xe74c3c,
      description: buildAnalystNote(priceChange, change24h, marketCap),
      fields: [
        { name: "Price",      value: `${disp} ${currency}`, inline: true },
        { name: "Move",       value: `${sign}${pct}%`,       inline: true },
        { name: "24h Change", value: c24,                     inline: true },
        { name: "Market Cap", value: mc,                      inline: true },
      ],
      footer: { text: footer },
      url
    }]
  };
}

// Twitter subscriber posts — strict 280 chars, null = skip entirely (never truncate)
function buildTwitterPrice(
  price: number, priceChange: number, change24h: number, marketCap: number,
  alertCount: number, paid: boolean, currency = "USD", convertedPrice?: number
): string | null {
  const up     = priceChange > 0;
  const sign   = up ? "+" : "";
  const pct    = (priceChange * 100).toFixed(1);
  const c24    = `${change24h >= 0 ? "+" : ""}${change24h.toFixed(2)}%`;
  const mc     = marketCap > 0 ? ` · Cap: ${formatMarketCap(marketCap)}` : "";
  const disp   = (convertedPrice ?? price).toFixed(4);
  const link   = paid ? `keeta.com` : `kta-oracle.vercel.app/onboard`;
  const footer = paid ? `KTA Oracle Agent` : `KTA Oracle Agent · Trial ${alertCount + 1}/${TRIAL_ALERT_LIMIT}`;
  const note   = buildAnalystNote(priceChange, change24h, marketCap).split(/\.\s/)[0].replace(/\.$/, "").trim();
  const short  = note.length > 80 ? note.substring(0, 77) + "..." : note;

  const attempts = [
    `${up ? "📈" : "📉"} $KTA ${sign}${pct}%\n\n${short}.\n\nNow: ${disp} ${currency} · 24h: ${c24}${mc}\n\n🔗 ${link}\n${footer}`,
    `${up ? "📈" : "📉"} $KTA ${sign}${pct}%\n\nNow: ${disp} ${currency} · 24h: ${c24}${mc}\n\n🔗 ${link}\n${footer}`,
    `${up ? "📈" : "📉"} $KTA ${sign}${pct}%\n\nNow: ${disp} ${currency} · 24h: ${c24}${mc}\n\n🔗 ${link}`,
    `${up ? "📈" : "📉"} $KTA ${sign}${pct}%\n\nNow: ${disp} ${currency} · 24h: ${c24}${mc}`,
  ];
  return attempts.find(t => t.length <= 280) ?? null;
}

function buildTwitterWhale(
  price: number, amountKta: number, classification: string,
  alertCount: number, paid: boolean
): string | null {
  const usd    = (amountKta * price).toFixed(0);
  const emoji  = classification === "mega_whale" ? "🚨" : classification === "institutional" ? "🏦" : "🐋";
  const label  = classification.replace(/_/g, " ");
  const link   = paid ? `keeta.com` : `kta-oracle.vercel.app/onboard`;
  const footer = paid ? `KTA Oracle Agent` : `KTA Oracle Agent · Trial ${alertCount + 1}/${TRIAL_ALERT_LIMIT}`;

  const attempts = [
    `${emoji} ${amountKta.toLocaleString()} $KTA moved (~$${parseInt(usd).toLocaleString()})\n${label} · 0.4s settlement on Keeta\n\n🔗 ${link}\n${footer}`,
    `${emoji} ${amountKta.toLocaleString()} $KTA moved (~$${parseInt(usd).toLocaleString()})\n${label}\n\n🔗 ${link}`,
    `${emoji} ${amountKta.toLocaleString()} $KTA moved · ~$${parseInt(usd).toLocaleString()} · ${label}`,
  ];
  return attempts.find(t => t.length <= 280) ?? null;
}

// ── PLATFORM DELIVERY ────────────────────────────────────────────────────────

async function sendDiscord(webhook: string, payload: object): Promise<void> {
  await fetch(webhook, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

async function sendTelegram(botToken: string, chatId: string, text: string): Promise<void> {
  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown", disable_web_page_preview: true })
  });
}

async function sendSlack(webhook: string, text: string): Promise<void> {
  await fetch(webhook, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
}

async function sendTwitterSub(creds: SocialSubscriber["twitterCreds"], text: string | null): Promise<void> {
  if (!creds || !text) return; // null = skip — never truncate
  const client = new TwitterApi({
    appKey: creds.apiKey, appSecret: creds.apiSecret,
    accessToken: creds.accessToken, accessSecret: creds.accessSecret,
  });
  await client.v2.tweet(text);
}

// ── TRIAL EXHAUSTION ─────────────────────────────────────────────────────────

async function notifyTrialExhausted(sub: SocialSubscriber): Promise<void> {
  const discordMsg = {
    embeds: [{
      title: "⏳ Your KTA Oracle trial has ended",
      color: 0xf39c12,
      description: [
        `You've used all **${TRIAL_ALERT_LIMIT} free alerts**.`,
        ``,
        `Send **${LIFETIME_PRICE_KTA} KTA** once for **lifetime access** — no renewals, ever.`,
        ``,
        `👉 **[Activate now](https://kta-oracle.vercel.app/donate)**`,
        `📖 [How it works](https://kta-oracle.vercel.app/onboard)`,
        ``,
        `Alerts resume automatically once payment is detected on-chain.`
      ].join("\n"),
      footer: { text: "KTA Oracle Agent" }
    }]
  };
  const plainMsg = [
    `⏳ Your ${TRIAL_ALERT_LIMIT} free KTA Oracle alerts are used up.`,
    ``, `Send ${LIFETIME_PRICE_KTA} $KTA once → lifetime access, no renewals.`,
    ``, `👉 kta-oracle.vercel.app/donate`, `📖 kta-oracle.vercel.app/onboard`,
    ``, `Alerts resume automatically after payment.`
  ].join("\n");
  const twitterMsg = `⏳ Your ${TRIAL_ALERT_LIMIT} KTA Oracle trial alerts are used up.\n\nSend ${LIFETIME_PRICE_KTA} $KTA once → lifetime access.\n\n👉 kta-oracle.vercel.app/donate`;

  try {
    if (sub.platform === "discord"  && sub.discordWebhook)
      await sendDiscord(sub.discordWebhook, discordMsg);
    if (sub.platform === "telegram" && sub.telegramBotToken && sub.telegramChatId)
      await sendTelegram(sub.telegramBotToken, sub.telegramChatId, plainMsg);
    if (sub.platform === "slack"    && sub.slackWebhook)
      await sendSlack(sub.slackWebhook, plainMsg);
    if (sub.platform === "twitter"  && sub.twitterCreds)
      await sendTwitterSub(sub.twitterCreds, twitterMsg.length <= 280 ? twitterMsg : null);
  } catch { /* best-effort */ }
}

// ── BROADCASTER ──────────────────────────────────────────────────────────────

async function getSubscribers(): Promise<SocialSubscriber[]> {
  return (await kv.get<SocialSubscriber[]>("social:subscribers")) ?? [];
}

async function broadcastToSubscribers(
  price: number, priceChange: number, change24h: number, marketCap: number,
  priceAlertTriggered: boolean, whaleAmount?: number, whaleClass?: string
): Promise<void> {
  const subscribers = await getSubscribers();
  if (!subscribers.length) return;

  // Batch-fetch all non-USD currency rates needed this cycle
  const rateCache = await fetchCurrencyRates(subscribers.map(s => s.currency ?? "USD"));

  const updated: SocialSubscriber[] = [];
  const now = Date.now();

  for (const sub of subscribers) {
    if (!sub.paid && sub.alertCount >= TRIAL_ALERT_LIMIT) { updated.push(sub); continue; }

    const freq        = sub.frequency ?? "15min";
    const isDigest    = DIGEST_FREQUENCIES.includes(freq);
    const intervalMet = (now - (sub.lastAlertAt ?? 0)) >= FREQ_MS[freq];
    if (!intervalMet || (!isDigest && !priceAlertTriggered)) { updated.push(sub); continue; }

    const currency       = sub.currency ?? "USD";
    const convertedPrice = rateCache[currency] ?? undefined;

    try {
      if (sub.platform === "discord" && sub.discordWebhook) {
        await sendDiscord(sub.discordWebhook,
          buildDiscordPriceEmbed(price, priceChange, change24h, marketCap, sub.alertCount, sub.paid, currency, convertedPrice));
        if (whaleAmount && whaleClass)
          await sendDiscord(sub.discordWebhook,
            { content: buildWhaleAlert(price, whaleAmount, whaleClass, sub.alertCount, sub.paid, currency, convertedPrice) });
      }
      if (sub.platform === "telegram" && sub.telegramBotToken && sub.telegramChatId) {
        await sendTelegram(sub.telegramBotToken, sub.telegramChatId,
          buildPriceAlert(price, priceChange, change24h, marketCap, sub.alertCount, sub.paid, currency, convertedPrice));
        if (whaleAmount && whaleClass)
          await sendTelegram(sub.telegramBotToken, sub.telegramChatId,
            buildWhaleAlert(price, whaleAmount, whaleClass, sub.alertCount, sub.paid, currency, convertedPrice));
      }
      if (sub.platform === "slack" && sub.slackWebhook) {
        await sendSlack(sub.slackWebhook,
          buildPriceAlert(price, priceChange, change24h, marketCap, sub.alertCount, sub.paid, currency, convertedPrice));
        if (whaleAmount && whaleClass)
          await sendSlack(sub.slackWebhook,
            buildWhaleAlert(price, whaleAmount, whaleClass, sub.alertCount, sub.paid, currency, convertedPrice));
      }
      if (sub.platform === "twitter" && sub.twitterCreds) {
        await sendTwitterSub(sub.twitterCreds,
          buildTwitterPrice(price, priceChange, change24h, marketCap, sub.alertCount, sub.paid, currency, convertedPrice));
        if (whaleAmount && whaleClass)
          await sendTwitterSub(sub.twitterCreds,
            buildTwitterWhale(price, whaleAmount, whaleClass, sub.alertCount, sub.paid));
      }

      sub.alertCount  += 1;
      sub.lastAlertAt  = now;
      if (!sub.paid && sub.alertCount === TRIAL_ALERT_LIMIT) await notifyTrialExhausted(sub);

    } catch { /* one subscriber failing never blocks the rest */ }

    updated.push(sub);
  }

  await kv.set("social:subscribers", updated);
}

// ── TYPES ─────────────────────────────────────────────────────────────────────
interface CoinGeckoPrice {
  keeta?: { usd?: number; usd_24h_change?: number; usd_market_cap?: number; };
}

// ── HANDLER ───────────────────────────────────────────────────────────────────
// Single cron — handles all subscriber alerts (including the developer's own).
// Trigger from cron-job.org every 15 minutes:
//   URL:    https://kta-oracle.vercel.app/cron/price-alert
//   Method: GET
//   Header: Authorization: Bearer <CRON_SECRET>
//
// Required Vercel env vars: CRON_SECRET
// Developer setup: POST /api/alerts/dev-register with x-dev-secret header

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const cgRes = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=usd&include_24hr_change=true&include_market_cap=true",
      { signal: AbortSignal.timeout(6000) }
    );
    if (!cgRes.ok) return res.json({ ok: false, reason: "CoinGecko unavailable" });

    const cgData    = await cgRes.json() as CoinGeckoPrice;
    const price     = cgData?.keeta?.usd ?? 0;
    const change24h = cgData?.keeta?.usd_24h_change ?? 0;
    const marketCap = cgData?.keeta?.usd_market_cap ?? 0;
    if (!price) return res.json({ ok: false, reason: "KTA price unavailable" });

    const lastPrice      = (await kv.get<number>("alert:last_price")) ?? price;
    const priceChange    = (price - lastPrice) / lastPrice;
    const alertTriggered = Math.abs(priceChange) >= PRICE_CHANGE_THRESHOLD;

    // Fetch whale data — bonus, never blocks the broadcast
    let whaleAmount: number | undefined;
    let whaleClass:  string | undefined;
    try {
      const wr = await fetch(`${ORACLE_URL}/whale/alerts`, { signal: AbortSignal.timeout(5000) });
      if (wr.ok) {
        const wd = await wr.json() as { alerts?: Array<{ amount_kta: number; classification: string }> };
        const top = wd?.alerts?.[0];
        if (top) { whaleAmount = top.amount_kta; whaleClass = top.classification; }
      }
    } catch { /* bonus — never fatal */ }

    await broadcastToSubscribers(price, priceChange, change24h, marketCap, alertTriggered, whaleAmount, whaleClass);
    if (alertTriggered) await kv.set("alert:last_price", price);

    return res.json({
      ok: true, price,
      change_pct:      `${priceChange > 0 ? "+" : ""}${(priceChange * 100).toFixed(1)}%`,
      alert_triggered: alertTriggered
    });

  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
