import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.json({
    openapi:"3.1.0",
    info:{
      title:"KTA-Oracle",
      version:"1.0.0",
      description:"Send money anywhere on earth in 0.4 seconds. No bank account. No approval. Just $KTA. Real-time $KTA rates for 55+ global currencies. Keeta Network: 11.2M TPS, 400ms settlement, 190 countries via Visa Direct."
    },
    servers:[{ url:"https://kta-oracle.vercel.app", description:"KTA-Oracle Live" }],
    paths:{
      "/rate":{
        get:{
          operationId:"get_kta_rate",
          summary:"Live $KTA exchange rate",
          description:"Get real-time $KTA rate for any currency with quality score and recommendation.",
          parameters:[
            { name:"currency", in:"query", required:true, schema:{ type:"string", example:"USD" }, description:"Currency code: USD, EUR, SEK, GBP, JPY, AED, SGD, NOK, DKK, etc. Use ALL for all currencies." }
          ],
          responses:{ "200":{ description:"Live rate with quality score" } }
        }
      },
      "/compare":{
        get:{
          operationId:"compare_payment_rails",
          summary:"Compare Keeta vs legacy payment rails",
          description:"See exactly how much cheaper and faster Keeta is vs SWIFT, bank wire, Stripe, or Visa. Returns real fee amounts.",
          parameters:[
            { name:"from", in:"query", schema:{ type:"string", enum:["swift","bankwire","stripe","visa","all"] }, description:"Which rail to compare against Keeta" },
            { name:"amount", in:"query", schema:{ type:"number", example:50000 }, description:"Amount to compare fees for" },
            { name:"currency", in:"query", schema:{ type:"string", example:"usd" }, description:"Currency code" }
          ],
          responses:{ "200":{ description:"Side-by-side comparison with savings amount" } }
        }
      },
      "/discover":{
        get:{
          operationId:"discover_oracle",
          summary:"Oracle self-introduction",
          description:"Complete overview of KTA-Oracle capabilities, pricing, and how to get started.",
          responses:{ "200":{ description:"Full oracle description" } }
        }
      },
      "/onboard":{
        get:{
          operationId:"get_onboarding",
          summary:"How to create a Keeta wallet and start using KTA-Oracle",
          description:"Step-by-step guide to create a free Keeta wallet and register with KTA-Oracle.",
          responses:{ "200":{ description:"Onboarding guide" } }
        }
      },
      "/stats":{
        get:{
          operationId:"get_stats",
          summary:"Live oracle statistics",
          responses:{ "200":{ description:"Operational stats" } }
        }
      },
      "/heartbeat":{
        get:{
          operationId:"health_check",
          summary:"Health check",
          responses:{ "200":{ description:"Operational status" } }
        }
      },
      "/mcp":{
        post:{
          operationId:"mcp_jsonrpc",
          summary:"MCP JSON-RPC endpoint",
          description:"Full MCP protocol over HTTP. Supports initialize, tools/list, tools/call. Connect via SSE: https://kta-oracle.vercel.app/sse",
          requestBody:{
            required:true,
            content:{ "application/json":{ schema:{ type:"object", properties:{ jsonrpc:{type:"string"}, method:{type:"string"}, params:{type:"object"}, id:{type:"number"} } } } }
          },
          responses:{ "200":{ description:"JSON-RPC response" } }
        }
      }
    }
  });
}
