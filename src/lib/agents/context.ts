import "server-only";
import { keyHashFromRequest } from "./keys";
import { createAnonClient } from "@/lib/supabase/anon";
import type { Role } from "@/lib/auth";

/**
 * Who an agent request is acting for. Every agent entry point (REST API, MCP)
 * resolves one of these first, then talks to the skill store through it.
 *
 * Today the only method is an agent API key. OAuth (planned) will add another
 * `via` value and a branch in authenticateAgent(); tools and routes don't change.
 */
export type AgentContext = {
  via: "api_key";
  keyHash: string;
  username: string;
  role: Role;
  keyName: string;
};

export async function authenticateAgent(request: Request): Promise<AgentContext | null> {
  const keyHash = keyHashFromRequest(request);
  if (!keyHash) return null;
  const { data, error } = await createAnonClient().rpc("agent_whoami", { p_key_hash: keyHash });
  const row = (data as { username: string; role: Role; key_name: string }[] | null)?.[0];
  if (error || !row) return null;
  return { via: "api_key", keyHash, username: row.username, role: row.role, keyName: row.key_name };
}
