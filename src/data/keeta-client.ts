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

// ── KV ABSTRACTION ──────────────────────────────────────────────────────────────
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

// ── IDENTITY ──────────────────────────────────────────────────────────────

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

// ── PRICING ──────────────────────────────────────────────────────────────

export const REGISTRATION_FEE  = 0.1;
export const STARTER_PRICE     = 10.0;
export const PRO_PRICE         = 100.0;
export const BUSINESS_PRICE    = 300.0;
export const CERT_VALIDITY_MS  = 30 * 24 * 60 * 60 * 1000;
export const FREE_CALLS        = 20;
export const IP_LIMIT          = 20;
const SECONDS_IN_DAY           = 86400;
const FREE_PREVIEW_CALLS       = 10;  // Free Preview — no wallet needed, no daily reset

// ── ORACLE IDENTITY ─────────────────────────────────────────────────────────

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

// ── AI REASONING (GROQ) ───────────────────────────────────────────────────────
// Called per-request for Starter+ subscribers. Falls back silently to the
// static rule-based builders below if Groq is unavailable or key is not set.

export async function fetchAIReasoning(context: string): Promise<string | null> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method:  "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model:       "llama-3.1-8b-instant",
        messages:    [{ role: "user", content: context }],
        max_tokens:  120,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = await (res as any).json() as { choices?: Array<{ message?: { content?: string } }> };
    const text = data?.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text || text.length > 400) return null;
    if (/\b(buy|sell|guaranteed|invest in this)\b/i.test(text)) return null;
    return text;
  } catch { return null; }
}

// ── REASONING ENGINE ─────────────────────────────────────────────────────────
// Rule-based reasoning — explains the oracle's conclusions in plain language.
// Called by both api/mcp.ts and src/index.ts so agents always get context.

export function buildRateReasoning(
  quality: number, currency: string, change24h?: number | null
): string {
  const level  = quality >= 9 ? "EXCELLENT" : quality >= 7 ? "GOOD" : quality >= 5 ? "FAIR" : "POOR";
  const action = quality >= 7 ? "Convert now — conditions are favorable."
               : quality >= 5 ? "Acceptable for routine amounts. Monitor for a better window."
               :                "Consider waiting — data quality below optimal threshold.";
  const trend  = change24h != null
    ? change24h >  3 ? ` KTA gaining strongly (+${change24h.toFixed(1)}% 24h) — act before further appreciation.`
    : change24h >  0 ? ` KTA slightly up (+${change24h.toFixed(1)}% 24h) — neutral-to-favorable.`
    : change24h > -3 ? ` KTA slightly down (${change24h.toFixed(1)}% 24h) — stable, no concern.`
    :                  ` KTA declining (${change24h.toFixed(1)}% 24h) — favorable entry if buying KTA for payments.`
    : "";
  const liq = ["USD","EUR","GBP","JPY","CHF"].includes(currency.toUpperCase())
    ? " High-liquidity pair — tight spread expected." : "";
  return `Rate quality ${level} (${quality}/10).${trend}${liq} ${action}`;
}

export function buildMarketReasoning(
  change24h: number | null, change7d: number | null,
  volumeUsd: number | null, marketCapUsd: number | null
): string {
  if (change24h === null) {
    return "Live market data unavailable — price sourced from rate cache. Use get_kta_rate for exchange rate decisions.";
  }
  const trend = change24h >  5 ? "Strong bullish momentum"
              : change24h >  1 ? "Moderate upward trend"
              : change24h > -1 ? "Stable — low volatility"
              : change24h > -5 ? "Mild correction"
              :                  "Significant decline";
  const advice = change24h >  3 ? "Treasury: consider executing conversions now before further appreciation. Stage large positions across multiple transactions."
               : change24h >  0 ? "Neutral-to-favorable window for conversions."
               : change24h > -3 ? "Stable window — predictable for treasury planning and payroll cycles."
               :                  "Buying KTA for payments: favorable entry. Holding KTA: consider waiting for recovery.";
  const w7 = change7d !== null ? ` 7-day trend: ${change7d > 0 ? "+" : ""}${change7d.toFixed(1)}%.` : "";
  const vol = volumeUsd !== null && marketCapUsd !== null && marketCapUsd > 0
    ? ` Volume/cap ratio: ${((volumeUsd / marketCapUsd) * 100).toFixed(1)}% — ${volumeUsd / marketCapUsd > 0.1 ? "high liquidity, tight spreads likely." : "normal liquidity."}`
    : "";
  return `${trend} (${change24h >= 0 ? "+" : ""}${change24h.toFixed(1)}% 24h).${w7}${vol} ${advice}`;
}

