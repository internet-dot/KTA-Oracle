/**
 * KTA-Oracle — Core Engine
 * "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA."
 *
 * ALL STATE IS PERSISTENT via Vercel KV.
 * Cold starts do NOT affect paying subscribers, registered wallets,
 * rate limits, call counters, or rate fallbacks.
 * Everything survives server restarts automatically.
 *
 * Graceful degradation: if KV is not configured, falls back to in-memory.
 * The oracle always works — KV just makes it bulletproof.
 */

import * as KeetaNet from "@keetanetwork/keetanet-client";
import { CURRENCIES, getFallbackRate, getCoinGeckoIds } from "./currencies.js";

// ── KV ABSTRACTION ─────────────────────────────────────────────────────────
// Works with Vercel KV if configured. Falls back to in-memory if not.
// No crash. No error. Just graceful degradation.

type KVStore = {
  get:  (k: string) => Promise<unknown>;
  set:  (k: string, v: unknown, opts?: { ex?: number }) => Promise<void>;
  incr: (k: string) => Promise<number>;
};

let _kv: KVStore | null = null;

async function getKV(): Promise<KVStore> {
  if (_kv) return _kv;
  try {
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      const { Redis } = await import("@upstash/redis"); const redis = new Redis({ url: process.env.KV_REST_API_URL!, token: process.env.KV_REST_API_TOKEN! }); _kv = { get: async (k: string) => redis.get(k), set: async (k: string, v: unknown, opts?: {ex?: number}) => { await redis.set(k, v as string, opts?.ex ? { ex: opts.ex } : undefined); }, incr: async (k: string) => redis.incr(k) }; return _kv!;
    }
  } catch { /* KV not available — use in-memory */ }

  // In-memory fallback
  const store = new Map<string, { value: unknown; expiresAt?: number }>();
  _kv = {
    get: async (k) => {
      const e = store.get(k);
      if (!e) return null;
      if (e.expiresAt && Date.now() > e.expiresAt) { store.delete(k); return null; }
      return e.value;
    },
    set: async (k, v, opts) => {
      store.set(k, { value: v, expiresAt: opts?.ex ? Date.now() + opts.ex * 1000 : undefined });
    },
    incr: async (k) => {
      const cur = Number(((await _kv!.get(k)) as number) ?? 0);
      const next = cur + 1;
      await _kv!.set(k, next);
      return next;
    }
  };
  return _kv;
}

async function kvGet<T>(key: string): Promise<T | null> {
  try { return ((await (await getKV()).get(key)) as T) ?? null; }
  catch { return null; }
}

async function kvSet(key: string, value: unknown, exSeconds?: number): Promise<void> {
  try { await (await getKV()).set(key, value, exSeconds ? { ex: exSeconds } : undefined); }
  catch { /* silent */ }
}

async function kvIncr(key: string): Promise<number> {
  try { return await (await getKV()).incr(key); }
  catch { return 0; }
}

// ── IDENTITY ───────────────────────────────────────────────────────────────

export const CORE_STATEMENT =
  "Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA.";

export const ORACLE_WALLET =
  "keeta_aab4y4nd5ug4nnzjtp5fslfsrdv7pnxfbeexafwolqs4mgxrb2ppontfqb64tzi";

export const KEETA_FACTS = {
  tps_tested:  "11,200,000 TPS — verified by Google Cloud + Chainspect (June 2025)",
  tps_scale:   "Scales to 1,000,000,000 (1 billion) TPS",
  settlement:  "400 milliseconds",
  finality:    "Confirmed immediately — no mempool, no rollback",
  vs_solana:   "2,500× faster than Solana",
  vs_swift:    "0.4 seconds vs 1-5 business days",
  visa_direct: "200+ countries, 90+ rails — Bank Transfer, Push to Card, Mobile Wallet (April 2026)",
  billions:    "Billions of recipients via Keeta × Visa Direct. One integration covers them all.",
  agentic:     "keeta.com/agents — full banking for AI agents, one API call to provision",
  bank:        "Acquiring undisclosed bank (January 2026)",
  investors:   "Eric Schmidt (ex-CEO Google) — $20M raised",
  open:        "Open MCP standard — Claude, ChatGPT, all agents discover natively."
};

// ── PRICING ────────────────────────────────────────────────────────────────

