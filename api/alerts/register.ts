import type { VercelRequest, VercelResponse } from "@vercel/node";
import { kv } from "@vercel/kv";
import { sanitiseWallet } from "../../src/data/keeta-client.js";

// ── TYPES ─────────────────────────────────────────────────────────────────────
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

const VALID_FREQUENCIES: AlertFrequency[] = ["15min", "1h", "4h", "12h", "1d"];
const VALID_PLATFORMS:   SocialPlatform[] = ["discord", "telegram", "slack", "twitter"];
const TRIAL_ALERT_LIMIT  = 100;
const LIFETIME_PRICE_KTA = 50;

// ── HANDLER ───────────────────────────────────────────────────────────────────
// Registers a new subscriber or updates an existing one.
// Re-registering with the same wallet updates settings without resetting trial count.
//
// POST /api/alerts/register
// {
//   "wallet":    "keeta_abc123...",         required — your Keeta wallet address
//   "platform":  "discord",                 required — discord | telegram | slack | twitter
//   "frequency": "15min",                   optional — default: "15min"
//   "currency":  "USD",                     optional — default: "USD"
//
//   For Discord:   "discordWebhook": "https://discord.com/api/webhooks/..."
//   For Telegram:  "telegramBotToken": "123:ABC...", "telegramChatId": "-1001234..."
//   For Slack:     "slackWebhook": "https://hooks.slack.com/services/..."
//   For Twitter:   "apiKey": "...", "apiSecret": "...",
//                  "accessToken": "...", "accessSecret": "..."
// }

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only" });
  }

  const body = req.body as Record<string, unknown>;

  // ── Validate wallet ──
  const wallet = sanitiseWallet(body.wallet);
  if (!wallet) {
    return res.status(400).json({
      error: "wallet required — must be a valid Keeta wallet address starting with keeta_",
      help:  "Get a free wallet at wallet.keeta.com"
    });
  }

  // ── Validate platform ──
  const platform = body.platform as SocialPlatform | undefined;
  if (!platform || !VALID_PLATFORMS.includes(platform)) {
    return res.status(400).json({
      error:   "platform required",
      options: VALID_PLATFORMS
    });
  }

  // ── Validate frequency ──
  const frequency = (body.frequency as AlertFrequency | undefined) ?? "15min";
  if (!VALID_FREQUENCIES.includes(frequency)) {
    return res.status(400).json({
      error:   "invalid frequency",
      options: VALID_FREQUENCIES,
      note:    "15min/1h/4h = event-triggered (±5% move required). 12h/1d = digest (always fires)."
    });
  }

  // ── Validate currency ──
  const currency = typeof body.currency === "string"
    ? body.currency.toUpperCase().replace(/[^A-Z]/g, "").substring(0, 5)
    : "USD";

  // ── Validate platform credentials ──
  const credError = validateCredentials(platform, body);
  if (credError) return res.status(400).json({ error: credError });

  // ── Build subscriber record ──
  const existing    = (await kv.get<SocialSubscriber[]>("social:subscribers")) ?? [];
  const existingIdx = existing.findIndex(s => s.wallet === wallet);
  const isUpdate    = existingIdx !== -1;
  const previous    = isUpdate ? existing[existingIdx] : null;

  const sub: SocialSubscriber = {
    wallet,
    platform,
    frequency,
    currency,
    // Preserve trial count and paid status on re-register
    alertCount:   previous?.alertCount   ?? 0,
    paid:         previous?.paid         ?? false,
    lastAlertAt:  previous?.lastAlertAt  ?? 0,
    registeredAt: previous?.registeredAt ?? Date.now(),
    // Platform credentials
    discordWebhook:   platform === "discord"  ? body.discordWebhook  as string : undefined,
    telegramBotToken: platform === "telegram" ? body.telegramBotToken as string : undefined,
    telegramChatId:   platform === "telegram" ? body.telegramChatId  as string : undefined,
    slackWebhook:     platform === "slack"    ? body.slackWebhook    as string : undefined,
    twitterCreds:     platform === "twitter"  ? {
      apiKey:       body.apiKey       as string,
      apiSecret:    body.apiSecret    as string,
      accessToken:  body.accessToken  as string,
      accessSecret: body.accessSecret as string,
    } : undefined,
  };

  // Upsert
  if (isUpdate) {
    existing[existingIdx] = sub;
  } else {
    existing.push(sub);
  }
  await kv.set("social:subscribers", existing);

  // ── Response ──
  const alertsUsed      = sub.alertCount;
  const alertsRemaining = sub.paid ? "unlimited" : Math.max(0, TRIAL_ALERT_LIMIT - alertsUsed);
  const trialStatus     = sub.paid
    ? "Lifetime access active"
    : alertsRemaining === 0
    ? `Trial exhausted — send ${LIFETIME_PRICE_KTA} KTA to upgrade`
    : `Trial: ${alertsUsed} used · ${alertsRemaining} remaining`;

  return res.json({
    ok:        true,
    action:    isUpdate ? "updated" : "registered",
    wallet,
    platform,
    frequency,
    currency,
    status:    trialStatus,
    paid:      sub.paid,
    next_alert: "Within 15 minutes on the next cron cycle",
    upgrade:   sub.paid ? null : {
      cost:      `${LIFETIME_PRICE_KTA} KTA (one-time)`,
      endpoint:  "POST /api/alerts/upgrade",
      docs:      "kta-oracle.vercel.app/onboard"
    }
  });
}

// ── CREDENTIAL VALIDATION ─────────────────────────────────────────────────────

function validateCredentials(platform: SocialPlatform, body: Record<string, unknown>): string | null {
  if (platform === "discord") {
    if (!body.discordWebhook || typeof body.discordWebhook !== "string")
      return "discordWebhook required for Discord — get it from channel Settings → Integrations → Webhooks";
    if (!String(body.discordWebhook).startsWith("https://discord.com/api/webhooks/"))
      return "discordWebhook must start with https://discord.com/api/webhooks/";
  }

  if (platform === "telegram") {
    if (!body.telegramBotToken || typeof body.telegramBotToken !== "string")
      return "telegramBotToken required for Telegram — get it from @BotFather";
    if (!body.telegramChatId || typeof body.telegramChatId !== "string")
      return "telegramChatId required for Telegram — the channel or group chat ID (e.g. -1001234567890)";
  }

  if (platform === "slack") {
    if (!body.slackWebhook || typeof body.slackWebhook !== "string")
      return "slackWebhook required for Slack — get it from api.slack.com → Your Apps → Incoming Webhooks";
    if (!String(body.slackWebhook).startsWith("https://hooks.slack.com/"))
      return "slackWebhook must start with https://hooks.slack.com/";
  }

  if (platform === "twitter") {
    const fields = ["apiKey", "apiSecret", "accessToken", "accessSecret"];
    for (const f of fields) {
      if (!body[f] || typeof body[f] !== "string")
        return `${f} required for X/Twitter — get it from developer.x.com → Your App → Keys and Tokens`;
    }
  }

  return null;
}
