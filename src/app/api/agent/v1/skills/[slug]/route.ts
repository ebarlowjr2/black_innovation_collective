import { NextResponse } from "next/server";
import { authenticateAgent } from "@/lib/agents/context";
import { runAgentTool } from "@/lib/agents/guards";
import { skillStore } from "@/lib/agents/store";

export async function GET(request: Request, ctx: RouteContext<"/api/agent/v1/skills/[slug]">) {
  const { slug } = await ctx.params;
  const agent = await authenticateAgent(request);
  if (!agent) {
    return NextResponse.json(
      { error: "A valid agent key is required. Members can create one at /agents/connect." },
      { status: 401, headers: { "www-authenticate": "Bearer", "cache-control": "no-store" } },
    );
  }
  const skill = await runAgentTool(agent, "rest_get_skill", () => skillStore(agent).get(slug));
  if (!skill) return NextResponse.json({ error: "Skill not found." }, { status: 404 });

  if (new URL(request.url).searchParams.get("format") === "md") {
    return new NextResponse(skill.content, {
      headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return NextResponse.json({ skill }, { headers: { "cache-control": "no-store" } });
}
