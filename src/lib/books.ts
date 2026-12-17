import { createClient } from "@/lib/supabase/server";

export type Book = {
  id: string;
  slug: string;
  title: string;
  author: string;
  year: number | null;
  isbn: string | null;
  cover_url: string | null;
  link_url: string | null;
  why: string;
  tags: string[];
};

export type BookStats = { review_count: number; avg_rating: number | null };

export type BookReview = {
  id: string;
  user_id: string;
  rating: number | null;
  body: string;
  created_at: string;
  updated_at: string;
  author: { username: string; display_name: string } | null;
};

export const BOOK_COLUMNS = "id, slug, title, author, year, isbn, cover_url, link_url, why, tags";

/** Cover image: an explicit URL wins, otherwise Open Library by ISBN (404s when it has none). */
export function coverSrc(b: Pick<Book, "cover_url" | "isbn">) {
  if (b.cover_url) return b.cover_url;
  if (b.isbn) return `https://covers.openlibrary.org/b/isbn/${b.isbn}-L.jpg?default=false`;
  return null;
}

/** Review counts and average rating per book. Safe for visitors: no review text or names. */
export async function getBookStats(): Promise<Map<string, BookStats>> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("book_review_stats");
  const rows = (data ?? []) as { book_id: string; review_count: number; avg_rating: number | null }[];
  return new Map(rows.map((r) => [r.book_id, { review_count: r.review_count, avg_rating: r.avg_rating === null ? null : Number(r.avg_rating) }]));
}

export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}
