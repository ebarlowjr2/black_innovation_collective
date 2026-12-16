import { NextResponse } from "next/server";
import { authenticateAgent } from "@/lib/agents/context";
import { runAgentTool } from "@/lib/agents/guards";
import { skillStore } from "@/lib/agents/store";

export async function GET(request: Request) {
  const ctx = await authenticateAgent(request);
  if (!ctx) {
    return NextResponse.json(
      { error: "A valid agent key is required. Members can create one at /agents/connect." },
      { status: 401, headers: { "www-authenticate": "Bearer", "cache-control": "no-store" } },
    );
  }
  const skills = await runAgentTool(ctx, "rest_list_skills", () => skillStore(ctx).list());
  const base = new URL("/api/agent/v1/skills", request.url).toString();
  return NextResponse.json(
    { skills: skills.map((s) => ({ ...s, url: `${base}/${s.slug}` })) },
    { headers: { "cache-control": "no-store" } },
  );
}
