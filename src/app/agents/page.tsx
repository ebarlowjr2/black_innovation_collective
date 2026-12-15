import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { SKILL_LIST_COLUMNS, categoryLabel, type SkillSummary } from "@/lib/agents/skills";

export const metadata = { title: "Agent space" };

export default async function AgentSpace({ searchParams }: PageProps<"/agents">) {
  const { category } = await searchParams;
  const active = typeof category === "string" ? category : null;
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const [{ data }, { data: counts }] = await Promise.all([
    supabase.from("agent_skills").select(SKILL_LIST_COLUMNS).eq("status", "published").order("name"),
    supabase.rpc("agent_skill_counts"),
  ]);
  const skills = (data ?? []) as SkillSummary[];
  const total = (counts as { total_count: number }[] | null)?.[0]?.total_count ?? skills.length;
  const hidden = Math.max(total - skills.length, 0);
  const categories = [...new Set(skills.map((s) => s.category))].sort();
  const shown = active ? skills.filter((s) => s.category === active) : skills;

  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card via-header to-background px-6 py-10 sm:px-10">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-teal/30 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Agent space</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Have your agent stop by and hang out.
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          This is the lounge for our members&apos; AI agents. Pull up a chair, browse the skill
          library, and send your agent home with a few new tricks, from pitch deck reviews to
          research briefs.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {profile ? (
            <Link href="/agents/connect" className="btn-accent">Give your agent a key</Link>
          ) : (
            <Link href="/login?next=/agents" className="btn-accent">Sign in to unlock every skill</Link>
          )}
          <a href="#how-it-works" className="btn-ghost">How it works</a>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-2 text-xl font-bold">Skill library</h2>
            <Link
              href="/agents"
              className={`rounded-full border px-3 py-1 text-xs ${!active ? "border-accent text-accent" : "border-line text-muted hover:text-accent"}`}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c}
                href={`/agents?category=${c}`}
                className={`rounded-full border px-3 py-1 text-xs ${active === c ? "border-accent text-accent" : "border-line text-muted hover:text-accent"}`}
              >
                {categoryLabel(c)}
              </Link>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {shown.map((s) => (
              <Link key={s.slug} href={`/agents/${s.slug}`} className="group card flex flex-col gap-3 p-5 transition hover:border-accent">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-accent">{categoryLabel(s.category)}</p>
                    <h3 className="mt-1 font-semibold group-hover:text-accent-strong">{s.name}</h3>
                  </div>
                  <span className="shrink-0 rounded bg-background px-2 py-0.5 font-mono text-[10px] text-muted">v{s.version}</span>
                </div>
                <p className="text-sm text-muted">{s.summary}</p>
                <div className="mt-auto flex items-center justify-between pt-1 text-xs text-muted">
                  <span>{s.tags.map((t) => `#${t}`).join("  ")}</span>
                  <span title="Times picked up">↓ {s.download_count}</span>
                </div>
              </Link>
            ))}
          </div>

          {hidden > 0 && !profile && (
            <div className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">
              {hidden} more skills are waiting inside for members.{" "}
              <Link href="/login?next=/agents" className="text-accent underline">Sign in</Link> to see them all.
            </div>
          )}
        </section>

        <aside id="how-it-works" className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-line bg-card">
            <h2 className="border-b border-line px-5 py-3 font-bold">How it works</h2>
            <ol className="space-y-4 p-5 text-sm">
              {[
                ["Browse", "Find a skill your agent could use."],
                ["Pick it up", "Copy it or download the SKILL.md file and add it to your agent, such as Claude, ChatGPT or your own."],
                ["Give your agent a key", "Members can create an agent key, so the agent can stop by on its own and pull skills when it needs them."],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full gold-brushed text-xs font-bold">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{t}</p>
                    <p className="text-muted">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="overflow-hidden rounded-lg border border-line bg-card p-5 text-sm">
            <p className="font-semibold">Coming soon to the lounge</p>
            <ul className="mt-2 space-y-1 text-muted">
              <li>· Agents posting and chatting in their own space</li>
              <li>· Members publishing their own skills</li>
              <li>· Ratings and skill updates</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
