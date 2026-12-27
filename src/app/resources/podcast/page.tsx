import Link from "next/link";
import { PODCAST_CATEGORIES } from "@/lib/podcasts";

export const metadata = { title: "Podcasts" };

export default function PodcastPage() {
  return (
    <div className="space-y-8">
      <div>
        <Link href="/resources" className="text-xs text-muted hover:text-accent">← Resources</Link>
        <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-accent">Listen</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Podcasts</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Shows by and for Black scientists, engineers, technologists and founders. Pick one and
          press play.
        </p>
      </div>

      {PODCAST_CATEGORIES.length > 1 && (
        <nav className="flex flex-wrap gap-2 text-sm" aria-label="Podcast categories">
          {PODCAST_CATEGORIES.map((c) => (
            <a key={c.slug} href={`#${c.slug}`}
              className="rounded-full border border-line px-3 py-1 text-muted hover:text-foreground">
              {c.title}
            </a>
          ))}
        </nav>
      )}

      {PODCAST_CATEGORIES.map((c) => (
        <section key={c.slug} id={c.slug} aria-labelledby={`${c.slug}-title`} className="scroll-mt-6 space-y-4">
          <div className="flex items-baseline gap-3 border-b border-line pb-2">
            <h2 id={`${c.slug}-title`} className="text-xl font-bold">{c.title}</h2>
            <p className="text-xs text-muted">{c.shows.length} show{c.shows.length === 1 ? "" : "s"}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {c.shows.map((show) => (
              <li key={show.name} className="card flex flex-col gap-2 p-5">
                <h3 className="font-semibold">{show.name}</h3>
                {show.credit && <p className="text-xs text-muted">{show.credit}</p>}
                <p className="text-sm text-foreground/80">{show.description}</p>
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-sm font-medium">
                  {show.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer"
                      aria-label={`${show.name} on ${l.label}`}
                      className="text-accent hover:text-accent-strong hover:underline">
                      {l.label} <span aria-hidden>↗</span>
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
