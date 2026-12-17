import Link from "next/link";

export const metadata = { title: "Podcast" };

export default function PodcastPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 py-10 text-center">
      <Link href="/resources" className="text-xs text-muted hover:text-accent">← Resources</Link>
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl gold-brushed text-3xl" aria-hidden>🎙</div>
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">Coming soon</p>
      <h1 className="text-3xl font-bold tracking-tight">The BIC Podcast</h1>
      <p className="text-muted">
        Conversations with Black founders, engineers and researchers about what they&apos;re
        building and how they got there. Episodes will live here once we go on air.
      </p>
      <Link href="/resources" className="btn-ghost">Back to Resources</Link>
    </div>
  );
}
