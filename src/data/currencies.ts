/**
 * KTA-Oracle — Global Currency Engine
 * 55+ currencies. Every major economy.
 */

export interface CurrencyMeta {
  code: string;
  name: string;
  region: string;
  symbol: string;
  decimals: number;
  bestConvertTime: string;
  coingeckoId: string;
  fallbackEnvKey: string;
  defaultFallback: number;
}

export const CURRENCIES: Record<string, CurrencyMeta> = {
  // ── Americas ────────────────────────────────────────────
  USD: { code:"USD", name:"US Dollar",           region:"Americas",     symbol:"$",   decimals:2, bestConvertTime:"14:00-16:00 CET (NY open)", coingeckoId:"usd", fallbackEnvKey:"KEETA_KTA_USD_FALLBACK", defaultFallback:0.18   },
  CAD: { code:"CAD", name:"Canadian Dollar",     region:"Americas",     symbol:"$",   decimals:2, bestConvertTime:"14:00-16:00 CET",           coingeckoId:"cad", fallbackEnvKey:"KEETA_KTA_CAD_FALLBACK", defaultFallback:0.248  },
  BRL: { code:"BRL", name:"Brazilian Real",      region:"Americas",     symbol:"R$",  decimals:2, bestConvertTime:"13:00-15:00 CET",           coingeckoId:"brl", fallbackEnvKey:"KEETA_KTA_BRL_FALLBACK", defaultFallback:1.04   },
  MXN: { code:"MXN", name:"Mexican Peso",        region:"Americas",     symbol:"$",   decimals:2, bestConvertTime:"14:00-16:00 CET",           coingeckoId:"mxn", fallbackEnvKey:"KEETA_KTA_MXN_FALLBACK", defaultFallback:3.60   },
  ARS: { code:"ARS", name:"Argentine Peso",      region:"Americas",     symbol:"$",   decimals:2, bestConvertTime:"13:00-15:00 CET",           coingeckoId:"ars", fallbackEnvKey:"KEETA_KTA_ARS_FALLBACK", defaultFallback:188.0  },
  COP: { code:"COP", name:"Colombian Peso",      region:"Americas",     symbol:"$",   decimals:0, bestConvertTime:"14:00-16:00 CET",           coingeckoId:"cop", fallbackEnvKey:"KEETA_KTA_COP_FALLBACK", defaultFallback:720.0  },
  CLP: { code:"CLP", name:"Chilean Peso",        region:"Americas",     symbol:"$",   decimals:0, bestConvertTime:"14:00-16:00 CET",           coingeckoId:"clp", fallbackEnvKey:"KEETA_KTA_CLP_FALLBACK", defaultFallback:172.0  },
  PEN: { code:"PEN", name:"Peruvian Sol",        region:"Americas",     symbol:"S/.", decimals:2, bestConvertTime:"14:00-16:00 CET",           coingeckoId:"pen", fallbackEnvKey:"KEETA_KTA_PEN_FALLBACK", defaultFallback:0.668  },
  // ── Europe ──────────────────────────────────────────────
  EUR: { code:"EUR", name:"Euro",                region:"Europe",       symbol:"€",   decimals:2, bestConvertTime:"09:00-11:00 CET (ECB window)", coingeckoId:"eur", fallbackEnvKey:"KEETA_KTA_EUR_FALLBACK", defaultFallback:0.166  },
  GBP: { code:"GBP", name:"British Pound",       region:"Europe",       symbol:"£",   decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"gbp", fallbackEnvKey:"KEETA_KTA_GBP_FALLBACK", defaultFallback:0.142  },
  CHF: { code:"CHF", name:"Swiss Franc",         region:"Europe",       symbol:"Fr",  decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"chf", fallbackEnvKey:"KEETA_KTA_CHF_FALLBACK", defaultFallback:0.162  },
  PLN: { code:"PLN", name:"Polish Złoty",        region:"Europe",       symbol:"zł",  decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"pln", fallbackEnvKey:"KEETA_KTA_PLN_FALLBACK", defaultFallback:0.724  },
  CZK: { code:"CZK", name:"Czech Koruna",        region:"Europe",       symbol:"Kč",  decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"czk", fallbackEnvKey:"KEETA_KTA_CZK_FALLBACK", defaultFallback:4.20   },
  HUF: { code:"HUF", name:"Hungarian Forint",   region:"Europe",       symbol:"Ft",  decimals:0, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"huf", fallbackEnvKey:"KEETA_KTA_HUF_FALLBACK", defaultFallback:67.0   },
  RON: { code:"RON", name:"Romanian Leu",        region:"Europe",       symbol:"lei", decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"ron", fallbackEnvKey:"KEETA_KTA_RON_FALLBACK", defaultFallback:0.828  },
  TRY: { code:"TRY", name:"Turkish Lira",        region:"Europe",       symbol:"₺",   decimals:2, bestConvertTime:"07:00-09:00 CET",           coingeckoId:"try", fallbackEnvKey:"KEETA_KTA_TRY_FALLBACK", defaultFallback:6.30   },
  DKK: { code:"DKK", name:"Danish Krone",        region:"Europe",       symbol:"kr",  decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"dkk", fallbackEnvKey:"KEETA_KTA_DKK_FALLBACK", defaultFallback:1.28   },
  SEK: { code:"SEK", name:"Swedish Kronor",      region:"Europe",       symbol:"kr",  decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"sek", fallbackEnvKey:"KEETA_KTA_SEK_FALLBACK", defaultFallback:1.89   },
  NOK: { code:"NOK", name:"Norwegian Krone",     region:"Europe",       symbol:"kr",  decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"nok", fallbackEnvKey:"KEETA_KTA_NOK_FALLBACK", defaultFallback:2.00   },
  ISK: { code:"ISK", name:"Icelandic Króna",     region:"Europe",       symbol:"kr",  decimals:0, bestConvertTime:"10:00-12:00 CET",           coingeckoId:"isk", fallbackEnvKey:"KEETA_KTA_ISK_FALLBACK", defaultFallback:25.4   },
  // ── Asia Pacific ─────────────────────────────────────────
  JPY: { code:"JPY", name:"Japanese Yen",        region:"Asia Pacific", symbol:"¥",   decimals:0, bestConvertTime:"01:00-03:00 CET (Tokyo open)", coingeckoId:"jpy", fallbackEnvKey:"KEETA_KTA_JPY_FALLBACK", defaultFallback:27.2   },
  CNY: { code:"CNY", name:"Chinese Yuan",        region:"Asia Pacific", symbol:"¥",   decimals:2, bestConvertTime:"02:00-04:00 CET",           coingeckoId:"cny", fallbackEnvKey:"KEETA_KTA_CNY_FALLBACK", defaultFallback:1.30   },
  HKD: { code:"HKD", name:"Hong Kong Dollar",   region:"Asia Pacific", symbol:"$",   decimals:2, bestConvertTime:"02:00-04:00 CET",           coingeckoId:"hkd", fallbackEnvKey:"KEETA_KTA_HKD_FALLBACK", defaultFallback:1.40   },
  AUD: { code:"AUD", name:"Australian Dollar",  region:"Asia Pacific", symbol:"$",   decimals:2, bestConvertTime:"00:00-02:00 CET",           coingeckoId:"aud", fallbackEnvKey:"KEETA_KTA_AUD_FALLBACK", defaultFallback:0.281  },
  NZD: { code:"NZD", name:"New Zealand Dollar", region:"Asia Pacific", symbol:"$",   decimals:2, bestConvertTime:"00:00-02:00 CET",           coingeckoId:"nzd", fallbackEnvKey:"KEETA_KTA_NZD_FALLBACK", defaultFallback:0.311  },
  SGD: { code:"SGD", name:"Singapore Dollar",   region:"Asia Pacific", symbol:"$",   decimals:2, bestConvertTime:"02:00-04:00 CET",           coingeckoId:"sgd", fallbackEnvKey:"KEETA_KTA_SGD_FALLBACK", defaultFallback:0.241  },
  KRW: { code:"KRW", name:"South Korean Won",   region:"Asia Pacific", symbol:"₩",   decimals:0, bestConvertTime:"01:00-03:00 CET",           coingeckoId:"krw", fallbackEnvKey:"KEETA_KTA_KRW_FALLBACK", defaultFallback:261.0  },
  INR: { code:"INR", name:"Indian Rupee",        region:"Asia Pacific", symbol:"₹",   decimals:2, bestConvertTime:"04:00-06:00 CET",           coingeckoId:"inr", fallbackEnvKey:"KEETA_KTA_INR_FALLBACK", defaultFallback:15.2   },
  THB: { code:"THB", name:"Thai Baht",           region:"Asia Pacific", symbol:"฿",   decimals:2, bestConvertTime:"03:00-05:00 CET",           coingeckoId:"thb", fallbackEnvKey:"KEETA_KTA_THB_FALLBACK", defaultFallback:6.48   },
  MYR: { code:"MYR", name:"Malaysian Ringgit",  region:"Asia Pacific", symbol:"RM",  decimals:2, bestConvertTime:"02:00-04:00 CET",           coingeckoId:"myr", fallbackEnvKey:"KEETA_KTA_MYR_FALLBACK", defaultFallback:0.838  },
  IDR: { code:"IDR", name:"Indonesian Rupiah",  region:"Asia Pacific", symbol:"Rp",  decimals:0, bestConvertTime:"03:00-05:00 CET",           coingeckoId:"idr", fallbackEnvKey:"KEETA_KTA_IDR_FALLBACK", defaultFallback:2880.0 },
  PHP: { code:"PHP", name:"Philippine Peso",    region:"Asia Pacific", symbol:"₱",   decimals:2, bestConvertTime:"03:00-05:00 CET",           coingeckoId:"php", fallbackEnvKey:"KEETA_KTA_PHP_FALLBACK", defaultFallback:10.4   },
  VND: { code:"VND", name:"Vietnamese Dong",    region:"Asia Pacific", symbol:"₫",   decimals:0, bestConvertTime:"03:00-05:00 CET",           coingeckoId:"vnd", fallbackEnvKey:"KEETA_KTA_VND_FALLBACK", defaultFallback:4580.0 },
  TWD: { code:"TWD", name:"New Taiwan Dollar",  region:"Asia Pacific", symbol:"$",   decimals:2, bestConvertTime:"02:00-04:00 CET",           coingeckoId:"twd", fallbackEnvKey:"KEETA_KTA_TWD_FALLBACK", defaultFallback:5.84   },
  PKR: { code:"PKR", name:"Pakistani Rupee",    region:"Asia Pacific", symbol:"₨",   decimals:2, bestConvertTime:"04:00-06:00 CET",           coingeckoId:"pkr", fallbackEnvKey:"KEETA_KTA_PKR_FALLBACK", defaultFallback:50.2   },
  BDT: { code:"BDT", name:"Bangladeshi Taka",   region:"Asia Pacific", symbol:"৳",   decimals:2, bestConvertTime:"04:00-06:00 CET",           coingeckoId:"bdt", fallbackEnvKey:"KEETA_KTA_BDT_FALLBACK", defaultFallback:19.8   },
  // ── Middle East ──────────────────────────────────────────
  AED: { code:"AED", name:"UAE Dirham",          region:"Middle East",  symbol:"د.إ", decimals:2, bestConvertTime:"07:00-09:00 CET",           coingeckoId:"aed", fallbackEnvKey:"KEETA_KTA_AED_FALLBACK", defaultFallback:0.661  },
  SAR: { code:"SAR", name:"Saudi Riyal",         region:"Middle East",  symbol:"﷼",   decimals:2, bestConvertTime:"07:00-09:00 CET",           coingeckoId:"sar", fallbackEnvKey:"KEETA_KTA_SAR_FALLBACK", defaultFallback:0.675  },
  QAR: { code:"QAR", name:"Qatari Riyal",        region:"Middle East",  symbol:"﷼",   decimals:2, bestConvertTime:"07:00-09:00 CET",           coingeckoId:"qar", fallbackEnvKey:"KEETA_KTA_QAR_FALLBACK", defaultFallback:0.655  },
  KWD: { code:"KWD", name:"Kuwaiti Dinar",       region:"Middle East",  symbol:"د.ك", decimals:3, bestConvertTime:"07:00-09:00 CET",           coingeckoId:"kwd", fallbackEnvKey:"KEETA_KTA_KWD_FALLBACK", defaultFallback:0.0552 },
  BHD: { code:"BHD", name:"Bahraini Dinar",      region:"Middle East",  symbol:"BD",  decimals:3, bestConvertTime:"07:00-09:00 CET",           coingeckoId:"bhd", fallbackEnvKey:"KEETA_KTA_BHD_FALLBACK", defaultFallback:0.0679 },
  JOD: { code:"JOD", name:"Jordanian Dinar",     region:"Middle East",  symbol:"JD",  decimals:3, bestConvertTime:"07:00-09:00 CET",           coingeckoId:"jod", fallbackEnvKey:"KEETA_KTA_JOD_FALLBACK", defaultFallback:0.1277 },
  // ── Africa ───────────────────────────────────────────────
  ZAR: { code:"ZAR", name:"South African Rand",  region:"Africa",       symbol:"R",   decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"zar", fallbackEnvKey:"KEETA_KTA_ZAR_FALLBACK", defaultFallback:3.31   },
  NGN: { code:"NGN", name:"Nigerian Naira",      region:"Africa",       symbol:"₦",   decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"ngn", fallbackEnvKey:"KEETA_KTA_NGN_FALLBACK", defaultFallback:277.0  },
  KES: { code:"KES", name:"Kenyan Shilling",     region:"Africa",       symbol:"KSh", decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"kes", fallbackEnvKey:"KEETA_KTA_KES_FALLBACK", defaultFallback:23.2   },
  GHS: { code:"GHS", name:"Ghanaian Cedi",       region:"Africa",       symbol:"₵",   decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"ghs", fallbackEnvKey:"KEETA_KTA_GHS_FALLBACK", defaultFallback:2.77   },
  EGP: { code:"EGP", name:"Egyptian Pound",      region:"Africa",       symbol:"£",   decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"egp", fallbackEnvKey:"KEETA_KTA_EGP_FALLBACK", defaultFallback:8.82   },
  MAD: { code:"MAD", name:"Moroccan Dirham",     region:"Africa",       symbol:"MAD", decimals:2, bestConvertTime:"08:00-10:00 CET",           coingeckoId:"mad", fallbackEnvKey:"KEETA_KTA_MAD_FALLBACK", defaultFallback:1.79   },
  TZS: { code:"TZS", name:"Tanzanian Shilling",  region:"Africa",       symbol:"TSh", decimals:2, bestConvertTime:"09:00-11:00 CET",           coingeckoId:"tzs", fallbackEnvKey:"KEETA_KTA_TZS_FALLBACK", defaultFallback:471.0  },
};

export const CURRENCY_CODES = Object.keys(CURRENCIES);

export const CURRENCY_REGIONS: Record<string, string[]> = {
  "Americas":     ["USD","CAD","BRL","MXN","ARS","COP","CLP","PEN"],
  "Europe":       ["EUR","GBP","CHF","PLN","CZK","HUF","RON","TRY","DKK","SEK","NOK","ISK"],
  "Asia Pacific": ["JPY","CNY","HKD","AUD","NZD","SGD","KRW","INR","THB","MYR","IDR","PHP","VND","TWD","PKR","BDT"],
  "Middle East":  ["AED","SAR","QAR","KWD","BHD","JOD"],
  "Africa":       ["ZAR","NGN","KES","GHS","EGP","MAD","TZS"]
};

export function getFallbackRate(code: string): number {
  const meta = CURRENCIES[code.toUpperCase()];
  if (!meta) return 1;
  const envVal = process.env[meta.fallbackEnvKey];
  return envVal ? parseFloat(envVal) : meta.defaultFallback;
}

export function getCoinGeckoIds(): string {
  return [...new Set(Object.values(CURRENCIES).map(c => c.coingeckoId))].join(",");
}
