import { requireRole, ROLE_INFO } from "@/lib/auth";

export const metadata = { title: "Dashboard" };

const COMING = [
  { title: "Resource repository", note: "Step 2" },
  { title: "Community board and blog", note: "Step 3" },
  { title: "Projects and tasks", note: "Step 4" },
];

export default async function Dashboard({ searchParams }: PageProps<"/dashboard">) {
  const profile = await requireRole("member");
  const { denied } = await searchParams;

  return (
    <div className="space-y-8">
      {denied && (
        <p className="rounded-md border border-accent/30 bg-accent/10 p-3 text-sm text-accent-strong">
          Your role doesn&apos;t include access to that page.
        </p>
      )}
      <div>
        <h1 className="text-3xl font-bold">
          Welcome, {profile.display_name || `@${profile.username}`}
        </h1>
        <p className="mt-2 text-muted">
          You&apos;re a <span className="font-semibold capitalize text-foreground">{profile.role}</span>.{" "}
          {ROLE_INFO[profile.role]}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {COMING.map((c) => (
          <div key={c.title} className="card">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-strong">
              Coming in {c.note}
            </p>
            <h2 className="mt-2 font-semibold">{c.title}</h2>
          </div>
        ))}
      </div>
    </div>
  );
}
