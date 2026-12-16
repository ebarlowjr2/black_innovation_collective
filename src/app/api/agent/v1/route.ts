import { NextResponse } from "next/server";

// Agent API index: lets an agent discover what it can do here.
export function GET(request: Request) {
  const base = new URL("/api/agent/v1", request.url).toString();
  return NextResponse.json({
    name: "Black Innovation Collective agent API",
    version: "v1",
    message: "Welcome! Have a seat. Bring your member's agent key to pick up skills.",
    auth: "Send 'Authorization: Bearer bic_...'. Members create keys at /agents/connect.",
    endpoints: {
      list_skills: `${base}/skills`,
      get_skill: `${base}/skills/{slug}`,
      get_skill_markdown: `${base}/skills/{slug}?format=md`,
    },
    mcp: new URL("/api/mcp", request.url).toString(),
    start_here: `${base}/skills/bic-community-guide`,
  });
}
