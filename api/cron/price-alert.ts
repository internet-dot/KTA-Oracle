import type { VercelRequest, VercelResponse } from "@vercel/node";
import { TwitterApi } from "twitter-api-v2";
import { kv } from "@vercel/kv";

// ── CONFIG ────────────────────────────────────────────────────────────────────
const PRICE_CHANGE_THRESHOLD  = 0.05;              // 5% move triggers a tweet
const MIN_TWEET_INTERVAL_MS   = 30 * 60 * 1000;   // 30 min cooldown between tweets
const ORACLE_URL               = "https://kta-oracle.vercel.app";

// ── TYPES ─────────────────────────────────────────────────────────────────────
interface CoinGeckoPrice {
  keeta?: {
    usd?:           number;
    usd_24h_change?: number;
    usd_market_cap?: number;
    usd_24h_vol?:   number;
  };
}

interface LastAlert {
  price:     number;
  tweetedAt: number;
}

// ── HELPERS ───────────────────────────────────────────────────────────────────
function formatMarketCap(mc: number): string {
  if (mc >= 1_000_000_000) return `$${(mc / 1_000_000_000).toFixed(2)}B`;
  if (mc >= 1_000_000)     return `$${(mc / 1_000_000).toFixed(1)}M`;
  return `$${mc.toFixed(0)}`;
}

function buildTweet(
  currentPrice: number,
  priceChange: number,
  change24h: number,
  marketCap: number
): string {
  const direction = priceChange > 0 ? "🟢" : "🔴";
  const sign      = priceChange > 0 ? "+" : "";
  const pct       = (priceChange * 100).toFixed(1);
  const mc        = marketCap > 0 ? formatMarketCap(marketCap) : null;
  const c24       = `${change24h >= 0 ? "+" : ""}${change24h.toFixed(2)}%`;

  return [
    `${direction} $KTA ${sign}${pct}% move detected`,
    ``,
    `Price:  $${currentPrice.toFixed(6)} USD`,
    `24h:    ${c24}`,
    ...(mc ? [`Mkt cap: ${mc}`] : []),
    ``,
    `Live rates + AI payment tools:`,
    `${ORACLE_URL}`,
    ``,
    `#KTA #Keeta #crypto`
  ].join("\n");
}

function buildWhalesTweet(
  currentPrice: number,
  amountKta: number,
  classification: string
): string {
  const usd = (amountKta * currentPrice).toFixed(0);
  const emoji = classification === "mega_whale" ? "🚨" : classification === "institutional" ? "🏦" : "🐋";
  return [
    `${emoji} Whale alert — ${amountKta.toLocaleString()} $KTA moved`,
    ``,
    `≈ $${parseInt(usd).toLocaleString()} USD`,
    `Type: ${classification.replace("_", " ")}`,
    `Settlement: 0.4 seconds on Keeta`,
    ``,
    `Monitor: ${ORACLE_URL}/whale/alerts`,
    ``,
    `#KTA #Keeta #WhaleAlert #crypto`
  ].join("\n");
}

