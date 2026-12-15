import Link from "next/link";
import { signUp } from "@/app/auth/actions";

export const metadata = { title: "Join" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  return (
    <div className="mx-auto max-w-sm space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Join the collective</h1>
        <p className="mt-1 text-sm text-muted">Membership is invite-only for now.</p>
      </div>
      {get("error") && <p className="rounded-md border border-red-400/30 bg-red-500/15 p-3 text-sm text-red-200">{get("error")}</p>}
      <form action={signUp} className="card space-y-4">
        <div>
          <label className="label" htmlFor="invite_code">Invite code</label>
          <input className="input font-mono" id="invite_code" name="invite_code" defaultValue={get("invite")} />
        </div>
        <div>
          <label className="label" htmlFor="display_name">Your name</label>
          <input className="input" id="display_name" name="display_name" required maxLength={80} defaultValue={get("display_name")} />
        </div>
        <div>
          <label className="label" htmlFor="username">Username</label>
          <input className="input" id="username" name="username" required pattern="[a-z0-9_]{3,30}" title="3 to 30 lowercase letters, numbers or underscores" defaultValue={get("username")} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" defaultValue={get("email")} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input className="input" id="password" name="password" type="password" required minLength={10} autoComplete="new-password" />
        </div>
        <button className="btn-primary w-full">Create account</button>
      </form>
      <p className="text-center text-sm text-muted">
        Already a member? <Link className="text-accent-strong underline" href="/login">Sign in</Link>
      </p>
    </div>
  );
}
