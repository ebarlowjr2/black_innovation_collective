"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/books";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

// Members: write or update their one review per book. The database sets the
// author from the session and blocks editing anyone else's review.
export async function saveReview(formData: FormData) {
  await requireRole("member");
  const slug = str(formData, "slug");
  if (!SLUG.test(slug)) return;
  const back = (q: string) => redirect(`/resources/books/${slug}?${q}#reviews`);

  const body = str(formData, "body").slice(0, 2000);
  const r = Number(str(formData, "rating"));
  const rating = Number.isInteger(r) && r >= 1 && r <= 5 ? r : null;
  if (!body) back("error=" + encodeURIComponent("Write a few words for your review."));

  const supabase = await createClient();
  const reviewId = str(formData, "review_id");
  if (reviewId) {
    const { error } = await supabase.from("book_reviews").update({ body, rating }).eq("id", reviewId);
    if (error) back("error=" + encodeURIComponent("Couldn't update your review. Try again."));
  } else {
    const { data: book } = await supabase.from("books").select("id").eq("slug", slug).single();
    if (!book) redirect("/resources/books");
    const { error } = await supabase.from("book_reviews").insert({ book_id: book.id, body, rating });
    if (error) back("error=" + encodeURIComponent("Couldn't post your review. You may have reviewed this book already."));
  }
  revalidatePath(`/resources/books/${slug}`);
  revalidatePath("/resources/books");
  back("saved=1");
}

// Authors delete their own review; moderators can remove any (enforced by RLS).
export async function deleteReview(formData: FormData) {
  await requireRole("member");
  const slug = str(formData, "slug");
  const supabase = await createClient();
  await supabase.from("book_reviews").delete().eq("id", str(formData, "review_id"));
  revalidatePath("/resources/books");
  if (SLUG.test(slug)) {
    revalidatePath(`/resources/books/${slug}`);
    redirect(`/resources/books/${slug}#reviews`);
  }
}

// Moderators and admins curate the shelf.
export async function addBook(formData: FormData) {
  await requireRole("moderator");
  const keep = {
    title: str(formData, "title"), author: str(formData, "author"), year: str(formData, "year"),
    isbn: str(formData, "isbn").replace(/[-\s]/g, "").toUpperCase(), cover_url: str(formData, "cover_url"),
    link_url: str(formData, "link_url"), why: str(formData, "why"), tags: str(formData, "tags"),
  };
  const fail = (msg: string): never => redirect(`/resources/books/new?${new URLSearchParams({ ...keep, error: msg })}`);

  if (!keep.title || !keep.author) fail("Add a title and author.");
  if (keep.isbn && !/^[0-9]{9}[0-9X]([0-9]{3})?$/.test(keep.isbn)) fail("ISBN should be 10 or 13 digits.");
  for (const u of [keep.cover_url, keep.link_url]) if (u && !/^https:\/\/\S+$/.test(u)) fail("Links must start with https://");
  const year = keep.year ? Number(keep.year) : null;
  if (year !== null && !(Number.isInteger(year) && year >= 1450 && year <= 2100)) fail("Check the year.");
  const slug = slugify(keep.title);
  if (!slug) fail("Use a title with letters or numbers.");

  const supabase = await createClient();
  const { error } = await supabase.from("books").insert({
    slug, title: keep.title.slice(0, 160), author: keep.author.slice(0, 160), year,
    isbn: keep.isbn || null, cover_url: keep.cover_url || null, link_url: keep.link_url || null,
    why: keep.why.slice(0, 1000), tags: keep.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 6),
  });
  if (error) fail(error.code === "23505" ? "That book is already on the shelf." : "Couldn't add the book. Check the details.");
  revalidatePath("/resources/books");
  redirect(`/resources/books/${slug}`);
}

export async function removeBook(formData: FormData) {
  await requireRole("moderator");
  const supabase = await createClient();
  await supabase.from("books").delete().eq("id", str(formData, "id"));
  revalidatePath("/resources/books");
  redirect("/resources/books");
}
