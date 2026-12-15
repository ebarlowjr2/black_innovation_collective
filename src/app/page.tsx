import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";

const PILLARS = [
  {
    title: "Resource repository",
    body: "Guides, templates, tools and playbooks from founders who have done it. Star, save and improve them together.",
  },
  {
    title: "Community board",
    body: "Topic spaces to ask questions, share wins and trade tips, with threaded discussion and voting.",
  },
  {
    title: "Projects and tasks",
    body: "Find collaborators, organize work and ship together with project pages and task boards.",
  },
  {
    title: "Blog",
    body: "Stories, interviews and insights from the collective, open for anyone to read.",
  },
];

export default async function Home() {
  const profile = await getCurrentProfile();
  return (
    <div className="space-y-14">
      <section className="space-y-5 pt-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent-strong">
          Build together. Rise together.
        </p>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Where Black innovators and founders share what works.
        </h1>
        <p className="max-w-2xl text-lg text-muted">
          A home for our collective to share resources, discuss ideas and collaborate on
          projects. Part community board, part open repository.
        </p>
        <div className="flex gap-3">
          {profile ? (
            <Link href="/dashboard" className="btn-primary">Go to your dashboard</Link>
          ) : (
            <>
              <Link href="/signup" className="btn-primary">Join with an invite</Link>
              <Link href="/login" className="btn-ghost">Sign in</Link>
            </>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {PILLARS.map((p) => (
          <div key={p.title} className="card">
            <h2 className="font-semibold">{p.title}</h2>
            <p className="mt-2 text-sm text-muted">{p.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
