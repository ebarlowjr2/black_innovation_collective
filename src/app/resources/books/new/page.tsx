import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { addBook } from "../actions";

export const metadata = { title: "Add a book" };

export default async function NewBookPage({ searchParams }: PageProps<"/resources/books/new">) {
  await requireRole("moderator");
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/resources/books" className="text-xs text-muted hover:text-accent">← Books Vetted by Us</Link>
        <h1 className="mt-2 text-2xl font-bold">Add a book to the shelf</h1>
        <p className="mt-1 text-sm text-muted">Add the ISBN and we&apos;ll pull the cover automatically.</p>
      </div>
      {get("error") && <p className="alert-error">{get("error")}</p>}
      <form action={addBook} className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="title">Title</label>
            <input className="input" id="title" name="title" required maxLength={160} defaultValue={get("title")} />
          </div>
          <div>
            <label className="label" htmlFor="author">Author</label>
            <input className="input" id="author" name="author" required maxLength={160} defaultValue={get("author")} />
          </div>
          <div>
            <label className="label" htmlFor="isbn">ISBN</label>
            <input className="input" id="isbn" name="isbn" maxLength={17} placeholder="978…" defaultValue={get("isbn")} />
          </div>
          <div>
            <label className="label" htmlFor="year">Year</label>
            <input className="input" id="year" name="year" type="number" min={1450} max={2100} defaultValue={get("year")} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="why">Why we vetted it</label>
          <textarea className="input" id="why" name="why" rows={3} maxLength={1000} defaultValue={get("why")} />
        </div>
        <div>
          <label className="label" htmlFor="link_url">Where to get it (optional)</label>
          <input className="input" id="link_url" name="link_url" type="url" pattern="https://.*" placeholder="https://" defaultValue={get("link_url")} />
        </div>
        <div>
          <label className="label" htmlFor="cover_url">Cover image link (optional, overrides the ISBN cover)</label>
          <input className="input" id="cover_url" name="cover_url" type="url" pattern="https://.*" placeholder="https://" defaultValue={get("cover_url")} />
        </div>
        <div>
          <label className="label" htmlFor="tags">Topics (comma separated, up to 6)</label>
          <input className="input" id="tags" name="tags" placeholder="founders, fundraising" defaultValue={get("tags")} />
        </div>
        <button className="btn-accent">Add to shelf</button>
      </form>
    </div>
  );
}