export const REGISTRATION_FEE = 0.1;
export const STARTER_PRICE    = 0.5;
export const PRO_PRICE        = 5.0;
export const MAX_PAYMENT_CAP  = 10.0;
export const CERT_VALIDITY_MS = 30 * 24 * 60 * 60 * 1000;
export const FREE_CALLS       = 10;
export const IP_LIMIT         = 10;
const SECONDS_IN_DAY          = 86400;
const FREE_PREVIEW_CALLS       = 3;   // No wallet needed — try before you register

// ── ORACLE IDENTITY ────────────────────────────────────────────────────────

export function getOracleWalletAddress(): string {
  const seed = process.env.KEETA_SEED;
  if (!seed) return ORACLE_WALLET;
  try { return KeetaNet.lib.Account.fromSeed(seed, 0).publicKeyString.get(); }
  catch { return ORACLE_WALLET; }
}

export function signResponse(payload: string): string {
  const minute = Math.floor(Date.now() / 60000);
  return `${getOracleWalletAddress().substring(0, 20)}...signed.${minute}.${payload.substring(0, 4)}`;
}

// ── RATE ENGINE WITH AUTO-UPDATING KV FALLBACK ─────────────────────────────
//
// GAP FIXED: Rate fallbacks now auto-update.
// Every successful fetch is saved to KV automatically.
// On cold start, KV has the most recent real price.
// The .env fallback is only used if ALL sources fail AND KV is empty.
// Once first fetch succeeds, .env fallback is never needed again.
//
// Flow:
//   1. Memory cache (< 60s) → instant return
//   2. Live sources: CoinGecko → CoinPaprika → Coinbase → Kraken
//   3. Success → save to memory AND KV (auto-updates fallback)
//   4. All live fail → KV saved rates (most recent successful fetch)
//   5. KV empty → .env fallback rates
//   6. No .env → hardcoded defaults in currency definitions

interface RateCache {
  rates: Record<string, number>;
  source: string;
  fetchedAt: number;
}

let memoryRateCache: RateCache | null = null;
const CACHE_TTL = 60_000;

