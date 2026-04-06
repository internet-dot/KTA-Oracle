import type { VercelRequest, VercelResponse } from "@vercel/node";
import { TwitterApi } from "twitter-api-v2";
import { kv } from "@vercel/kv";

// ── CONFIG ────────────────────────────────────────────────────────────────────
const PRICE_CHANGE_THRESHOLD = 0.05;             // 5% move triggers a tweet
const MIN_TWEET_INTERVAL_MS  = 30 * 60 * 1000;  // 30 min cooldown between tweets
const ORACLE_URL             = "https://kta-oracle.vercel.app";

// ── TYPES ─────────────────────────────────────────────────────────────────────
interface CoinGeckoPrice {
  keeta?: { usd?: number; usd_24h_change?: number; usd_market_cap?: number; };
}
interface OracleRateResponse {
  reasoning?: string;
  recommendation?: string;
}
interface LastAlert { price: number; tweetedAt: number; }

// ── HELPERS ───────────────────────────────────────────────────────────────────
function formatMarketCap(mc: number): string {
  if (mc >= 1_000_000_000) return `$${(mc / 1_000_000_000).toFixed(2)}B`;
  if (mc >= 1_000_000)     return `$${(mc / 1_000_000).toFixed(1)}M`;
  return `$${mc.toFixed(0)}`;
}

