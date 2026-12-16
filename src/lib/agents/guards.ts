import "server-only";
import type { AgentContext } from "./context";

/**
 * Wraps every agent tool call. This is the single place to add guardrails
 * (step 2 of the agent plan): per-key rate limits, usage logging and abuse
 * checks. For now it only records a structured log line, with no secrets.
 */
export async function runAgentTool<T>(ctx: AgentContext, tool: string, fn: () => Promise<T>): Promise<T> {
  const started = Date.now();
  let ok = true;
  try {
    return await fn();
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    console.info(
      JSON.stringify({ evt: "agent_tool", tool, via: ctx.via, user: ctx.username, ok, ms: Date.now() - started }),
    );
  }
}
