import type { VercelRequest, VercelResponse } from "@vercel/node";
import { kv } from "@vercel/kv";

// ── TYPES (mirrored from price-alert.ts) ─────────────────────────────────────
type AlertFrequency = "15min" | "1h" | "4h" | "12h" | "1d";
type SocialPlatform = "discord" | "telegram" | "slack" | "twitter";

interface SocialSubscriber {
  wallet:            string;
  platform:          SocialPlatform;
  discordWebhook?:   string;
  telegramBotToken?: string;
  telegramChatId?:   string;
  slackWebhook?:     string;
  twitterCreds?: {
    apiKey: string; apiSecret: string;
    accessToken: string; accessSecret: string;
  };
  frequency:    AlertFrequency;
  currency:     string;
  lastAlertAt:  number;
  alertCount:   number;
  paid:         boolean;
  registeredAt: number;
}

// ── HANDLER ───────────────────────────────────────────────────────────────────
// Secret developer endpoint — registers the developer as a lifetime subscriber.
// Protected by the DEV_SECRET Vercel env var.
// Only you can call this. No one else has the secret.
//
// Usage:
//   POST https://kta-oracle.vercel.app/api/alerts/dev-register
//   Header: x-dev-secret: <your DEV_SECRET>
//   Body (JSON):
//   {
//     "platform":   "discord" | "telegram" | "slack" | "twitter",
//     "frequency":  "15min" | "1h" | "4h" | "12h" | "1d",   (optional, default: "15min")
//     "currency":   "USD" | "EUR" | "GBP" | ...,              (optional, default: "USD")
//
//     For Discord:   "discordWebhook": "https://discord.com/api/webhooks/..."
//     For Telegram:  "telegramBotToken": "...", "telegramChatId": "-100..."
//     For Slack:     "slackWebhook": "https://hooks.slack.com/services/..."
//     For Twitter:   "apiKey": "...", "apiSecret": "...",
//                    "accessToken": "...", "accessSecret": "..."
//   }
//
// To update frequency, currency, or credentials — just call again.
// Your alert count resets on re-register (paid status never changes).

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only" });
  }

  // ── Auth ──
  const secret = process.env.DEV_SECRET;
  if (!secret) {
    return res.status(503).json({
      error: "DEV_SECRET not configured",
      setup: "Add DEV_SECRET to your Vercel environment variables"
    });
  }
  if (req.headers["x-dev-secret"] !== secret) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // ── Validate ──
  const body = req.body as Record<string, unknown>;
  const platform = body.platform as SocialPlatform | undefined;

  if (!platform || !["discord", "telegram", "slack", "twitter"].includes(platform)) {
    return res.status(400).json({
      error: "platform required",
      options: ["discord", "telegram", "slack", "twitter"]
    });
  }

  // ── Build dev subscriber record ──
  const devSub: SocialSubscriber = {
    wallet:            "dev",
    platform,
    discordWebhook:    body.discordWebhook    as string | undefined,
    telegramBotToken:  body.telegramBotToken  as string | undefined,
    telegramChatId:    body.telegramChatId    as string | undefined,
    slackWebhook:      body.slackWebhook      as string | undefined,
    twitterCreds:      body.twitterCreds      as SocialSubscriber["twitterCreds"] | undefined,
    frequency:        (body.frequency as AlertFrequency) ?? "15min",
    currency:         (body.currency  as string)         ?? "USD",
    lastAlertAt:       0,
    alertCount:        0,
    paid:              true,   // developer always has full lifetime access
    registeredAt:      Date.now()
  };

  // ── Upsert — replace existing dev entry, keep all other subscribers ──
  const existing = (await kv.get<SocialSubscriber[]>("social:subscribers")) ?? [];
  const updated  = [...existing.filter(s => s.wallet !== "dev"), devSub];
  await kv.set("social:subscribers", updated);

  return res.json({
    ok:      true,
    message: "Developer registered with full lifetime access. Alerts start on next cron cycle (within 15 min).",
    config:  {
      platform:  devSub.platform,
      frequency: devSub.frequency,
      currency:  devSub.currency,
      paid:      devSub.paid
    }
  });
}
