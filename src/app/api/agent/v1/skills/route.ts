import { NextResponse } from "next/server";
import { keyHashFromRequest } from "@/lib/agents/keys";
import { createAnonClient } from "@/lib/supabase/anon";

const unauthorized = () =>
  NextResponse.json(
    { error: "A valid agent key is required. Members can create one at /agents/connect." },
    { status: 401, headers: { "www-authenticate": "Bearer", "cache-control": "no-store" } },
  );

export async function GET(request: Request) {
  const hash = keyHashFromRequest(request);
  if (!hash) return unauthorized();

  const { data, error } = await createAnonClient().rpc("agent_list_skills", { p_key_hash: hash });
  if (error) return unauthorized();

  const base = new URL("/api/agent/v1/skills", request.url).toString();
  return NextResponse.json(
    {
      skills: (data ?? []).map((s: { slug: string }) => ({ ...s, url: `${base}/${s.slug}` })),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
