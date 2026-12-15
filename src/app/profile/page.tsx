import { requireRole } from "@/lib/auth";
import { updateProfile } from "./actions";

export const metadata = { title: "Your profile" };

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const me = await requireRole("member");
  const { error, saved } = await searchParams;

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold">Your profile</h1>
      {typeof error === "string" && <p className="rounded-md border border-red-400/30 bg-red-500/15 p-3 text-sm text-red-200">{error}</p>}
      {saved && <p className="rounded-md border border-emerald-400/30 bg-emerald-500/15 p-3 text-sm text-emerald-200">Saved.</p>}
      <form action={updateProfile} className="card space-y-4">
        <div>
          <label className="label" htmlFor="display_name">Name</label>
          <input className="input" id="display_name" name="display_name" maxLength={80} defaultValue={me.display_name} />
        </div>
        <div>
          <label className="label" htmlFor="username">Username</label>
          <input className="input" id="username" name="username" required pattern="[a-z0-9_]{3,30}" defaultValue={me.username} />
        </div>
        <div>
          <label className="label" htmlFor="bio">Bio</label>
          <textarea className="input min-h-28" id="bio" name="bio" maxLength={1000} defaultValue={me.bio} />
        </div>
        <div>
          <label className="label" htmlFor="avatar_url">Photo link (optional)</label>
          <input className="input" id="avatar_url" name="avatar_url" type="url" placeholder="https://" defaultValue={me.avatar_url ?? ""} />
        </div>
        <p className="text-xs text-muted">
          Role: <span className="capitalize">{me.role}</span>. Only admins can change roles.
        </p>
        <button className="btn-primary">Save</button>
      </form>
    </div>
  );
}
