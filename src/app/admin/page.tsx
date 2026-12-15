import { headers } from "next/headers";
import { ROLES, ROLE_INFO, atLeast, requireRole, type Profile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { changeRole, createInvite, revokeInvite } from "./actions";

export const metadata = { title: "Admin" };

type Invite = {
  code: string;
  role: string;
  note: string;
  max_uses: number;
  uses: number;
  expires_at: string;
  revoked: boolean;
};

type AuditEntry = {
  id: number;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
  actor: { username: string } | null;
};

function inviteStatus(i: Invite) {
  if (i.revoked) return "Revoked";
  if (new Date(i.expires_at) < new Date()) return "Expired";
  if (i.uses >= i.max_uses) return "Used up";
  return "Active";
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const me = await requireRole("moderator");
  const isAdmin = atLeast(me.role, "admin");
  const { error } = await searchParams;
  const supabase = await createClient();
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;

  const [{ data: members }, { data: invites }, { data: audit }] = await Promise.all([
    supabase.from("profiles").select("id, username, display_name, role, created_at").order("created_at"),
    supabase.from("invites").select("*").order("created_at", { ascending: false }).limit(50),
    isAdmin
      ? supabase
          .from("audit_log")
          .select("id, action, details, created_at, actor:profiles!audit_log_actor_id_fkey(username)")
          .order("created_at", { ascending: false })
          .limit(25)
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-bold">Admin</h1>
      {typeof error === "string" && <p className="rounded-md border border-red-400/30 bg-red-500/15 p-3 text-sm text-red-200">{error}</p>}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Invites</h2>
        <form action={createInvite} className="card grid gap-4 sm:grid-cols-5 sm:items-end">
          <div>
            <label className="label" htmlFor="role">Role</label>
            <select className="input" id="role" name="role" defaultValue="member">
              {ROLES.filter((r) => isAdmin || r === "member").map((r) => (
                <option key={r} value={r} className="capitalize">{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="max_uses">Uses</label>
            <input className="input" id="max_uses" name="max_uses" type="number" min={1} max={500} defaultValue={1} />
          </div>
          <div>
            <label className="label" htmlFor="days">Expires in (days)</label>
            <input className="input" id="days" name="days" type="number" min={1} max={90} defaultValue={14} />
          </div>
          <div>
            <label className="label" htmlFor="note">Note</label>
            <input className="input" id="note" name="note" placeholder="Who it's for" />
          </div>
          <button className="btn-accent">Create invite</button>
        </form>
        <div className="overflow-x-auto rounded-lg border border-line bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr><th className="p-3">Link</th><th className="p-3">Role</th><th className="p-3">Note</th><th className="p-3">Used</th><th className="p-3">Status</th><th className="p-3" /></tr>
            </thead>
            <tbody>
              {(invites as Invite[] | null)?.map((i) => {
                const status = inviteStatus(i);
                return (
                  <tr key={i.code} className="border-b border-line last:border-0">
                    <td className="p-3 font-mono text-xs break-all">{`${origin}/signup?invite=${i.code}`}</td>
                    <td className="p-3 capitalize">{i.role}</td>
                    <td className="p-3">{i.note}</td>
                    <td className="p-3">{i.uses}/{i.max_uses}</td>
                    <td className="p-3">{status}</td>
                    <td className="p-3">
                      {status === "Active" && (
                        <form action={revokeInvite}>
                          <input type="hidden" name="code" value={i.code} />
                          <button className="text-red-300 hover:underline">Revoke</button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!invites?.length && <tr><td className="p-3 text-muted" colSpan={6}>No invites yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Members and roles</h2>
        <ul className="grid gap-1 text-sm text-muted sm:grid-cols-2">
          {ROLES.map((r) => <li key={r}><span className="font-medium capitalize text-foreground">{r}:</span> {ROLE_INFO[r]}</li>)}
        </ul>
        <div className="overflow-x-auto rounded-lg border border-line bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr><th className="p-3">Member</th><th className="p-3">Joined</th><th className="p-3">Role</th></tr>
            </thead>
            <tbody>
              {(members as Profile[] | null)?.map((m) => (
                <tr key={m.id} className="border-b border-line last:border-0">
                  <td className="p-3">{m.display_name || m.username} <span className="text-muted">@{m.username}</span></td>
                  <td className="p-3">{new Date(m.created_at).toLocaleDateString()}</td>
                  <td className="p-3">
                    {isAdmin && m.id !== me.id ? (
                      <form action={changeRole} className="flex gap-2">
                        <input type="hidden" name="user_id" value={m.id} />
                        <select className="input w-36" name="role" defaultValue={m.role}>
                          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                        <button className="btn-ghost">Save</button>
                      </form>
                    ) : (
                      <span className="capitalize">{m.role}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {isAdmin && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Recent activity</h2>
          <ul className="divide-y divide-line rounded-lg border border-line bg-card text-sm">
            {(audit as AuditEntry[] | null)?.map((a) => (
              <li key={a.id} className="flex gap-4 p-3">
                <span className="w-40 shrink-0 text-muted">{new Date(a.created_at).toLocaleString()}</span>
                <span className="font-medium">{a.action}</span>
                <span className="text-muted">
                  {a.actor ? `by @${a.actor.username} ` : ""}{JSON.stringify(a.details)}
                </span>
              </li>
            ))}
            {!audit?.length && <li className="p-3 text-muted">Nothing yet.</li>}
          </ul>
        </section>
      )}
    </div>
  );
}
