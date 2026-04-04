/**
 * KTA-Oracle — SSE Transport
 * Connects Claude.ai browser, Claude mobile, and all MCP clients.
 * No Smithery needed. No local setup needed.
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Mcp-Session-Id");

  if (req.method === "OPTIONS") { res.status(200).end(); return; }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  const base = "https://kta-oracle.vercel.app";

  // Tell client where to POST JSON-RPC requests
  res.write(`event: endpoint\ndata: ${base}/mcp\n\n`);

  // Keep-alive
  const ping = setInterval(() => {
    try { res.write(`: ping\n\n`); } catch { clearInterval(ping); }
  }, 15000);

  req.on("close", () => clearInterval(ping));
  req.on("error", () => clearInterval(ping));
}