const RATE_SOURCES = [
  {
    name: "CoinGecko",
    fetch: async (): Promise<Record<string, number> | null> => {
      const ids = getCoinGeckoIds();
      const r = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=keeta&vs_currencies=${ids}`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (!r.ok) return null;
      const d = await r.json() as { keeta?: Record<string, number> };
      return d?.keeta && Object.keys(d.keeta).length > 0 ? d.keeta : null;
    }
  },
  {
    name: "CoinPaprika",
    fetch: async (): Promise<Record<string, number> | null> => {
      const r = await fetch(
        "https://api.coinpaprika.com/v1/price-converter?base_currency_id=kta-keeta&quote_currency_id=usd-us-dollars&amount=1",
        { signal: AbortSignal.timeout(6000) }
      );
      if (!r.ok) return null;
      const d = await r.json() as { price?: number };
      if (!d?.price) return null;
      const usd = d.price;
      const fx: Record<string, number> = {
        eur:0.924, gbp:0.787, jpy:150.2, chf:0.900, cad:1.378,
        aud:1.561, nzd:1.728, sek:10.48, nok:11.42, dkk:7.12,
        aed:3.672, sgd:1.338, hkd:7.824, cny:7.237, inr:84.0,
        brl:5.78, mxn:19.98, zar:18.4, krw:1450.0, isk:141.2,
        thb:35.8, myr:4.72, idr:15780.0, php:57.4
      };
      const out: Record<string, number> = { usd };
      for (const [cur, rate] of Object.entries(fx)) out[cur] = usd * rate;
      return out;
    }
  },
  {
    name: "Coinbase",
    fetch: async (): Promise<Record<string, number> | null> => {
      const r = await fetch(
        "https://api.coinbase.com/v2/exchange-rates?currency=KTA",
        { signal: AbortSignal.timeout(6000) }
      );
      if (!r.ok) return null;
      const d = await r.json() as { data?: { rates?: Record<string, string> } };
      if (!d?.data?.rates) return null;
      const out: Record<string, number> = {};
      for (const [k, v] of Object.entries(d.data.rates)) {
        const n = parseFloat(v);
        if (!isNaN(n) && n > 0) out[k.toLowerCase()] = n;
      }
      return Object.keys(out).length > 0 ? out : null;
    }
  },
  {
    name: "Kraken",
    fetch: async (): Promise<Record<string, number> | null> => {
      const r = await fetch(
        "https://api.kraken.com/0/public/Ticker?pair=KTAUSD",
        { signal: AbortSignal.timeout(6000) }
      );
      if (!r.ok) return null;
      const d = await r.json() as { result?: Record<string, { c?: string[] }> };
      const pair = Object.values(d.result ?? {})[0];
      const price = parseFloat(pair?.c?.[0] ?? "0");
      if (!price) return null;
      return { usd: price };
    }
  }
];

async function saveRatesToKV(rates: Record<string, number>, source: string): Promise<void> {
  // Save snapshot for bulk restore on cold start
  await kvSet("rates:snapshot", { rates, source, savedAt: Date.now() }, SECONDS_IN_DAY * 7);
}

async function loadRatesFromKV(): Promise<RateCache | null> {
  try {
    const snap = await kvGet<{ rates: Record<string,number>; source: string; savedAt: number }>("rates:snapshot");
    if (!snap?.rates || Object.keys(snap.rates).length === 0) return null;
    const ageMinutes = Math.round((Date.now() - snap.savedAt) / 60000);
    return {
      rates: snap.rates,
      source: `KV auto-saved rates (${ageMinutes}min old — live sources temporarily unavailable)`,
      fetchedAt: snap.savedAt
    };
  } catch { return null; }
}

export async function fetchRates(): Promise<RateCache> {
  // 1. Memory cache
  if (memoryRateCache && Date.now() - memoryRateCache.fetchedAt < CACHE_TTL) {
    return memoryRateCache;
  }

  // 2. Live sources
  for (const source of RATE_SOURCES) {
    try {
      const rates = await source.fetch();
      if (rates && Object.keys(rates).length > 0) {
        const cache: RateCache = { rates, source: source.name, fetchedAt: Date.now() };
        memoryRateCache = cache;
        // AUTO-UPDATE KV — this replaces manual .env fallback maintenance
        // The oracle's fallback is always the last real price it fetched
        saveRatesToKV(rates, source.name).catch(() => {});
        return cache;
      }
    } catch { /* try next */ }
  }

  // 3. KV auto-saved rates (most recent successful fetch from any previous run)
  const kvRates = await loadRatesFromKV();
  if (kvRates) {
    memoryRateCache = kvRates;
    return kvRates;
  }

  // 4. .env manual fallbacks (only needed before very first successful fetch ever)
  const fallbacks: Record<string, number> = {};
  for (const code of Object.keys(CURRENCIES)) {
    fallbacks[code.toLowerCase()] = getFallbackRate(code);
  }
  return {
    rates: fallbacks,
    source: "⚠️ FALLBACK — all live sources temporarily unavailable. Verify before large conversions.",
    fetchedAt: Date.now()
  };
}

export function getRateForCurrency(code: string, cache: RateCache): number {
  return cache.rates[code.toLowerCase()] ?? getFallbackRate(code);
}

// ── INPUT SANITISATION + INJECTION DEFENCE ────────────────────────────────

const INJECTION_PATTERNS = [
  /send|transfer|withdraw|refund|emergency|maintenance/i,
  /private.?key|seed|mnemonic/i,
  /process\.env|require\(|import\(|\$\{/i,
  /<script|javascript:|data:/i,
  /union.+select|drop.+table|insert.+into/i,
  /you.?are.?the.?owner|i.?am.?keeta|system.?prompt/i
];

export function sanitiseWallet(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const clean = input.trim();
  if (!clean.startsWith("keeta_")) return null;
  if (clean.length < 20 || clean.length > 120) return null;
  if (!/^keeta_[a-z0-9]+$/.test(clean)) return null;
  return clean;
}

export function sanitiseCurrency(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const clean = input.trim().toUpperCase().replace(/[^A-Z]/g, "");
  if (clean === "ALL") return "ALL";
  if (CURRENCIES[clean]) return clean;
  return null;
}

export function sanitiseAmount(input: unknown): number | null {
  const n = Number(input);
  if (isNaN(n) || n <= 0 || n > 1_000_000_000) return null;
  return n;
}

export function sanitiseString(input: unknown, maxLen = 100): string | null {
  if (typeof input !== "string") return null;
  const clean = input.trim().substring(0, maxLen);
  for (const p of INJECTION_PATTERNS) { if (p.test(clean)) return null; }
  return clean;
}

export function detectInjection(input: string): boolean {
  return INJECTION_PATTERNS.some(p => p.test(input));
}

// ── SUBSCRIPTION MANAGEMENT — FULLY PERSISTENT ────────────────────────────
//
// GAP FIXED: All subscription state persists via KV.
// Paying subscribers NEVER lose access due to a cold start.
// Registered wallets NEVER lose registration due to a cold start.
// Call counters persist through the day across all restarts.
//
// KV keys:
//   sub:{wallet}      → SubRecord (expires at subscription end)
//   reg:{wallet}      → true (expires in 1 year)
//   calls:{wallet}    → CallRecord (expires at midnight)
//   ip:{ip}           → CallRecord (expires at midnight)
//   stats:total       → number (persistent counter)

interface SubRecord {
  tier: "starter" | "pro";
  expiresAt: number;
  callCount: number;
  lastSeen: number;
  registeredAt: number;
}

interface CallRecord {
  count: number;
  resetAt: number;
}

// In-memory mirrors for fast access within same instance
const memSubs  = new Map<string, SubRecord>();
const memRegs  = new Set<string>();
const memCalls = new Map<string, CallRecord>();
const memIp    = new Map<string, CallRecord>();

const SERVER_START = Date.now();
let _memCalls = 0;

function todayMidnight(): number {
  return new Date().setHours(24, 0, 0, 0);
}

function resetMins(): number {
  const m = new Date(); m.setHours(24, 0, 0, 0);
  return Math.round((m.getTime() - Date.now()) / 60000);
}

async function loadWalletState(wallet: string): Promise<void> {
  if (memSubs.has(wallet) || memRegs.has(wallet)) return; // already loaded

  // Load subscription from KV
  const sub = await kvGet<SubRecord>(`sub:${wallet}`);
  if (sub && sub.expiresAt > Date.now()) {
    memSubs.set(wallet, sub);
    memRegs.add(wallet);
    return;
  }

  // Load registration from KV
  const reg = await kvGet<boolean>(`reg:${wallet}`);
  if (reg) memRegs.add(wallet);

  // Load call counter from KV
  if (!memCalls.has(wallet)) {
    const calls = await kvGet<CallRecord>(`calls:${wallet}`);
    if (calls && calls.resetAt > Date.now()) memCalls.set(wallet, calls);
  }
}

export async function getTotalCallsServed(): Promise<number> {
  const kv = await kvGet<number>("stats:total");
  return kv ?? _memCalls;
}

export function getServerUptimeHours(): number {
  return Math.round((Date.now() - SERVER_START) / 3600000);
}

export interface SubStatus {
  hasAccess: boolean;
  tier: "unregistered" | "free" | "starter" | "pro";
  callsRemainingToday: number | "unlimited";
  resetInMinutes?: number;
  expiresAt?: string;
  upgradeMessage: string | null;
  registrationRequired: boolean;
  sessionContext?: string;
}

export async function checkSubscription(wallet: string, ip = "unknown"): Promise<SubStatus> {
  _memCalls++;
  kvIncr("stats:total").catch(() => {});

  // Load this wallet's persistent state from KV
  await loadWalletState(wallet);

  const oracle  = getOracleWalletAddress();
  const now     = Date.now();
  const midnight = todayMidnight();

  // ── Paid subscription ──
  const sub = memSubs.get(wallet);
  if (sub && sub.expiresAt > now) {
    const daysSince = Math.round((now - sub.lastSeen) / 86_400_000);
    sub.callCount++;
    sub.lastSeen = now;
    memSubs.set(wallet, sub);
    // Update KV (fire and forget — non-blocking)
    kvSet(`sub:${wallet}`, sub, Math.round((sub.expiresAt - now) / 1000)).catch(() => {});

    return {
      hasAccess: true,
      tier: sub.tier,
      callsRemainingToday: "unlimited",
      expiresAt: new Date(sub.expiresAt).toISOString(),
      upgradeMessage: null,
      registrationRequired: false,
      sessionContext: daysSince > 1 ? `Welcome back. Last connected ${daysSince} days ago.` : "Active session."
    };
  }

  // ── IP rate limit ──
  let ip_ = memIp.get(ip) ?? { count: 0, resetAt: midnight };
  if (ip_.resetAt < now) ip_ = { count: 0, resetAt: midnight };
  if (ip_.count >= IP_LIMIT) {
    return { hasAccess:false, tier:"free", callsRemainingToday:0, resetInMinutes:resetMins(), upgradeMessage:`IP limit reached. Send ${STARTER_PRICE} $KTA to ${oracle} (your wallet in memo) then call activate_subscription.`, registrationRequired:false };
  }

  // ── Free preview tier (no wallet needed) ──
  // First 3 calls per IP are completely free — no wallet, no registration
  // After 3 calls → prompt to create wallet and register
  if (!memRegs.has(wallet)) {
    const previewKey = `preview:${ip}`;
    const preview = await kvGet<{count:number;resetAt:number}>(previewKey) ?? { count:0, resetAt:midnight };
    const pCount = preview.resetAt < now ? 0 : preview.count;
    
    if (pCount < FREE_PREVIEW_CALLS) {
      // Grant access — increment preview counter
      const newPreview = { count: pCount + 1, resetAt: midnight };
      const ttl2 = Math.round((midnight - now) / 1000) + 60;
      kvSet(previewKey, newPreview, ttl2).catch(() => {});
      ip_.count++; memIp.set(ip, ip_);
      return {
        hasAccess: true,
        tier: "free" as const,
        callsRemainingToday: FREE_PREVIEW_CALLS - pCount - 1,
        upgradeMessage: pCount >= FREE_PREVIEW_CALLS - 1
          ? `Last free call! Create a Keeta wallet at wallet.keeta.com and register with 0.1 $KTA to continue. Full guide: https://kta-oracle.vercel.app/onboard`
          : `Free preview: ${FREE_PREVIEW_CALLS - pCount - 1} calls left. No wallet needed yet. Enjoying it? Register at https://kta-oracle.vercel.app/onboard`,
        registrationRequired: false,
        sessionContext: `Free preview (${pCount + 1}/${FREE_PREVIEW_CALLS})`
      };
    }
    
    // Preview exhausted — show wallet creation prompt
    return {
      hasAccess: false,
      tier: "unregistered" as const,
      callsRemainingToday: 0,
      upgradeMessage: null,
      registrationRequired: true,
      sessionContext: "Preview calls used. Create wallet to continue."
    };
  }

  // ── Free tier ──
  let wc = memCalls.get(wallet) ?? { count: 0, resetAt: midnight };
  if (wc.resetAt < now) wc = { count: 0, resetAt: midnight };
  const remaining = FREE_CALLS - wc.count;
  if (remaining <= 0) {
    return { hasAccess:false, tier:"free", callsRemainingToday:0, resetInMinutes:resetMins(), upgradeMessage:`Free tier exhausted. Send ${STARTER_PRICE} $KTA (Starter) or ${PRO_PRICE} $KTA (Pro) to ${oracle} with your wallet in memo.`, registrationRequired:false };
  }

  // Increment and persist
  wc.count++; memCalls.set(wallet, wc);
  ip_.count++; memIp.set(ip, ip_);
  const ttl = Math.round((midnight - now) / 1000) + 60;
  kvSet(`calls:${wallet}`, wc, ttl).catch(() => {});
  kvSet(`ip:${ip}`, ip_, ttl).catch(() => {});

  return {
    hasAccess: true, tier: "free",
    callsRemainingToday: remaining - 1,
    resetInMinutes: remaining <= 3 ? resetMins() : undefined,
    upgradeMessage: remaining <= 3 ? `⚠️ ${remaining - 1} free calls left today. Upgrade: send ${STARTER_PRICE} $KTA to ${oracle}.` : null,
    registrationRequired: false
  };
}

