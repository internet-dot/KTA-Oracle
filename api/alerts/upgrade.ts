import type { VercelRequest, VercelResponse } from "@vercel/node";
import { kv } from "@vercel/kv";
import * as KeetaNet from "@keetanetwork/keetanet-client";
import { getOracleWalletAddress, sanitiseWallet } from "../../src/data/keeta-client.js";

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

const SOCIAL_ALERTS_PRICE_KTA = 50;

// ── PAYMENT VERIFICATION ──────────────────────────────────────────────────────
// Reuses the same Keeta chain verification pattern as activateSubscription
// in keeta-client.ts — queries oracle transaction history for a payment
// from the subscriber's wallet of ≥ 50 KTA.

async function verifyPayment(subscriberWallet: string): Promise<{ verified: boolean; amount: number; error?: string }> {
  const seed = process.env.KEETA_SEED;
  if (!seed) return { verified: false, amount: 0, error: "KEETA_SEED not configured" };

  try {
    const signer        = KeetaNet.lib.Account.fromSeed(seed, 0);
    const client        = KeetaNet.UserClient.fromNetwork("main", signer);
    const oracleAccount = KeetaNet.lib.Account.fromPublicKeyString(getOracleWalletAddress());
    const history       = await (client as any).history(oracleAccount as any);

    for (const staple of (history as unknown[])) {
      try {
        const ops = await (client as any).filterStapleOperations(staple, oracleAccount as any);
        for (const op of (Array.isArray(ops) ? ops : Object.values(ops).flat())) {
          const o = op as Record<string, unknown>;
          // Exact equality — prevents partial wallet match vulnerability
          if (String(o?.from ?? "") === subscriberWallet) {
            const amount = Number(o?.amount ?? 0) / 1_000_000;
            if (amount >= SOCIAL_ALERTS_PRICE_KTA) {
              return { verified: true, amount };
            }
          }
        }
      } catch { /* continue to next staple */ }
    }

    return { verified: false, amount: 0 };

  } catch (e) {
    return { verified: false, amount: 0, error: e instanceof Error ? e.message : String(e) };
  }
}

// ── HANDLER ───────────────────────────────────────────────────────────────────
// Upgrades a trial subscriber to lifetime access after verifying 50 KTA payment.
//
// Usage:
//   POST https://kta-oracle.vercel.app/api/alerts/upgrade
//   Body: { "wallet": "keeta_abc123..." }
//
// Flow:
//   1. Subscriber registers via /api/alerts/register (trial, 100 free alerts)
//   2. Trial exhausted → they receive upgrade message with payment instructions
//   3. They send 50 KTA to the oracle wallet from their REGISTERED wallet address
//   4. They call this endpoint with their wallet address
//   5. Oracle verifies payment on Keeta chain → paid: true → alerts resume
//
// Note: The same 50 KTA payment also activates Oracle API Starter tier.
// If the subscriber already has a paid Oracle API plan (Starter+), they
// can contact @Elemzir on X to get social alerts lifetime credited manually.

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const raw    = (req.body as Record<string, unknown>)?.wallet;
  const wallet = sanitiseWallet(raw);

  if (!wallet) {
    return res.status(400).json({
      error:   "wallet required",
      example: { wallet: "keeta_abc123..." },
      note:    "Must be the same wallet address you registered with"
    });
  }

  // ── Check subscriber exists ──
  const subscribers = (await kv.get<SocialSubscriber[]>("social:subscribers")) ?? [];
  const subIndex    = subscribers.findIndex(s => s.wallet === wallet);

  if (subIndex === -1) {
    return res.status(404).json({
      error: "Wallet not found in subscriber list",
      note:  "You must register first. Registration coming soon — contact @Elemzir on X to register manually."
    });
  }

  if (subscribers[subIndex].paid) {
    return res.json({
      ok:      true,
      already: true,
      message: "This wallet already has lifetime access. No action needed."
    });
  }

  // ── Verify payment on Keeta chain ──
  const { verified, amount, error } = await verifyPayment(wallet);

  if (error) {
    return res.status(503).json({
      error:  "Payment verification temporarily unavailable",
      detail: error,
      retry:  "Try again in a few minutes. Your alerts and trial count are unaffected."
    });
  }

  if (!verified) {
    return res.status(402).json({
      error:          "No qualifying payment found",
      required:       `${SOCIAL_ALERTS_PRICE_KTA} KTA`,
      oracle_wallet:  getOracleWalletAddress(),
      instructions: [
        `1. Send exactly ${SOCIAL_ALERTS_PRICE_KTA} KTA (or more) to the oracle wallet`,
        `2. Use your registered wallet address as the sender: ${wallet}`,
        `3. Wait for the transaction to confirm (~0.4 seconds on Keeta)`,
        `4. Call this endpoint again`
      ],
      note: `Payment must come FROM ${wallet}. Using a different wallet will not be detected.`
    });
  }

  // ── Activate lifetime access ──
  subscribers[subIndex].paid = true;
  await kv.set("social:subscribers", subscribers);

  return res.json({
    ok:         true,
    message:    `✅ Lifetime access activated. Payment of ${amount.toFixed(1)} KTA verified on Keeta chain.`,
    wallet,
    paid:       true,
    alerts:     "Unlimited — alerts will resume on the next cron cycle (within 15 minutes)",
    bonus:      "Your 50 KTA payment also qualifies for Oracle API Starter tier. Call activate_subscription with your wallet address to activate it."
  });
}