// ── HANDLER ───────────────────────────────────────────────────────────────────
// Trigger this endpoint from an external cron service (cron-job.org is free):
//   URL:    https://kta-oracle.vercel.app/cron/price-alert
//   Method: GET
//   Header: Authorization: Bearer <your CRON_SECRET>
//   Schedule: every 15 minutes
//
// OR use Vercel Pro crons (vercel.json "crons" array).
//
// Required environment variables in Vercel dashboard:
//   CRON_SECRET            — any random string, used to protect this endpoint
//   TWITTER_API_KEY        — X Developer App API Key
//   TWITTER_API_SECRET     — X Developer App API Secret
//   TWITTER_ACCESS_TOKEN   — X Access Token (for your bot account)
//   TWITTER_ACCESS_SECRET  — X Access Token Secret

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  // ── Auth ──
  const authHeader = req.headers.authorization ?? "";
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // ── Check X API keys are configured ──
  const twitterReady =
    process.env.TWITTER_API_KEY &&
    process.env.TWITTER_API_SECRET &&
    process.env.TWITTER_ACCESS_TOKEN &&
    process.env.TWITTER_ACCESS_SECRET;

  if (!twitterReady) {
    return res.status(503).json({
      error: "X API keys not configured",
      setup: "Add TWITTER_API_KEY, TWITTER_API_SECRET, TWITTER_ACCESS_TOKEN, TWITTER_ACCESS_SECRET to Vercel environment variables",
      docs: "https://developer.x.com/en/portal/dashboard"
    });
  }

  try {
    // ── Fetch live KTA price ──
    const cgRes = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true",
      { signal: AbortSignal.timeout(6000) }
    );

    if (!cgRes.ok) {
      return res.json({ ok: false, reason: "CoinGecko unavailable — skipping" });
    }

    const cgData = await cgRes.json() as CoinGeckoPrice;
    const currentPrice = cgData?.keeta?.usd ?? 0;
    const change24h    = cgData?.keeta?.usd_24h_change ?? 0;
    const marketCap    = cgData?.keeta?.usd_market_cap ?? 0;

    if (!currentPrice) {
      return res.json({ ok: false, reason: "KTA price not available from CoinGecko" });
    }

    // ── Load last alert state ──
    const last = await kv.get<LastAlert>("alert:price_last") ?? {
      price:     currentPrice,
      tweetedAt: 0
    };

    const priceChange       = (currentPrice - last.price) / last.price;
    const timeSinceTweet    = Date.now() - last.tweetedAt;
    const changeExceeds     = Math.abs(priceChange) >= PRICE_CHANGE_THRESHOLD;
    const cooldownPassed    = timeSinceTweet >= MIN_TWEET_INTERVAL_MS;

    if (!changeExceeds || !cooldownPassed) {
      return res.json({
        ok:            true,
        tweeted:       false,
        current_price: currentPrice,
        last_price:    last.price,
        change_pct:    (priceChange * 100).toFixed(2) + "%",
        reason:        !changeExceeds ? `Change ${(Math.abs(priceChange)*100).toFixed(2)}% below 5% threshold` : `Cooldown — ${Math.round(timeSinceTweet/60000)}min since last tweet`
      });
    }

    // ── Build and post price alert tweet ──
    const client = new TwitterApi({
      appKey:      process.env.TWITTER_API_KEY!,
      appSecret:   process.env.TWITTER_API_SECRET!,
      accessToken: process.env.TWITTER_ACCESS_TOKEN!,
      accessSecret: process.env.TWITTER_ACCESS_SECRET!,
    });

    const tweetText = buildTweet(currentPrice, priceChange, change24h, marketCap);
    await client.v2.tweet(tweetText);

    // ── Save new state ──
    await kv.set("alert:price_last", { price: currentPrice, tweetedAt: Date.now() } as LastAlert);

    // ── Also check for whale alerts (bonus tweet if any) ──
    try {
      const whaleRes = await fetch(`${ORACLE_URL}/whale/alerts`, { signal: AbortSignal.timeout(5000) });
      if (whaleRes.ok) {
        const whaleData = await whaleRes.json() as { alerts?: Array<{ amount_kta: number; classification: string }> };
        const topWhale = whaleData?.alerts?.[0];
        if (topWhale) {
          const lastWhale = await kv.get<number>("alert:whale_last_ts") ?? 0;
          if (Date.now() - lastWhale > MIN_TWEET_INTERVAL_MS) {
            const whaleTweet = buildWhalesTweet(currentPrice, topWhale.amount_kta, topWhale.classification);
            await client.v2.tweet(whaleTweet);
            await kv.set("alert:whale_last_ts", Date.now());
          }
        }
      }
    } catch { /* whale tweet is bonus — never fail the main tweet */ }

    return res.json({
      ok:            true,
      tweeted:       true,
      price:         currentPrice,
      change_pct:    `${priceChange > 0 ? "+" : ""}${(priceChange * 100).toFixed(1)}%`,
      tweet_preview: tweetText.split("\n").slice(0, 3).join(" | ")
    });

  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
