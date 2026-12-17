import Link from "next/link";
import { atLeast, getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { BOOK_COLUMNS, coverSrc, getBookStats, type Book } from "@/lib/books";
import { BookCover, Stars } from "@/components/book-cover";

export const metadata = { title: "Books Vetted by Us" };

export default async function BooksPage({ searchParams }: PageProps<"/resources/books">) {
  const sp = await searchParams;
  const tag = typeof sp.tag === "string" ? sp.tag : "";
  const [me, stats, supabase] = await Promise.all([getCurrentProfile(), getBookStats(), createClient()]);
  const { data } = await supabase.from("books").select(BOOK_COLUMNS).order("created_at", { ascending: false }).order("title");
  const all = (data ?? []) as Book[];
  const books = tag ? all.filter((b) => b.tags.includes(tag)) : all;
  const tags = [...new Set(all.flatMap((b) => b.tags))].sort();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/resources" className="text-xs text-muted hover:text-accent">← Resources</Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Library</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">Books Vetted by Us</h1>
            <p className="mt-2 max-w-2xl text-muted">
              Reads the collective stands behind, on building, funding and the tech that shapes our
              communities. Open a book to see why it made the shelf and what members think.
            </p>
          </div>
          {me && atLeast(me.role, "moderator") && (
            <Link href="/resources/books/new" className="btn-accent">Add a book</Link>
          )}
        </div>
      </div>

      {tags.length > 0 && (
        <nav className="flex flex-wrap gap-2 text-sm" aria-label="Filter by topic">
          <Link href="/resources/books" className={`rounded-full border px-3 py-1 ${!tag ? "border-accent text-accent" : "border-line text-muted hover:text-foreground"}`}>All</Link>
          {tags.map((t) => (
            <Link key={t} href={`/resources/books?tag=${encodeURIComponent(t)}`}
              className={`rounded-full border px-3 py-1 ${tag === t ? "border-accent text-accent" : "border-line text-muted hover:text-foreground"}`}>
              #{t}
            </Link>
          ))}
        </nav>
      )}

      {books.length === 0 ? (
        <p className="card text-center text-muted">No books here yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {books.map((b) => {
            const s = stats.get(b.id);
            return (
              <li key={b.id}>
                <Link href={`/resources/books/${b.slug}`} className="group block space-y-2">
                  <div className="transition group-hover:-translate-y-1">
                    <BookCover src={coverSrc(b)} title={b.title} author={b.author} />
                  </div>
                  <div>
                    <p className="font-semibold leading-snug group-hover:text-accent-strong">{b.title}</p>
                    <p className="text-xs text-muted">{b.author}{b.year ? ` · ${b.year}` : ""}</p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-muted">
                      {s ? (<><Stars value={s.avg_rating} /> <span>{s.review_count} review{s.review_count === 1 ? "" : "s"}</span></>) : <span>No reviews yet</span>}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {!me && (
        <p className="text-center text-sm text-muted">
          <Link href="/login?next=/resources/books" className="text-accent hover:underline">Sign in</Link> to read members&apos; reviews and add your own.
        </p>
      )}
    </div>
  );
}
