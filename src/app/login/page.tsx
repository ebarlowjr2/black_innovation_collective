import Link from "next/link";
import { signIn } from "@/app/auth/actions";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const error = typeof sp.error === "string" ? sp.error : null;
  const next = typeof sp.next === "string" ? sp.next : "/dashboard";

  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-2xl font-bold">Sign in</h1>
      {error && <p className="rounded-md border border-red-400/30 bg-red-500/15 p-3 text-sm text-red-200">{error}</p>}
      <form action={signIn} className="card space-y-4">
        <input type="hidden" name="next" value={next} />
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input className="input" id="password" name="password" type="password" required autoComplete="current-password" />
        </div>
        <button className="btn-primary w-full">Sign in</button>
      </form>
      <p className="text-center text-sm text-muted">
        Have an invite? <Link className="text-accent-strong underline" href="/signup">Join here</Link>
      </p>
    </div>
  );
}
