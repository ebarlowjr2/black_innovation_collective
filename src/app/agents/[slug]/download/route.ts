import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Download a skill as SKILL.md. Row level security decides what the caller can see.
export async function GET(_request: NextRequest, ctx: RouteContext<"/agents/[slug]/download">) {
  const { slug } = await ctx.params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("agent_skills")
    .select("slug, content")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return NextResponse.json({ error: "Skill not found or members only." }, { status: 404 });

  await supabase.rpc("record_skill_download", { p_slug: slug });
  return new NextResponse(data.content, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "content-disposition": `attachment; filename="${data.slug}-SKILL.md"`,
      "cache-control": "no-store",
    },
  });
}