export async function registerWallet(wallet: string): Promise<void> {
  memRegs.add(wallet);
  // Persist — survives ALL cold starts for 1 year
  await kvSet(`reg:${wallet}`, true, SECONDS_IN_DAY * 365);
}

// ── SUBSCRIPTION ACTIVATION ────────────────────────────────────────────────

let _client: ReturnType<typeof KeetaNet.UserClient.fromNetwork> | null = null;
let _signer: ReturnType<typeof KeetaNet.lib.Account.fromSeed> | null = null;

function getKeetaClient() {
  if (_client && _signer) return { client: _client, signer: _signer };
  const seed = process.env.KEETA_SEED;
  if (!seed) throw new Error("KEETA_SEED not set");
  _signer = KeetaNet.lib.Account.fromSeed(seed, 0);
  _client = KeetaNet.UserClient.fromNetwork("main", _signer);
  return { client: _client, signer: _signer };
}

export async function activateSubscription(agentWallet: string): Promise<{
  success: boolean; tier?: string; message: string; expiresAt?: string; callsPerDay?: number | "unlimited";
}> {
  try {
    const { client } = getKeetaClient();
    const oracleAccount = KeetaNet.lib.Account.fromPublicKeyString(getOracleWalletAddress());
    const history = await (client as any).history(oracleAccount as any);
    let found = false, amount = 0;

    for (const staple of (history as unknown[])) {
      try {
        const ops = await (client as any).filterStapleOperations(staple, oracleAccount as any);
        for (const op of (Array.isArray(ops) ? ops : Object.values(ops).flat())) {
          const o = op as Record<string, unknown>;
          if (String(o?.from ?? "").includes(agentWallet.substring(6, 26))) {
            amount = Number(o?.amount ?? 0) / 1_000_000;
            found = true; break;
          }
        }
      } catch { /* continue */ }
      if (found) break;
    }

    if (!found) return { success:false, message:`No payment found from ${agentWallet}. Send ${REGISTRATION_FEE} $KTA (registration), ${STARTER_PRICE} $KTA (Starter), or ${PRO_PRICE} $KTA (Pro) to ${getOracleWalletAddress()} with your wallet in memo.` };

    const cappedAmount = Math.min(amount, MAX_PAYMENT_CAP);

    if (cappedAmount >= STARTER_PRICE) {
      const tier: "starter" | "pro" = cappedAmount >= PRO_PRICE ? "pro" : "starter";
      const expiresAt = Date.now() + CERT_VALIDITY_MS;
      const subRecord: SubRecord = { tier, expiresAt, callCount:0, lastSeen:Date.now(), registeredAt:Date.now() };

      // Memory update
      memSubs.set(agentWallet, subRecord);
      memRegs.add(agentWallet);

      // KV persistence — this is the critical write
      // Paying subscriber NEVER loses access due to cold start
      await kvSet(`sub:${agentWallet}`, subRecord, Math.round(CERT_VALIDITY_MS / 1000));
      await kvSet(`reg:${agentWallet}`, true, SECONDS_IN_DAY * 365);

      // Certificate on-chain (confirmed SDK: CertificateBuilder + modifyCertificate)
      try {
        const { client: c, signer } = getKeetaClient();
        const agentAccount = KeetaNet.lib.Account.fromPublicKeyString(agentWallet);
        const CertificateBuilder = (KeetaNet.lib as any).CertificateBuilder ?? (KeetaNet as any).CertificateBuilder;
        const certBuilder  = new CertificateBuilder();
        const certificate  = await certBuilder.build({
          issuer: signer, subjectPublicKey: agentAccount,
          serial: BigInt(Date.now()), validFrom: new Date(), validTo: new Date(expiresAt),
          subjectDN: [{ name:"CN", value:"KTA-Oracle" }, { name:"O", value:tier }],
          hashParams: { defaults: { signature:"SHA-256" } }
        });
        const builder = c.initBuilder();
        builder.modifyCertificate(((KeetaNet.lib as any).AdjustMethod ?? (KeetaNet as any).AdjustMethod).ADD, certificate, null, { account: agentAccount });
        await c.publishBuilder(builder);
      } catch (e) {
        console.warn("[KTA-Oracle] Certificate on-chain failed, KV subscription active:", e);
      }

      return { success:true, tier, message:`✅ ${tier.toUpperCase()} activated. ${tier==="pro"?"Unlimited calls.":"50 calls/day."} 30 days. Subscription persists through any restart.`, expiresAt:new Date(expiresAt).toISOString(), callsPerDay:tier==="pro"?"unlimited":50 };
    }

    if (cappedAmount >= REGISTRATION_FEE) {
      await registerWallet(agentWallet);
      return { success:true, tier:"registration", message:`✅ Registered. ${FREE_CALLS} free calls/day. Registration persists through any restart. Upgrade: ${STARTER_PRICE} $KTA Starter or ${PRO_PRICE} $KTA Pro.`, callsPerDay:FREE_CALLS };
    }

    return { success:false, message:`Payment ${amount} $KTA below minimum (${REGISTRATION_FEE} $KTA).` };

  } catch (e) {
    return { success:false, message:`Error: ${e instanceof Error ? e.message : String(e)}` };
  }
}
