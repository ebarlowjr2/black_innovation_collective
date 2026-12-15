import { NextResponse } from "next/server";
import { keyHashFromRequest } from "@/lib/agents/keys";
import { createAnonClient } from "@/lib/supabase/anon";

export async function GET(request: Request, ctx: RouteContext<"/api/agent/v1/skills/[slug]">) {
  const { slug } = await ctx.params;
  const hash = keyHashFromRequest(request);
  if (!hash) {
    return NextResponse.json(
      { error: "A valid agent key is required. Members can create one at /agents/connect." },
      { status: 401, headers: { "www-authenticate": "Bearer" } },
    );
  }

  const { data, error } = await createAnonClient().rpc("agent_get_skill", { p_key_hash: hash, p_slug: slug });
  if (error) {
    return NextResponse.json({ error: "Invalid or revoked agent key." }, { status: 401, headers: { "www-authenticate": "Bearer" } });
  }
  const skill = (data as { slug: string; content: string }[] | null)?.[0];
  if (!skill) return NextResponse.json({ error: "Skill not found." }, { status: 404 });

  if (new URL(request.url).searchParams.get("format") === "md") {
    return new NextResponse(skill.content, {
      headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return NextResponse.json({ skill }, { headers: { "cache-control": "no-store" } });
}
