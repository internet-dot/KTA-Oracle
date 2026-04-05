# KTA-Oracle — Security Policy

## Reporting a Vulnerability

Contact: https://x.com/Elemzir (mention KTA-Oracle)

Please include: description, steps to reproduce, potential impact.
We acknowledge within 48 hours. We credit you publicly if desired.

Please do NOT publicly disclose before we fix it.

## Security Design

- KEETA_SEED: encrypted environment variables only. Never in code or logs.
- Wallet protection: no outgoing sends possible via any tool or endpoint.
- Injection defence: all tool arguments sanitised. Malicious patterns rejected.
- Response signing: every critical response signed with oracle identity.
- IP rate limiting: persistent via Vercel KV.
- Max payment cap: single transaction amounts above 10,000 $KTA flagged for manual review. No exploit.
- HTTPS: enforced via Vercel (TLS 1.3).
- No personal data stored permanently.