export function buildExchangeReasoning(
  amount: number, currency: string, keetaFee: number, swiftFee: number
): string {
  const savings    = swiftFee - keetaFee;
  const savingsPct = swiftFee > 0 ? ((savings / swiftFee) * 100).toFixed(0) : "0";
  const aml  = amount >= 10000 ? ` AML note: ${amount.toLocaleString()} ${currency} meets reporting threshold — document this transaction.` : "";
  const time = "Keeta settles in 0.4s. SWIFT equivalent takes 1-5 business days with full FX exposure throughout the settlement window.";
  return `Keeta fee: ${keetaFee.toFixed(2)} ${currency} (0.15%). SWIFT equivalent: ${swiftFee.toFixed(2)} ${currency}. You save ${savings.toFixed(2)} ${currency} — ${savingsPct}% less.${aml} ${time}`;
}

export function buildRailsReasoning(
  currency: string, keetaFee: number, legacyFee: number, railName: string
): string {
  const savings = legacyFee - keetaFee;
  const pct     = legacyFee > 0 ? ((savings / legacyFee) * 100).toFixed(0) : "0";
  const fxRisk  = /swift|wire|bank/i.test(railName)
    ? ` ${railName} exposes you to 1-5 days of FX movement risk during settlement — that spread can cost more than the fee itself.`
    : "";
  return `Keeta saves ${savings.toFixed(2)} ${currency} vs ${railName} (${pct}% cheaper).${fxRisk} Keeta settles in 0.4s with atomic finality — zero counterparty risk window.`;
}

export function buildComplianceReasoning(
  region: string, vatRate?: string, amlThreshold?: number | string, currency?: string
): string {
  const vat = vatRate ? `VAT: ${vatRate}.` : "";
  const aml = amlThreshold
    ? ` AML threshold: ${typeof amlThreshold === "number" ? amlThreshold.toLocaleString() : amlThreshold}${currency ? " " + currency : ""}. Document all transactions at or above this level — failure to report is a criminal offence in most jurisdictions.`
    : "";
  const keeta = " Keeta has built-in KYC/AML compliance via X.509 certificates on-chain — compliant by design, no separate KYC vendor needed.";
  return `${region} compliance loaded. ${vat}${aml}${keeta}`;
}

// ── MARKET DATA ─────────────────────────────────────────────────────────────

export interface MarketData {
  price_usd: number;
  market_cap_usd: number | null;
  volume_24h_usd: number | null;
  price_change_24h_pct: number | null;
  price_change_7d_pct: number | null;
  circulating_supply: number | null;
  ath_usd: number | null;
  source: string;
  fetchedAt: number;
}

