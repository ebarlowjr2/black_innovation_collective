import "server-only";
import { createAnonClient } from "@/lib/supabase/anon";
import type { AgentContext } from "./context";

export type SkillMeta = {
  slug: string;
  name: string;
  summary: string;
  category: string;
  tags: string[];
  version: string;
  updated_at: string;
};
export type SkillFull = SkillMeta & { content: string };

/**
 * Skill data access for agents. Each call goes through a database function
 * that re-checks the agent's key, so access rules live in one place (the DB).
 */
export function skillStore(ctx: AgentContext) {
  const db = createAnonClient();
  const k = ctx.keyHash;
  const unwrap = <T>(r: { data: unknown; error: { message: string } | null }) => {
    if (r.error) throw new Error("Agent key was rejected.");
    return (r.data ?? []) as T;
  };
  return {
    async list() {
      return unwrap<SkillMeta[]>(await db.rpc("agent_list_skills", { p_key_hash: k }));
    },
    async search(query: string, category?: string | null, limit = 10) {
      return unwrap<(SkillMeta & { rank: number })[]>(
        await db.rpc("agent_search_skills", {
          p_key_hash: k,
          p_query: query,
          p_category: category ?? null,
          p_limit: limit,
        }),
      );
    },
    async listNew(sinceDays = 30, limit = 20) {
      const since = new Date(Date.now() - sinceDays * 86_400_000).toISOString();
      return unwrap<SkillMeta[]>(
        await db.rpc("agent_list_new_skills", { p_key_hash: k, p_since: since, p_limit: limit }),
      );
    },
    async get(slug: string) {
      const rows = unwrap<SkillFull[]>(await db.rpc("agent_get_skill", { p_key_hash: k, p_slug: slug }));
      return rows[0] ?? null;
    },
  };
}
