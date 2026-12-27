import Link from "next/link";
import { PODCAST_CATEGORIES, PODCAST_COUNT } from "@/lib/podcasts";
import { CATEGORIES } from "@/lib/resource-catalog";

export const metadata = { title: "Resources" };

export default function ResourcesPage() {
  const total = CATEGORIES.reduce((n, c) => n + c.items.length, 0);
  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card via-header to-background px-6 py-10 sm:px-10">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-teal/30 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Resources</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">The collective&apos;s toolkit</h1>
        <p className="mt-3 max-w-2xl text-muted">
          {total} hand-picked repos, scripts, links and courses to help you learn, build and fund
          what&apos;s next. Pick a category to dive in.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/resources/${c.slug}`}
            className="group card flex flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:border-accent"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-lg gold-brushed font-mono text-base font-bold">
                {c.icon}
              </span>
              <div>
                <h2 className="text-lg font-bold group-hover:text-accent-strong">{c.title}</h2>
                <p className="text-xs text-muted">{c.items.length} resources</p>
              </div>
            </div>
            <p className="text-sm text-muted">{c.blurb}</p>
            <ul className="mt-auto space-y-1 border-t border-line pt-3 text-sm text-foreground/80">
              {c.items.slice(0, 3).map((i) => (
                <li key={i.name} className="truncate">· {i.name}</li>
              ))}
            </ul>
            <span className="text-sm font-medium text-accent">Explore all {c.items.length} →</span>
          </Link>
        ))}

        <Link
          href="/resources/books"
          className="group card flex flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:border-accent"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg gold-brushed text-lg" aria-hidden>📚</span>
            <div>
              <h2 className="text-lg font-bold group-hover:text-accent-strong">Books Vetted by Us</h2>
              <p className="text-xs text-muted">Reviewed by members</p>
            </div>
          </div>
          <p className="text-sm text-muted">
            The reads we stand behind on building, funding and tech&apos;s impact, with honest member reviews.
          </p>
          <span className="mt-auto text-sm font-medium text-accent">Browse the shelf →</span>
        </Link>

        <Link
          href="/resources/podcast"
          className="group card flex flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:border-accent"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg gold-brushed text-lg" aria-hidden>🎙</span>
            <div>
              <h2 className="text-lg font-bold group-hover:text-accent-strong">Podcasts</h2>
              <p className="text-xs text-muted">{PODCAST_COUNT} shows</p>
            </div>
          </div>
          <p className="text-sm text-muted">
            Shows by and for Black scientists, engineers, technologists and founders. Now listed:{" "}
            {PODCAST_CATEGORIES.map((c) => c.title).join(", ")}.
          </p>
          <span className="mt-auto text-sm font-medium text-accent">Browse the shows →</span>
        </Link>

        <Link
          href="/research"
          className="group card flex flex-col gap-4 border-dashed p-6 transition hover:-translate-y-0.5 hover:border-accent"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg border border-line text-base font-bold text-accent">
              ✦
            </span>
            <div>
              <h2 className="text-lg font-bold group-hover:text-accent-strong">Research hub</h2>
              <p className="text-xs text-muted">Updated every few hours</p>
            </div>
          </div>
          <p className="text-sm text-muted">
            Trending papers, new research by field, and the best places to publish your own work.
          </p>
          <span className="mt-auto text-sm font-medium text-accent">Go to the Research hub →</span>
        </Link>
      </section>

      <p className="text-center text-sm text-muted">
        Soon, members will be able to add resources, star favorites and suggest improvements.
      </p>
    </div>
  );
}
