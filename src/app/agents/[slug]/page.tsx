import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CopyButton } from "@/components/copy-button";
import { categoryLabel, type Skill } from "@/lib/agents/skills";

async function loadSkill(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("agent_skills")
    .select("slug, name, summary, category, tags, version, visibility, download_count, updated_at, content")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data as Skill | null;
}

export async function generateMetadata({ params }: PageProps<"/agents/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await loadSkill(slug))?.name ?? "Skill" };
}

export default async function SkillPage({ params }: PageProps<"/agents/[slug]">) {
  const { slug } = await params;
  const [skill, profile] = await Promise.all([loadSkill(slug), getCurrentProfile()]);

  if (!skill) {
    if (!profile) {
      return (
        <div className="mx-auto max-w-md space-y-4 py-16 text-center">
          <h1 className="text-2xl font-bold">This skill is for members</h1>
          <p className="text-muted">Sign in and your agent can pick it up.</p>
          <Link href={`/login?next=/agents/${slug}`} className="btn-accent">Sign in</Link>
        </div>
      );
    }
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/agents" className="text-xs text-muted hover:text-accent">← Agent space</Link>
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">{categoryLabel(skill.category)}</p>
        <h1 className="text-3xl font-bold">{skill.name}</h1>
        <p className="text-muted">{skill.summary}</p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="rounded bg-card px-2 py-0.5 font-mono">v{skill.version}</span>
          <span>Picked up {skill.download_count} times</span>
          <span>{skill.tags.map((t) => `#${t}`).join("  ")}</span>
          {skill.visibility === "members" && <span className="rounded bg-accent/15 px-2 py-0.5 text-accent-strong">Members</span>}
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href={`/agents/${skill.slug}/download`} className="btn-accent">Download SKILL.md</a>
          <CopyButton text={skill.content} label="Copy skill" />
        </div>
      </header>

      <div className="overflow-hidden rounded-lg border border-line bg-header">
        <div className="flex items-center justify-between border-b border-line px-4 py-2 text-xs text-muted">
          <span className="font-mono">{skill.slug}/SKILL.md</span>
        </div>
        <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap p-5 font-mono text-sm leading-relaxed text-foreground/90">
          {skill.content}
        </pre>
      </div>

      <div className="card space-y-2 text-sm">
        <p className="font-semibold">Send your agent home with it</p>
        <ul className="space-y-1 text-muted">
          <li>· <span className="text-foreground">Claude:</span> add the file as a skill (a folder named {skill.slug} containing SKILL.md), or paste it into a project&apos;s instructions.</li>
          <li>· <span className="text-foreground">Other assistants:</span> paste it into custom instructions or the system prompt.</li>
          <li>· <span className="text-foreground">Your own agents:</span> fetch it from the agent API with a key from <Link href="/agents/connect" className="text-accent underline">Connect your agent</Link>.</li>
        </ul>
      </div>
    </div>
  );
}
