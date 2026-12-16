import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { authenticateAgent } from "@/lib/agents/context";
import { buildMcpServer } from "@/lib/agents/mcp-server";

// Remote MCP server (streamable HTTP, stateless). Agents connect with
//   Authorization: Bearer bic_...
// Each request builds a fresh server bound to the caller, so nothing is shared
// between agents.

function unauthorized(request: Request) {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      error: { code: -32001, message: "A valid agent key is required. Members create one at /agents/connect." },
      id: null,
    }),
    {
      status: 401,
      headers: {
        "content-type": "application/json",
        "www-authenticate": `Bearer realm="${new URL("/agents/connect", request.url)}"`,
        "cache-control": "no-store",
      },
    },
  );
}

async function handle(request: Request) {
  const ctx = await authenticateAgent(request);
  if (!ctx) return unauthorized(request);

  const server = buildMcpServer(ctx);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless
    enableJsonResponse: true,
  });
  await server.connect(transport);
  return transport.handleRequest(request);
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;