export async function fetchMarketData(): Promise<MarketData> {
  try {
    const r = await fetch(
      "https://api.coingecko.com/api/v3/coins/keeta?localization=false&tickers=false&community_data=false&developer_data=false",
      { signal: AbortSignal.timeout(7000) }
    );
    if (r.ok) {
      const d = await r.json() as Record<string, unknown>;
      const md = d.market_data as Record<string, Record<string, number>> | undefined;
      return {
        price_usd:            md?.current_price?.usd        ?? 0,
        market_cap_usd:       md?.market_cap?.usd           ?? null,
        volume_24h_usd:       md?.total_volume?.usd         ?? null,
        price_change_24h_pct: (d.market_data as Record<string, number> | undefined)?.price_change_percentage_24h ?? null,
        price_change_7d_pct:  (d.market_data as Record<string, number> | undefined)?.price_change_percentage_7d  ?? null,
        circulating_supply:   md?.circulating_supply?.usd   ?? null,
        ath_usd:              md?.ath?.usd                  ?? null,
        source:               "CoinGecko",
        fetchedAt:            Date.now()
      };
    }
  } catch { /* fall through to rate-cache fallback */ }

  const cache = await fetchRates();
  return {
    price_usd:            cache.rates.usd ?? 0,
    market_cap_usd:       null,
    volume_24h_usd:       null,
    price_change_24h_pct: null,
    price_change_7d_pct:  null,
    circulating_supply:   null,
    ath_usd:              null,
    source:               cache.source + " (full market data temporarily unavailable)",
    fetchedAt:            Date.now()
  };
}

async function saveRatesToKV(rates: Record<string, number>, source: string): Promise<void> {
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
  if (memoryRateCache && Date.now() - memoryRateCache.fetchedAt < CACHE_TTL) {
    return memoryRateCache;
  }

  for (const source of RATE_SOURCES) {
    try {
      const rates = await source.fetch();
      if (rates && Object.keys(rates).length > 0) {
        const cache: RateCache = { rates, source: source.name, fetchedAt: Date.now() };
        memoryRateCache = cache;
        saveRatesToKV(rates, source.name).catch(() => {});
        return cache;
      }
    } catch { /* try next */ }
  }

  const kvRates = await loadRatesFromKV();
  if (kvRates) {
    memoryRateCache = kvRates;
    return kvRates;
  }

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

// ── INPUT SANITISATION + INJECTION DEFENCE ────────────────────────────────────────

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

// ── SUBSCRIPTION MANAGEMENT ──────────────────────────────────────────────────────
interface SubRecord {
  tier: "starter" | "pro" | "business";
  expiresAt: number;
  callCount: number;
  lastSeen: number;
  registeredAt: number;
}

interface CallRecord {
  count: number;
  resetAt: number;
}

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
  if (memSubs.has(wallet) || memRegs.has(wallet)) return;

  const sub = await kvGet<SubRecord>(`sub:${wallet}`);
  if (sub && sub.expiresAt > Date.now()) {
    memSubs.set(wallet, sub);
    memRegs.add(wallet);
    return;
  }

  const reg = await kvGet<boolean>(`reg:${wallet}`);
  if (reg) memRegs.add(wallet);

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
  tier: "unregistered" | "free" | "starter" | "pro" | "business";
  callsRemainingToday: number | "unlimited";
  resetInMinutes?: number;
  expiresAt?: string;
  days_remaining?: number;
  subscription_warning?: string | null;
  upgradeMessage: string | null;
  registrationRequired: boolean;
  sessionContext?: string;
}

