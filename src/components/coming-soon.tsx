import Link from "next/link";

export function ComingSoon({ title, body, step }: { title: string; body: string; step?: string }) {
  return (
    <div className="mx-auto max-w-xl space-y-4 py-16 text-center">
      {step && (
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">{step}</p>
      )}
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-muted">{body}</p>
      <Link href="/" className="btn-ghost">Back to home</Link>
    </div>
  );
}
