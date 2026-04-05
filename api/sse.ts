/**
 * KTA-Oracle — SSE endpoint
 *
 * Two modes depending on the client:
 *
 * 1. Legacy SSE (Claude Desktop, older MCP clients)
 *    GET /sse → streams endpoint event pointing to /mcp, then keeps alive
 *
 * 2. Streamable HTTP discovery (Claude.ai browser connector, newer clients)
 *    GET /sse with Accept: text/event-stream + Mcp-Session-Id header
 *    → same behaviour, already handled by the keep-alive stream
 *
 * The real tool calls all go to POST /mcp (stateless JSON-RPC).
 * No persistent server needed. Works on Vercel free plan forever.
 */

import type { VercelRequest, VercelResponse } from "@vercel/node";

const BASE = "https://kta-oracle.vercel.app";

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers",
    "Content-Type, Authorization, Mcp-Session-Id, Accept");

  if (req.method === "OPTIONS") { res.status(200).end(); return; }

  // ── Streamable HTTP: client just wants to discover the endpoint ──
  // Claude.ai browser connector sends a regular GET first to check
  // if the server supports Streamable HTTP. Return JSON metadata.
  const acceptsSSE = String(req.headers["accept"] ?? "").includes("text/event-stream");
  if (!acceptsSSE) {
    res.setHeader("Content-Type", "application/json");
    return res.json({
      mcp:      "KTA-Oracle",
      version:  "1.0.0",
      endpoint: `${BASE}/mcp`,
      transport: ["streamable-http", "sse"],
      connect:  {
        claude_browser: `Settings → Integrations → Add MCP → URL: ${BASE}/mcp`,
        claude_desktop: `{ "url": "${BASE}/sse" }`,
        rest_api:       `${BASE}/rate?currency=USD`
      }
    });
  }

  // ── Legacy SSE stream ────────────────────────────────────────────
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  // Tell the MCP client where to POST JSON-RPC requests
  res.write(`event: endpoint\ndata: ${BASE}/mcp\n\n`);

  // Keep-alive ping every 15 seconds
  const ping = setInterval(() => {
    try { res.write(": ping\n\n"); }
    catch { clearInterval(ping); }
  }, 15000);

  req.on("close",  () => clearInterval(ping));
  req.on("error",  () => clearInterval(ping));
}