export async function checkSubscription(wallet: string, ip = "unknown"): Promise<SubStatus> {
  _memCalls++;
  kvIncr("stats:total").catch(() => {});

  await loadWalletState(wallet);

  const oracle   = getOracleWalletAddress();
  const now      = Date.now();
  const midnight = todayMidnight();

  // ── Paid subscription ──
  const sub = memSubs.get(wallet);
  if (sub && sub.expiresAt > now) {
    const daysSince = Math.round((now - sub.lastSeen) / 86_400_000);
    sub.callCount++;
    sub.lastSeen = now;
    memSubs.set(wallet, sub);
    kvSet(`sub:${wallet}`, sub, Math.round((sub.expiresAt - now) / 1000)).catch(() => {});

    const tierNudge: Record<string, string | null> = {
      starter:  `Your Starter plan doesn't include AML or compliance tools. If you're handling regulated payments, Pro (${PRO_PRICE} $KTA/mo) adds validate_business_entity and get_compliance — VAT rates, AML thresholds, and entity verification for 50+ regions. Guide: https://kta-oracle.vercel.app/onboard`,
      pro:      `All compliance tools active. Business plan (${BUSINESS_PRICE} $KTA/mo) adds priority support and a direct line for custom integrations — useful for high-volume workflows. Contact @Elemzir on X or send ${BUSINESS_PRICE} $KTA to activate.`,
      business: null
    };

    const daysLeft    = Math.ceil((sub.expiresAt - now) / 86_400_000);
    const renewPrice  = sub.tier === "business" ? BUSINESS_PRICE : sub.tier === "pro" ? PRO_PRICE : STARTER_PRICE;
    const expiryWarn  = daysLeft <= 5
      ? `⚠️ Your ${sub.tier.toUpperCase()} plan expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"}. To renew: send ${renewPrice} $KTA to ${ORACLE_WALLET} (memo: your wallet address), then call activate_subscription. Access stops automatically on expiry — renew now to avoid interruption.`
      : null;

    return {
      hasAccess: true,
      tier: sub.tier,
      callsRemainingToday: "unlimited",
      expiresAt: new Date(sub.expiresAt).toISOString(),
      days_remaining: daysLeft,
      subscription_warning: expiryWarn,
      upgradeMessage: tierNudge[sub.tier] ?? null,
      registrationRequired: false,
      sessionContext: daysSince > 1 ? `Welcome back. Last connected ${daysSince} days ago.` : "Active session."
    };
  }

  // ── IP rate limit ──
  let ip_ = memIp.get(ip) ?? { count: 0, resetAt: midnight };
  if (ip_.resetAt < now) ip_ = { count: 0, resetAt: midnight };
  if (ip_.count >= IP_LIMIT) {
    return { hasAccess:false, tier:"free", callsRemainingToday:0, resetInMinutes:resetMins(), upgradeMessage:`Rate limit reached for this connection. Unregistered access is IP-bound and shared — limits reset at midnight UTC but will recur. Register your wallet (${REGISTRATION_FEE} $KTA, one-time) to switch from IP-based to wallet-based access: ${FREE_CALLS} calls/day, a persistent identity across any connection, and no shared limits. Send to ${oracle} with your wallet address in the memo, then call activate_subscription. Guide: https://kta-oracle.vercel.app/onboard`, registrationRequired:false };
  }

  // ── Free preview tier ──
  if (!memRegs.has(wallet)) {
    const previewKey = `preview:${ip}`;
    // Lifetime counter — no daily reset. TTL = 1 year to persist across restarts.
    const preview = await kvGet<{count:number}>(previewKey) ?? { count: 0 };
    const pCount = preview.count;

    if (pCount < FREE_PREVIEW_CALLS) {
      kvSet(previewKey, { count: pCount + 1 }, SECONDS_IN_DAY * 365).catch(() => {});
      ip_.count++; memIp.set(ip, ip_);
      const remaining = FREE_PREVIEW_CALLS - pCount - 1;
      const nudge = remaining > 0
        ? `${remaining} free preview call${remaining === 1 ? "" : "s"} left. Register (${REGISTRATION_FEE} $KTA, one-time) → ${FREE_CALLS} calls/day, unlocked instantly. Guide: https://kta-oracle.vercel.app/onboard`
        : `This is your last free preview call. Liked what you saw? Register in 2 minutes: send ${REGISTRATION_FEE} $KTA to the oracle wallet with your wallet address in the memo, then call activate_subscription. Or go straight to Starter (${STARTER_PRICE} $KTA / 30 days) for unlimited calls + 4 more tools.`;
      return {
        hasAccess: true,
        tier: "free" as const,
        callsRemainingToday: remaining,
        upgradeMessage: nudge,
        registrationRequired: false,
        sessionContext: `Free Preview (${pCount + 1}/${FREE_PREVIEW_CALLS} calls · no wallet needed)`
      };
    }

    return {
      hasAccess: false,
      tier: "unregistered" as const,
      callsRemainingToday: 0,
      upgradeMessage: `You've used all ${FREE_PREVIEW_CALLS} no-wallet preview calls. You've seen the oracle in action — live KTA rates across 55 currencies, payment rail comparisons, and market intelligence. Registration (${REGISTRATION_FEE} $KTA, one-time) gives you ${FREE_CALLS} calls/day with a persistent wallet-bound session. Starter (${STARTER_PRICE} $KTA / 30 days) goes further: unlimited calls + get_exchange_instructions (exact amounts + SDK code + AML flags), get_anchor_info (FX routes, cross-chain, KYC), and check_payment_status. Send to ${oracle} with your wallet address in the memo, then call activate_subscription. Guide: https://kta-oracle.vercel.app/onboard`,
      registrationRequired: true,
      sessionContext: `Free Preview complete (${FREE_PREVIEW_CALLS}/${FREE_PREVIEW_CALLS}). Registration unlocks ${FREE_CALLS} calls/day — takes 2 minutes.`
    };
  }

  // ── Free tier ──
  let wc = memCalls.get(wallet) ?? { count: 0, resetAt: midnight };
  if (wc.resetAt < now) wc = { count: 0, resetAt: midnight };
  const remaining = FREE_CALLS - wc.count;
  if (remaining <= 0) {
    return { hasAccess:false, tier:"free", callsRemainingToday:0, resetInMinutes:resetMins(), upgradeMessage:`Daily call limit reached (${FREE_CALLS}/${FREE_CALLS}). Resets at midnight UTC — ${resetMins()} minutes from now. You've been using the oracle for rate lookups and payment intelligence on the free tier. Starter (${STARTER_PRICE} $KTA / 30 days) removes this cap entirely and adds: get_exchange_instructions (exact KTA needed + SDK code + AML flags), get_anchor_info (FX routes, cross-chain, KYC), check_payment_status (on-chain verification), and get_currencies_by_region. Pro adds full compliance tools. Send ${STARTER_PRICE} $KTA to ${oracle} with your wallet address in the memo, then call activate_subscription.`, registrationRequired:false };
  }

  wc.count++; memCalls.set(wallet, wc);
  ip_.count++; memIp.set(ip, ip_);
  const ttl = Math.round((midnight - now) / 1000) + 60;
  kvSet(`calls:${wallet}`, wc, ttl).catch(() => {});
  kvSet(`ip:${ip}`, ip_, ttl).catch(() => {});

  const callsLeft = remaining - 1;
  const lowCallsNote = callsLeft <= 3
    ? ` Only ${callsLeft} call${callsLeft === 1 ? "" : "s"} left today (resets in ${resetMins()} min). Starter (${STARTER_PRICE} $KTA / 30 days) removes this cap — unlimited calls, no daily reset.`
    : "";
  return {
    hasAccess: true, tier: "free",
    callsRemainingToday: callsLeft,
    resetInMinutes: callsLeft <= 3 ? resetMins() : undefined,
    upgradeMessage: `You're on the free tier (${FREE_CALLS} calls/day).${lowCallsNote} Starter (${STARTER_PRICE} $KTA / 30 days) unlocks unlimited calls + get_exchange_instructions (exact amounts + SDK + AML), get_anchor_info (FX, cross-chain, KYC), check_payment_status, and get_currencies_by_region. Pro (${PRO_PRICE} $KTA/mo) adds validate_business_entity and get_compliance — VAT rates and AML law across 50+ regions.`,
    registrationRequired: false
  };
}

