import { cacheLife } from "next/cache";

export type TrendingPaper = {
  id: string;
  title: string;
  summary: string;
  authors: string[];
  upvotes: number;
  publishedAt: string;
};

/**
 * Today's trending papers from Hugging Face's public Daily Papers feed.
 * Cached for a few hours. Returns [] if the feed is unavailable, and the page
 * falls back to links.
 */
export async function getTrendingPapers(limit = 12): Promise<TrendingPaper[]> {
  "use cache";
  cacheLife("hours");
  try {
    const res = await fetch(`https://huggingface.co/api/daily_papers?limit=${limit}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data: unknown = await res.json();
    if (!Array.isArray(data)) return [];
    return data
      .map((item) => {
        const p = (item as { paper?: Record<string, unknown> }).paper ?? {};
        const authors = Array.isArray(p.authors)
          ? (p.authors as { name?: string }[]).map((a) => a.name ?? "").filter(Boolean)
          : [];
        return {
          id: String(p.id ?? ""),
          title: String(p.title ?? (item as { title?: string }).title ?? "").replace(/\s+/g, " ").trim(),
          summary: String(p.summary ?? "").replace(/\s+/g, " ").trim(),
          authors,
          upvotes: Number(p.upvotes ?? 0) || 0,
          publishedAt: String(p.publishedAt ?? (item as { publishedAt?: string }).publishedAt ?? ""),
        };
      })
      .filter((p) => /^[\w.\-/]+$/.test(p.id) && p.title)
      .sort((a, b) => b.upvotes - a.upvotes);
  } catch {
    return [];
  }
}
