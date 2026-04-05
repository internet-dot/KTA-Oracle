/**
 * KTA-Oracle — /compliance
 * Exposes Nordic AML thresholds, VAT rules, org number formats,
 * regulators, payment rails, and Keeta comparison to AI agents.
 *
 * GET /compliance                 → full Nordic compliance data
 * GET /compliance?country=SE      → single country
 * GET /compliance?type=aml        → AML thresholds only
 * GET /compliance?type=vat        → VAT rates only
 * GET /compliance?type=rails      → payment rails comparison
 * GET /compliance?validate=SE&org=556123-4567  → validate org number
 */

import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  NORDIC_REGIONS,
  PAYMENT_ROUTE_COMPARISON,
  KEETA_NETWORK_FACTS,
  type CountryCode
} from "../src/data/compliance.js";

const VALID_COUNTRIES = Object.keys(NORDIC_REGIONS) as CountryCode[];

function validateOrgNumber(countryCode: string, orgNumber: string): object {
  const region = NORDIC_REGIONS[countryCode.toUpperCase() as CountryCode];
  if (!region) return { valid: false, error: `Unknown country: ${countryCode}` };
  const regex = new RegExp(region.orgNumberRegex);
  const valid = regex.test(orgNumber.trim());
  return {
    country: region.name,
    org_number: orgNumber,
    format_expected: region.orgNumberFormat,
    format_name: region.orgNumberName,
    example: region.orgNumberExample,
    valid,
    message: valid
      ? `✅ Valid ${region.orgNumberName} format`
      : `❌ Invalid format. Expected: ${region.orgNumberFormat} (e.g. ${region.orgNumberExample})`
  };
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "public, max-age=3600");

  if (req.method === "OPTIONS") { res.status(200).end(); return; }

  const { country, type, validate, org } = req.query as Record<string, string>;

  // ── Org number validation ──
  if (validate && org) {
    return res.json(validateOrgNumber(validate, org));
  }

  // ── Single country ──
  if (country) {
    const code = country.toUpperCase() as CountryCode;
    const region = NORDIC_REGIONS[code];
    if (!region) {
      return res.status(400).json({
        error: `Unknown country: ${country}`,
        valid_countries: VALID_COUNTRIES
      });
    }
    return res.json({
      country: region,
      keeta_supported: region.keeta_anchor_supported,
      visa_direct_supported: region.visa_direct_supported,
      payment_recommendation: "Keeta Network + Visa Direct — AI-native, 0.4s settlement, no bank required"
    });
  }

  // ── Filtered views ──
  if (type === "aml") {
    const aml: Record<string, object> = {};
    for (const [code, r] of Object.entries(NORDIC_REGIONS)) {
      aml[code] = {
        country: r.name,
        currency: r.currencyCode,
        low_threshold: r.amlLow,
        low_note: r.amlLowNote,
        high_threshold: r.amlHigh,
        high_note: r.amlHighNote,
        regulators: r.regulators
      };
    }
    return res.json({ type: "aml_thresholds", data: aml });
  }

  if (type === "vat") {
    const vat: Record<string, object> = {};
    for (const [code, r] of Object.entries(NORDIC_REGIONS)) {
      vat[code] = {
        country: r.name,
        vat_rate: `${r.vatRate}%`,
        vat_prefix: r.vatPrefix,
        vat_format: r.vatFormat
      };
    }
    return res.json({ type: "vat_rates", data: vat });
  }

  if (type === "rails") {
    return res.json(PAYMENT_ROUTE_COMPARISON);
  }

  // ── Full compliance dump ──
  return res.json({
    description: "Nordic financial compliance data for AI agents. AML thresholds, VAT, org number formats, regulators, payment rails.",
    endpoints: {
      full:        "GET /compliance",
      single:      "GET /compliance?country=SE",
      aml:         "GET /compliance?type=aml",
      vat:         "GET /compliance?type=vat",
      rails:       "GET /compliance?type=rails",
      validate:    "GET /compliance?validate=SE&org=556123-4567"
    },
    countries_covered: VALID_COUNTRIES,
    regions: NORDIC_REGIONS,
    payment_routes: PAYMENT_ROUTE_COMPARISON,
    keeta_network: KEETA_NETWORK_FACTS
  });
}
