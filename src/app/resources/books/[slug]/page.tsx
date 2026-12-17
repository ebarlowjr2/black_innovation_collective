import Link from "next/link";
import { notFound } from "next/navigation";
import { atLeast, getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { BOOK_COLUMNS, coverSrc, getBookStats, type Book, type BookReview } from "@/lib/books";
import { BookCover, Stars } from "@/components/book-cover";
import { deleteReview, removeBook, saveReview } from "../actions";

export async function generateMetadata({ params }: PageProps<"/resources/books/[slug]">) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("books").select("title, author").eq("slug", slug).maybeSingle();
  return { title: data ? `${data.title} by ${data.author}` : "Book" };
}

const fmt = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default async function BookPage({ params, searchParams }: PageProps<"/resources/books/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data }, me, stats] = await Promise.all([
    supabase.from("books").select(BOOK_COLUMNS).eq("slug", slug).maybeSingle(),
    getCurrentProfile(),
    getBookStats(),
  ]);
  const book = data as Book | null;
  if (!book) notFound();
  const s = stats.get(book.id);

  let reviews: BookReview[] = [];
  if (me) {
    const { data: rows } = await supabase
      .from("book_reviews")
      .select("id, user_id, rating, body, created_at, updated_at, author:profiles!book_reviews_user_id_fkey(username, display_name)")
      .eq("book_id", book.id)
      .order("created_at", { ascending: false });
    reviews = (rows ?? []) as unknown as BookReview[];
  }
  const mine = me ? reviews.find((r) => r.user_id === me.id) : undefined;
  const others = reviews.filter((r) => r !== mine);
  const isMod = !!me && atLeast(me.role, "moderator");
  const error = typeof sp.error === "string" ? sp.error : "";

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <Link href="/resources/books" className="text-xs text-muted hover:text-accent">← Books Vetted by Us</Link>

      <section className="grid gap-8 sm:grid-cols-[14rem_1fr]">
        <BookCover src={coverSrc(book)} title={book.title} author={book.author} size="lg" />
        <div className="space-y-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{book.title}</h1>
            <p className="mt-1 text-muted">by <span className="text-foreground">{book.author}</span>{book.year ? ` · ${book.year}` : ""}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              {s ? (<><Stars value={s.avg_rating} className="text-base" /> {s.avg_rating !== null && <span>{s.avg_rating.toFixed(1)}</span>} <span>· {s.review_count} member review{s.review_count === 1 ? "" : "s"}</span></>) : "No member reviews yet"}
            </p>
          </div>
          {book.why && (
            <div className="card border-l-4 border-l-accent">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">Why we vetted it</p>
              <p className="mt-2">{book.why}</p>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {book.tags.map((t) => (
              <Link key={t} href={`/resources/books?tag=${encodeURIComponent(t)}`} className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:text-accent">#{t}</Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            {book.link_url && (
              <a href={book.link_url} target="_blank" rel="noopener noreferrer" className="btn-primary">Find this book ↗</a>
            )}
            {isMod && (
              <form action={removeBook}>
                <input type="hidden" name="id" value={book.id} />
                <button className="btn-ghost text-danger">Remove from shelf</button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section id="reviews" className="space-y-4">
        <h2 className="text-xl font-bold">Member reviews</h2>

        {!me ? (
          <div className="card text-center text-muted">
            Reviews are for members.{" "}
            <Link href={`/login?next=/resources/books/${book.slug}`} className="text-accent hover:underline">Sign in</Link>{" "}
            to read them and share your own take.
          </div>
        ) : (
          <>
            {error && <p className="alert-error">{error}</p>}
            {sp.saved && !error && <p className="alert-success">Your review is posted. Thanks for adding to the shelf.</p>}
            <form action={saveReview} className="card space-y-3">
              <input type="hidden" name="slug" value={book.slug} />
              {mine && <input type="hidden" name="review_id" value={mine.id} />}
              <p className="font-semibold">{mine ? "Edit your review" : "Write a review"}</p>
              <fieldset className="flex flex-wrap items-center gap-3 text-sm">
                <legend className="sr-only">Rating</legend>
                <span className="text-muted">Your rating:</span>
                {[5, 4, 3, 2, 1].map((n) => (
                  <label key={n} className="flex cursor-pointer items-center gap-1">
                    <input type="radio" name="rating" value={n} defaultChecked={mine?.rating === n} className="accent-[var(--color-accent)]" />
                    <span className="text-accent">{"★".repeat(n)}</span>
                  </label>
                ))}
                <label className="flex cursor-pointer items-center gap-1 text-muted">
                  <input type="radio" name="rating" value="" defaultChecked={!mine?.rating} /> No rating
                </label>
              </fieldset>
              <textarea name="body" required maxLength={2000} rows={4} className="input" defaultValue={mine?.body ?? ""}
                placeholder="What did you take away from it? Who should read it?" />
              <div className="flex gap-3">
                <button className="btn-accent">{mine ? "Update review" : "Post review"}</button>
              </div>
            </form>

            {mine && <ReviewCard r={mine} slug={book.slug} canDelete label="Your review" />}
            {others.map((r) => <ReviewCard key={r.id} r={r} slug={book.slug} canDelete={isMod} />)}
            {reviews.length === 0 && <p className="text-sm text-muted">Be the first to review this one.</p>}
          </>
        )}
      </section>
    </div>
  );
}

function ReviewCard({ r, slug, canDelete, label }: { r: BookReview; slug: string; canDelete?: boolean; label?: string }) {
  return (
    <article className="card space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p>
          <span className="font-semibold">{r.author?.display_name || r.author?.username || "Member"}</span>{" "}
          {r.author && <span className="text-muted">@{r.author.username}</span>}
          {label && <span className="ml-2 rounded bg-accent/15 px-2 py-0.5 text-xs text-accent-strong">{label}</span>}
        </p>
        <p className="flex items-center gap-2 text-xs text-muted">
          <Stars value={r.rating} /> {fmt(r.created_at)}{r.updated_at !== r.created_at && " (edited)"}
        </p>
      </div>
      <p className="whitespace-pre-line text-foreground/90">{r.body}</p>
      {canDelete && (
        <form action={deleteReview}>
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="review_id" value={r.id} />
          <button className="text-xs text-muted hover:text-danger">Delete</button>
        </form>
      )}
    </article>
  );
}
