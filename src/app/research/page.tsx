import Link from "next/link";
import { Suspense } from "react";
import { getTrendingPapers, type TrendingPaper } from "@/lib/research";
import { DISCOVER, FIELDS, PUBLISH_SITES } from "@/components/research-links";

export const metadata = { title: "Research hub" };

function authorLine(authors: string[]) {
  if (authors.length === 0) return "";
  if (authors.length <= 3) return authors.join(", ");
  return `${authors.slice(0, 3).join(", ")} +${authors.length - 3} more`;
}

function PaperCard({ paper, rank }: { paper: TrendingPaper; rank: number }) {
  const date = paper.publishedAt
    ? new Date(paper.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";
  return (
    <article className="card flex gap-4 p-5">
      <div className="flex w-12 shrink-0 flex-col items-center gap-1 pt-1">
        <span className="text-xs font-semibold text-muted">#{rank}</span>
        <span className="rounded-md bg-accent/15 px-2 py-1 text-sm font-bold text-accent-strong" title="Community upvotes">
          ▲ {paper.upvotes}
        </span>
      </div>
      <div className="min-w-0 space-y-2">
        <h3 className="text-lg font-bold leading-snug">
          <a href={`https://huggingface.co/papers/${paper.id}`} target="_blank" rel="noopener noreferrer" className="hover:text-accent-strong">
            {paper.title}
          </a>
        </h3>
        <p className="text-xs text-muted">
          {authorLine(paper.authors)}
          {date && ` · ${date}`}
        </p>
        <p className="line-clamp-3 text-sm text-muted">{paper.summary}</p>
        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          <a href={`https://arxiv.org/abs/${paper.id}`} target="_blank" rel="noopener noreferrer" className="rounded-md border border-line px-2.5 py-1 hover:border-accent hover:text-accent">
            Paper
          </a>
          <a href={`https://arxiv.org/pdf/${paper.id}`} target="_blank" rel="noopener noreferrer" className="rounded-md border border-line px-2.5 py-1 hover:border-accent hover:text-accent">
            PDF
          </a>
          <a href={`https://huggingface.co/papers/${paper.id}`} target="_blank" rel="noopener noreferrer" className="rounded-md border border-line px-2.5 py-1 hover:border-accent hover:text-accent">
            Code, models and discussion
          </a>
        </div>
      </div>
    </article>
  );
}

async function TrendingList() {
  const papers = await getTrendingPapers(12);
  if (papers.length === 0) {
    return (
      <div className="card space-y-3 text-sm text-muted">
        <p>Trending papers couldn&apos;t be loaded right now. Browse them directly:</p>
        <div className="flex flex-wrap gap-2">
          {DISCOVER.map((d) => (
            <a key={d.name} href={d.href} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              {d.name}
            </a>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {papers.map((p, i) => (
        <PaperCard key={p.id} paper={p} rank={i + 1} />
      ))}
    </div>
  );
}

export default function ResearchHub() {
  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card via-header to-background px-6 py-10 sm:px-10">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-teal/30 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Research hub</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Trending research, in one place</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Keep up with the papers people are talking about, explore new work by field, and find the
          right place to publish your own research.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0 space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Trending papers</h2>
              <p className="text-xs text-muted">
                Most upvoted on{" "}
                <a href="https://huggingface.co/papers" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">
                  Hugging Face Daily Papers
                </a>
                , refreshed every few hours.
              </p>
            </div>
          </div>
          <Suspense
            fallback={
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="card h-36 animate-pulse" />
                ))}
              </div>
            }
          >
            <TrendingList />
          </Suspense>
        </section>

        <aside className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-line bg-card">
            <h2 className="border-b border-line px-5 py-3 font-bold">
              Where to <span className="text-accent">publish</span>
            </h2>
            <ul className="divide-y divide-line text-sm">
              {PUBLISH_SITES.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="block px-5 py-3 hover:bg-header">
                    <span className="font-medium text-foreground">{s.name} ↗</span>
                    <span className="mt-0.5 block text-xs text-muted">{s.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-lg border border-line bg-card">
            <h2 className="border-b border-line px-5 py-3 font-bold">Browse new papers by field</h2>
            <div className="flex flex-wrap gap-1.5 p-4">
              {FIELDS.map((f) => (
                <a key={f.label} href={f.href} target="_blank" rel="noopener noreferrer" className="rounded-md border border-line px-2 py-1 text-xs text-muted hover:border-accent hover:text-accent">
                  {f.label}
                </a>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-line bg-card">
            <h2 className="border-b border-line px-5 py-3 font-bold">Find and explore</h2>
            <ul className="space-y-2 p-5 text-sm">
              {DISCOVER.map((d) => (
                <li key={d.name}>
                  <a href={d.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                    {d.name} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <p className="px-1 text-xs text-muted">
            Coming later: members can share and discuss papers here, and save them to their library.{" "}
            <Link href="/community" className="underline hover:text-accent">Community board</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