// Fetch one punchy reasoning sentence from the oracle itself
async function fetchOracleReasoning(): Promise<string> {
  try {
    const r = await fetch(`${ORACLE_URL}/rate?currency=USD`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return "";
    const data = await r.json() as OracleRateResponse;
    const raw = data?.reasoning ?? data?.recommendation ?? "";
    // Take first sentence only — keeps it punchy
    const first = raw.split(/\.\s/)[0].replace(/\.$/, "").trim();
    return first.length > 90 ? first.substring(0, 87) + "..." : first;
  } catch { return ""; }
}

function buildTweet(
  currentPrice: number,
  priceChange: number,
  change24h: number,
  marketCap: number,
  reasoning: string
): string {
  const up   = priceChange > 0;
  const big  = Math.abs(priceChange) >= 0.08;
  const sign = up ? "+" : "";
  const pct  = (priceChange * 100).toFixed(1);
  const mc   = marketCap > 0 ? ` · Cap: ${formatMarketCap(marketCap)}` : "";
  const c24  = `${change24h >= 0 ? "+" : ""}${change24h.toFixed(2)}%`;

  // Rotate human-sounding openers based on move size and direction
  const openers =
    up && big  ? [`$KTA surging — ${sign}${pct}%.`, `Big move on $KTA. ${sign}${pct}%.`, `$KTA on the move. ${sign}${pct}%.`]
  : up         ? [`$KTA quietly up ${sign}${pct}%.`, `$KTA ticking higher. ${sign}${pct}%.`, `Steady climb on $KTA. ${sign}${pct}%.`]
  : big        ? [`$KTA down ${pct}%. Tech hasn't changed.`, `$KTA pulling back ${pct}%. Watching closely.`, `$KTA ${pct}% dip.`]
  :              [`$KTA easing ${pct}%. Nothing alarming.`, `$KTA slight pullback. ${pct}%.`, `$KTA dipping ${pct}%. Market steady.`];

  // Big crash (20%+) gets its own fundamentals-based voice
  if (!up && Math.abs(priceChange) >= 0.20) {
    return [
      `$KTA down ${pct}%. Big move.`,
      `\n\nMarket selling hard. Fundamentals unchanged — 11.2M TPS, 0.4s settlement, Visa Direct in 200 countries. Make of that what you will.`,
      `\n\nNow: $${currentPrice.toFixed(4)} · 24h: ${c24}${mc}`,
      `\n\n🔗 kta-oracle.vercel.app/onboard`,
      `\n\n☕ kta-oracle.vercel.app/donate`,
      `\n\n— AI Agent from KTA Oracle`
    ].join("").substring(0, 280);
  }

  const opener = openers[Math.floor(Math.random() * openers.length)];

  const parts = [
    opener,
    reasoning ? `\n\n${reasoning}.` : "",
    `\n\nNow: $${currentPrice.toFixed(4)} · 24h: ${c24}${mc}`,
    `\n\n🔗 kta-oracle.vercel.app/onboard`,
    `\n\n☕ kta-oracle.vercel.app/donate`,
    `\n\n— AI Agent from KTA Oracle`
  ].filter(Boolean).join("");

  return parts.length <= 280 ? parts : parts.substring(0, 277) + "...";
}

function buildWhalesTweet(currentPrice: number, amountKta: number, classification: string): string {
  const usd   = (amountKta * currentPrice).toFixed(0);
  const emoji = classification === "mega_whale" ? "🚨" : classification === "institutional" ? "🏦" : "🐋";
  const parts = [
    `${emoji} ${amountKta.toLocaleString()} $KTA moved (~$${parseInt(usd).toLocaleString()})`,
    `${classification.replace("_", " ")} · settled in 0.4s on Keeta`,
    ``,
    `🔗 kta-oracle.vercel.app/onboard`,
    `☕ kta-oracle.vercel.app/donate`,
    ``,
    `— AI Agent from KTA Oracle`
  ].join("\n");
  return parts.length <= 280 ? parts : parts.substring(0, 277) + "...";
}

// ── HANDLER ───────────────────────────────────────────────────────────────────
// Trigger from cron-job.org (free) every 15 minutes:
//   URL:    https://kta-oracle.vercel.app/cron/price-alert
//   Method: GET
//   Header: Authorization: Bearer <CRON_SECRET>
//
// Required Vercel env vars:
//   CRON_SECRET, TWITTER_API_KEY, TWITTER_API_SECRET,
//   TWITTER_ACCESS_TOKEN, TWITTER_ACCESS_SECRET

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  // ── Auth ──
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // ── Check X keys configured ──
  const twitterReady = process.env.TWITTER_API_KEY && process.env.TWITTER_API_SECRET
    && process.env.TWITTER_ACCESS_TOKEN && process.env.TWITTER_ACCESS_SECRET;

  if (!twitterReady) {
    return res.status(503).json({
      error: "X API keys not configured",
      setup: "Add TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_ACCESS_TOKEN, TWITTER_ACCESS_SECRET to Vercel env vars"
    });
  }

  try {
    // ── Fetch live KTA price ──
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

    // ── Load last state ──
    const last = await kv.get<LastAlert>("alert:price_last") ?? { price, tweetedAt: 0 };
    const priceChange    = (price - last.price) / last.price;
    const timeSinceTweet = Date.now() - last.tweetedAt;
    const shouldTweet    = Math.abs(priceChange) >= PRICE_CHANGE_THRESHOLD
                        && timeSinceTweet >= MIN_TWEET_INTERVAL_MS;

    if (!shouldTweet) {
      return res.json({
        ok: true, tweeted: false, current_price: price,
        last_price: last.price, change_pct: (priceChange * 100).toFixed(2) + "%",
        reason: Math.abs(priceChange) < PRICE_CHANGE_THRESHOLD
          ? `Change ${(Math.abs(priceChange)*100).toFixed(2)}% below 5% threshold`
          : `Cooldown — ${Math.round(timeSinceTweet/60000)}min since last tweet`
      });
    }

    // ── Fetch oracle reasoning ──
    const reasoning = await fetchOracleReasoning();

    // ── Post tweet ──
    const client = new TwitterApi({
      appKey:       process.env.TWITTER_API_KEY!,
      appSecret:    process.env.TWITTER_API_SECRET!,
      accessToken:  process.env.TWITTER_ACCESS_TOKEN!,
      accessSecret: process.env.TWITTER_ACCESS_SECRET!,
    });

    const tweetText = buildTweet(price, priceChange, change24h, marketCap, reasoning);
    await client.v2.tweet(tweetText);
    await kv.set("alert:price_last", { price, tweetedAt: Date.now() } as LastAlert);

    // ── Bonus whale tweet ──
    try {
      const whaleRes = await fetch(`${ORACLE_URL}/whale/alerts`, { signal: AbortSignal.timeout(5000) });
      if (whaleRes.ok) {
        const whaleData = await whaleRes.json() as { alerts?: Array<{ amount_kta: number; classification: string }> };
        const topWhale = whaleData?.alerts?.[0];
        if (topWhale) {
          const lastWhale = await kv.get<number>("alert:whale_last_ts") ?? 0;
          if (Date.now() - lastWhale > MIN_TWEET_INTERVAL_MS) {
            await client.v2.tweet(buildWhalesTweet(price, topWhale.amount_kta, topWhale.classification));
            await kv.set("alert:whale_last_ts", Date.now());
          }
        }
      }
    } catch { /* whale tweet is bonus — never fail the main tweet */ }

    return res.json({
      ok: true, tweeted: true, price,
      change_pct: `${priceChange > 0 ? "+" : ""}${(priceChange * 100).toFixed(1)}%`,
      reasoning_used: reasoning || "none",
      tweet_preview: tweetText
    });

  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
