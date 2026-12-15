import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategory } from "@/lib/resource-catalog";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/resources/[category]">): Promise<Metadata> {
  const { category } = await params;
  return { title: getCategory(category)?.title ?? "Resources" };
}

function host(url: string) {
  return new URL(url).hostname.replace(/^www\./, "");
}

export default async function CategoryPage({ params }: PageProps<"/resources/[category]">) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) notFound();

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav className="sticky top-6 space-y-0.5">
          <Link href="/resources" className="mb-2 block px-3 text-xs font-semibold uppercase tracking-wider text-muted hover:text-accent">
            ← All resources
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/resources/${c.slug}`}
              aria-current={c.slug === cat.slug ? "page" : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-card hover:text-accent ${
                c.slug === cat.slug ? "bg-card font-semibold text-accent-strong" : "text-foreground/90"
              }`}
            >
              <span aria-hidden className="w-5 text-center font-mono text-xs text-muted">{c.icon}</span>
              {c.title}
            </Link>
          ))}
          <Link href="/research" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground/90 hover:bg-card hover:text-accent">
            <span aria-hidden className="w-5 text-center text-xs text-muted">✦</span>
            Research hub
          </Link>
        </nav>
      </aside>

      <div className="min-w-0 space-y-6">
        <div>
          <Link href="/resources" className="text-xs text-muted hover:text-accent lg:hidden">← All resources</Link>
          <div className="mt-1 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg gold-brushed font-mono font-bold">{cat.icon}</span>
            <div>
              <h1 className="text-2xl font-bold">{cat.title}</h1>
              <p className="text-sm text-muted">{cat.blurb}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {cat.items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group card flex flex-col gap-2 p-5 transition hover:border-accent"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold group-hover:text-accent-strong">{item.name}</h2>
                <span aria-hidden className="text-muted group-hover:text-accent">↗</span>
              </div>
              <p className="text-xs text-muted">{host(item.href)}</p>
              <p className="text-sm text-foreground/80">{item.description}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-1 text-xs text-muted">
                {item.tags.map((t) => (
                  <span key={t}>#{t}</span>
                ))}
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
