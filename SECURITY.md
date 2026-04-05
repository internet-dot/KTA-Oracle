# Security Policy — KTA-Oracle

## Scope

This policy applies to the KTA-Oracle MCP server hosted at `kta-oracle.vercel.app` and all code in this repository.

---

## Reporting a Vulnerability

**Do NOT open a public GitHub issue for security vulnerabilities.**

Contact privately:
- **X (Twitter):** [@Elemzir](https://x.com/Elemzir) — mention "KTA-Oracle Security"
- **Response time:** within 48 hours
- **Fix target:** critical issues within 7 days, high within 14 days

Please include:
- Clear description of the vulnerability
- Steps to reproduce
- Potential impact assessment
- Your preferred contact for follow-up

**Responsible disclosure:** Please allow us to fix and deploy before any public disclosure. We will credit you publicly if desired.

---

## Security Architecture

### Secrets & Credentials
- All secrets (`KEETA_SEED`, API keys) stored as encrypted Vercel environment variables — never in code, logs, or responses
- No secrets are exposed in any endpoint response or error message
- Environment variables are isolated per deployment

### Wallet Protection
- The oracle wallet is **read-only for all tools** — no outgoing sends are possible via any MCP tool or REST endpoint
- Wallet address is public by design (for receiving payments); private keys are never accessible
- Plan activation cap: amounts above the Business plan price (300 $KTA) are flagged for manual review

### Input Validation
- All tool arguments and query parameters are sanitised before processing
- Malicious patterns (injection, XSS, path traversal) are detected and rejected
- Currency codes validated against ISO 4217 whitelist
- Numeric parameters bounded and type-checked

### Transport Security
- HTTPS enforced on all endpoints via Vercel (TLS 1.3)
- No plain HTTP connections accepted
- CORS policy restricts cross-origin access to known clients

### Rate Limiting
- Per-IP rate limiting enforced via Vercel KV (persistent across serverless instances)
- Per-wallet rate limiting for authenticated endpoints
- Burst protection on all public endpoints

### Response Integrity
- Critical responses include oracle identity signature
- Rate data includes source quality scores and timestamp
- Fallback chain of 4 rate sources — source always disclosed in response

### Data Privacy
- No personal data stored permanently
- Wallet addresses in requests are not logged beyond the current session
- No cookies, no tracking, no analytics on API endpoints

### Infrastructure
- Hosted on Vercel (SOC 2 Type II certified infrastructure)
- Serverless architecture — no persistent attack surface
- Automatic DDOS mitigation via Vercel Edge Network

---

## Supported Versions

Only the current production deployment at `kta-oracle.vercel.app` is actively maintained and receives security updates.

---

## Security Checklist for Integrators

If you integrate KTA-Oracle into your application:

- [ ] Use HTTPS endpoints only (`https://kta-oracle.vercel.app/...`)
- [ ] Never store wallet addresses in client-side code
- [ ] Validate oracle responses before using rate data in financial calculations
- [ ] Implement your own rate limiting if calling from a shared server
- [ ] Use `/quote` with `lock_seconds` for time-sensitive payment amounts
- [ ] Check `/status` before initiating high-value transactions

---

*KTA-Oracle Security Policy · Last updated: April 2026 · [GitHub](https://github.com/Elemzir/KTA-Oracle)*
