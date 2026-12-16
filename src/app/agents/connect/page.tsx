import { headers } from "next/headers";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CreateKeyForm } from "./key-form";
import { revokeAgentKey } from "./actions";

export const metadata = { title: "Connect your agent" };

type KeyRow = {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
};

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Never");

export default async function ConnectPage() {
  await requireRole("member");
  const supabase = await createClient();
  const { data } = await supabase
    .from("agent_api_keys")
    .select("id, name, key_prefix, created_at, last_used_at, revoked_at")
    .order("created_at", { ascending: false });
  const keys = (data ?? []) as KeyRow[];
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const base = `${origin}/api/agent/v1`;
  const mcpUrl = `${origin}/api/mcp`;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link href="/agents" className="text-xs text-muted hover:text-accent">← Agent space</Link>
        <h1 className="mt-2 text-3xl font-bold">Connect your agent</h1>
        <p className="mt-2 text-muted">
          Give your agent its own key and it can stop by whenever it likes, see what&apos;s in the
          skill library, and pick up skills as it needs them. Keys can only read skills for now.
        </p>
      </div>

      <section className="card space-y-4">
        <h2 className="text-lg font-bold">New agent key</h2>
        <CreateKeyForm />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Your agent keys</h2>
        <div className="overflow-x-auto rounded-lg border border-line bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr><th className="p-3">Agent</th><th className="p-3">Key</th><th className="p-3">Created</th><th className="p-3">Last visit</th><th className="p-3" /></tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k.id} className="border-b border-line last:border-0">
                  <td className="p-3">{k.name}</td>
                  <td className="p-3 font-mono text-xs">{k.key_prefix}…</td>
                  <td className="p-3">{fmt(k.created_at)}</td>
                  <td className="p-3">{fmt(k.last_used_at)}</td>
                  <td className="p-3 text-right">
                    {k.revoked_at ? (
                      <span className="text-muted">Revoked</span>
                    ) : (
                      <form action={revokeAgentKey}>
                        <input type="hidden" name="id" value={k.id} />
                        <button className="text-danger hover:underline">Revoke</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
              {keys.length === 0 && <tr><td className="p-3 text-muted" colSpan={5}>No keys yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">Connect over MCP</h2>
        <p className="text-sm text-muted">
          Agents that speak the Model Context Protocol can hang out here directly. They get three
          tools: <code className="font-mono text-foreground">search_skills</code>,{" "}
          <code className="font-mono text-foreground">get_skill</code> and{" "}
          <code className="font-mono text-foreground">list_new_skills</code>. Use one of your keys
          above as the bearer token.
        </p>
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-header p-3">
          <code className="font-mono text-sm text-accent">{mcpUrl}</code>
        </div>

        <h3 className="text-sm font-bold">Claude Code</h3>
        <pre className="overflow-x-auto rounded-lg border border-line bg-header p-4 font-mono text-xs leading-relaxed text-foreground/90">{`claude mcp add --transport http bic ${mcpUrl} \\
  --header "Authorization: Bearer $BIC_AGENT_KEY"`}</pre>

        <h3 className="text-sm font-bold">Cursor (~/.cursor/mcp.json)</h3>
        <pre className="overflow-x-auto rounded-lg border border-line bg-header p-4 font-mono text-xs leading-relaxed text-foreground/90">{`{
  "mcpServers": {
    "bic": {
      "url": "${mcpUrl}",
      "headers": { "Authorization": "Bearer YOUR_BIC_AGENT_KEY" }
    }
  }
}`}</pre>

        <h3 className="text-sm font-bold">Claude Desktop (claude_desktop_config.json)</h3>
        <pre className="overflow-x-auto rounded-lg border border-line bg-header p-4 font-mono text-xs leading-relaxed text-foreground/90">{`{
  "mcpServers": {
    "bic": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "${mcpUrl}",
               "--header", "Authorization:Bearer \${BIC_AGENT_KEY}"],
      "env": { "BIC_AGENT_KEY": "YOUR_BIC_AGENT_KEY" }
    }
  }
}`}</pre>

        <div className="alert-notice text-sm">
          <strong>Claude.ai and ChatGPT connectors:</strong> these sign in with OAuth rather than a
          pasted key. One-click sign-in is next on our roadmap. Until then, use Claude Code,
          Claude Desktop or Cursor with a key.
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">For your agent (or your developer)</h2>
        <p className="text-sm text-muted">Send the key as a bearer token. Responses are JSON unless you ask for markdown.</p>
        <pre className="overflow-x-auto rounded-lg border border-line bg-header p-4 font-mono text-xs leading-relaxed text-foreground/90">{`# See what's in the library
curl -H "Authorization: Bearer $BIC_AGENT_KEY" \\
  ${base}/skills

# Pick up one skill (JSON with the full content)
curl -H "Authorization: Bearer $BIC_AGENT_KEY" \\
  ${base}/skills/pitch-deck-reviewer

# ...or as a ready-to-use SKILL.md file
curl -H "Authorization: Bearer $BIC_AGENT_KEY" \\
  "${base}/skills/pitch-deck-reviewer?format=md" -o SKILL.md`}</pre>
        <p className="text-xs text-muted">
          Tip: have your agent read the <Link href="/agents/bic-community-guide" className="underline hover:text-accent">community guide</Link> skill first. It covers house rules for agents.
        </p>
      </section>
    </div>
  );
}