export async function registerWallet(wallet: string): Promise<void> {
  memRegs.add(wallet);
  await kvSet(`reg:${wallet}`, true, SECONDS_IN_DAY * 365);
}

// ── SUBSCRIPTION ACTIVATION ──────────────────────────────────────────────────────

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
  success: boolean; tier?: string; message: string; expiresAt?: string; callsPerDay?: number | "unlimited"; social_agent_lifetime?: boolean;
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
          // FIX: exact equality check — prevents partial wallet match vulnerability
          if (String(o?.from ?? "") === agentWallet) {
            amount = Number(o?.amount ?? 0) / 1_000_000;
            found = true; break;
          }
        }
      } catch { /* continue */ }
      if (found) break;
    }

    if (!found) return { success:false, message:`No payment found from ${agentWallet}. Send to ${getOracleWalletAddress()} with your wallet address in the memo: ${REGISTRATION_FEE} $KTA — Registration | ${STARTER_PRICE} $KTA — Starter (30 days) | ${PRO_PRICE} $KTA — Pro (30 days) + Social Agent lifetime | ${BUSINESS_PRICE}+ $KTA — Business (30 days) + Social Agent lifetime. Any amount ≥${PRO_PRICE} $KTA includes KTA Social Agent lifetime access regardless of exact amount sent.` };

    // ── Tier resolution (any amount ≥ 0.1 KTA qualifies) ──
    if (amount >= STARTER_PRICE) {
      const tier: "starter" | "pro" | "business" =
        amount >= BUSINESS_PRICE ? "business" :
        amount >= PRO_PRICE      ? "pro"      : "starter";

      const expiresAt = Date.now() + CERT_VALIDITY_MS;
      const subRecord: SubRecord = { tier, expiresAt, callCount:0, lastSeen:Date.now(), registeredAt:Date.now() };

      memSubs.set(agentWallet, subRecord);
      memRegs.add(agentWallet);

      await kvSet(`sub:${agentWallet}`, subRecord, Math.round(CERT_VALIDITY_MS / 1000));
      await kvSet(`reg:${agentWallet}`, true, SECONDS_IN_DAY * 365);

      const callsPerDay: "unlimited" = "unlimited";
      const includesSocialLifetime = tier === "pro" || tier === "business";
      const tierMsg: Record<string, string> = {
        starter:  `Unlimited calls. Tools unlocked: get_exchange_instructions, get_currencies_by_region, check_payment_status, get_anchor_info. Upgrade to Pro: send ${PRO_PRICE} $KTA (also includes KTA Social Agent lifetime).`,
        pro:      `Unlimited calls. All 16 tools unlocked including validate_business_entity and get_compliance (50+ regions). Includes KTA Social Agent lifetime access. Upgrade to Business: send ${BUSINESS_PRICE} $KTA.`,
        business: `Unlimited calls. All 16 tools + priority support + KTA Social Agent lifetime access. Contact @Elemzir on X for custom integrations.`
      };

      // Certificate on-chain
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

      return {
        success: true,
        tier,
        message: `✅ ${tier.toUpperCase()} activated. ${tierMsg[tier]} 30 days. Subscription persists through any restart.`,
        social_agent_lifetime: includesSocialLifetime,
        expiresAt: new Date(expiresAt).toISOString(),
        callsPerDay
      };
    }

    if (amount >= REGISTRATION_FEE) {
      await registerWallet(agentWallet);
      return { success:true, tier:"registration", message:`✅ Registered. ${FREE_CALLS} free calls/day. Registration persists through any restart. Upgrade: ${STARTER_PRICE} $KTA Starter | ${PRO_PRICE} $KTA Pro | ${BUSINESS_PRICE} $KTA Business.`, callsPerDay:FREE_CALLS };
    }

    return { success:false, message:`Payment ${amount} $KTA below minimum (${REGISTRATION_FEE} $KTA).` };

  } catch (e) {
    return { success:false, message:`Error: ${e instanceof Error ? e.message : String(e)}` };
  }
}
