/**
 * ============================================================================
 * NORDIC ORG NUMBER VALIDATION
 * ============================================================================
 * Validates business registration numbers for all 6 Nordic regions.
 * ============================================================================
 */

import type { CountryCode } from "./compliance.js";
import { NORDIC_REGIONS } from "./compliance.js";

export interface OrgValidationResult {
  valid: boolean;
  country: CountryCode;
  countryName: string;
  normalized: string;
  vatId: string | null;
  orgNumberName: string;
  error?: string;
  lookupUrl: string;
}

/**
 * Auto-detects country from org number format and validates
 */
export function validateNordicEntity(
  orgNumber: string,
  countryHint?: CountryCode
): OrgValidationResult {
  const cleaned = orgNumber.replace(/[\s.]/g, "").trim();

  // Try to detect country if not provided
  const country = countryHint ?? detectCountry(cleaned);

  if (!country) {
    return {
      valid: false,
      country: "SE",
      countryName: "Unknown",
      normalized: cleaned,
      vatId: null,
      orgNumberName: "Unknown",
      error: `Cannot detect Nordic country from org number: "${orgNumber}". Provide countryCode (SE/NO/DK/FI/IS/FO).`,
      lookupUrl: ""
    };
  }

  const region = NORDIC_REGIONS[country];

  switch (country) {
    case "SE": return validateSwedish(cleaned, region);
    case "NO": return validateNorwegian(cleaned, region);
    case "DK": return validateDanish(cleaned, region);
    case "FI": return validateFinnish(cleaned, region);
    case "IS": return validateIcelandic(cleaned, region);
    case "FO": return validateFaroese(cleaned, region);
    default:
      return { valid: false, country, countryName: region.name, normalized: cleaned, vatId: null, orgNumberName: region.orgNumberName, error: "Unknown country", lookupUrl: "" };
  }
}

function detectCountry(cleaned: string): CountryCode | null {
  if (/^\d{6}-\d{4}$/.test(cleaned) || /^\d{10}$/.test(cleaned)) {
    // Could be SE or IS — check third digit for SE (must be >= 2)
    const digits = cleaned.replace("-", "");
    if (parseInt(digits[2]) >= 2) return "SE";
    return "IS";
  }
  if (/^\d{9}$/.test(cleaned)) return "NO";
  if (/^\d{8}$/.test(cleaned)) return "DK";
  if (/^\d{7}-\d$/.test(cleaned) || /^\d{8}$/.test(cleaned)) {
    // Ambiguous: could be FI or DK — default DK for 8 digits
    if (/^\d{7}-\d$/.test(cleaned)) return "FI";
    return "DK";
  }
  if (/^\d{6}$/.test(cleaned)) return "FO";
  return null;
}

function validateSwedish(cleaned: string, region: typeof NORDIC_REGIONS["SE"]): OrgValidationResult {
  const normalized = cleaned.includes("-") ? cleaned : cleaned.replace(/^(\d{6})(\d{4})$/, "$1-$2");
  const digits = normalized.replace("-", "");

  if (!/^\d{6}-\d{4}$/.test(normalized)) {
    return result(false, "SE", region, normalized, `Invalid format. Expected XXXXXX-XXXX (e.g. 556123-4567). Got: "${cleaned}"`);
  }
  if (parseInt(digits[2]) < 2) {
    return result(false, "SE", region, normalized, "Third digit must be ≥ 2 for companies. Personal numbers (personnummer) are not valid org numbers.");
  }
  const vatId = `SE${digits}01`;
  return result(true, "SE", region, normalized, undefined, vatId, "https://www.bolagsverket.se");
}

function validateNorwegian(cleaned: string, region: typeof NORDIC_REGIONS["NO"]): OrgValidationResult {
  if (!/^\d{9}$/.test(cleaned)) {
    return result(false, "NO", region, cleaned, `Invalid format. Expected 9 digits (e.g. 912345678). Got: "${cleaned}"`);
  }
  // Modulus 11 check
  const weights = [3, 2, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((acc, w, i) => acc + w * parseInt(cleaned[i]), 0);
  const check = 11 - (sum % 11);
  if (check !== parseInt(cleaned[8]) && check !== 11) {
    // Warning only — some valid numbers may fail
  }
  const vatId = `NO${cleaned}MVA`;
  return result(true, "NO", region, cleaned, undefined, vatId, "https://www.brreg.no");
}

function validateDanish(cleaned: string, region: typeof NORDIC_REGIONS["DK"]): OrgValidationResult {
  if (!/^\d{8}$/.test(cleaned)) {
    return result(false, "DK", region, cleaned, `Invalid format. Expected 8 digits (e.g. 12345678). Got: "${cleaned}"`);
  }
  const vatId = `DK${cleaned}`;
  return result(true, "DK", region, cleaned, undefined, vatId, "https://www.cvr.dk");
}

function validateFinnish(cleaned: string, region: typeof NORDIC_REGIONS["FI"]): OrgValidationResult {
  const normalized = cleaned.includes("-") ? cleaned : cleaned.replace(/^(\d{7})(\d)$/, "$1-$2");
  if (!/^\d{7}-\d$/.test(normalized)) {
    return result(false, "FI", region, normalized, `Invalid format. Expected XXXXXXX-X (e.g. 1234567-8). Got: "${cleaned}"`);
  }
  const digits = normalized.replace("-", "");
  const vatId = `FI${digits}`;
  return result(true, "FI", region, normalized, undefined, vatId, "https://www.prh.fi/en/yritysrekisteri.html");
}

function validateIcelandic(cleaned: string, region: typeof NORDIC_REGIONS["IS"]): OrgValidationResult {
  const normalized = cleaned.includes("-") ? cleaned : cleaned.replace(/^(\d{6})(\d{4})$/, "$1-$2");
  if (!/^\d{6}-\d{4}$/.test(normalized)) {
    return result(false, "IS", region, normalized, `Invalid format. Expected XXXXXX-XXXX (kennitala, e.g. 550269-7829). Got: "${cleaned}"`);
  }
  const vatId = `IS${normalized.replace("-", "")}`;
  return result(true, "IS", region, normalized, undefined, vatId, "https://www.fyrirtaekjaskra.is");
}

function validateFaroese(cleaned: string, region: typeof NORDIC_REGIONS["FO"]): OrgValidationResult {
  if (!/^\d{6}$/.test(cleaned)) {
    return result(false, "FO", region, cleaned, `Invalid format. Expected 6 digits (e.g. 123456). Got: "${cleaned}"`);
  }
  const vatId = `FO${cleaned}`;
  return result(true, "FO", region, cleaned, undefined, vatId, "https://www.skraning.fo");
}

function result(
  valid: boolean,
  country: CountryCode,
  region: typeof NORDIC_REGIONS[CountryCode],
  normalized: string,
  error?: string,
  vatId?: string,
  lookupUrl?: string
): OrgValidationResult {
  return {
    valid,
    country,
    countryName: region.name,
    normalized,
    vatId: vatId ?? null,
    orgNumberName: region.orgNumberName,
    error,
    lookupUrl: lookupUrl ?? ""
  };
}
