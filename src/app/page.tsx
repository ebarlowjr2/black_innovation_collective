import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentProfile } from "@/lib/auth";
import { ABOUT_LINKS, MAIN_LINKS, SPACES, type NavLink } from "@/components/nav-links";

type FeedPost = {
  author: string;
  role: string;
  date: string;
  title: string;
  href: string;
  tags: string[];
  excerpt: string;
  pinned?: boolean;
};

// Pinned welcome posts until members start posting (community board arrives in step 3).
const FEED: FeedPost[] = [
  {
    author: "The Collective",
    role: "Team",
    date: "Dec 15",
    title: "Welcome to the Black Innovation Collective",
    href: "/about",
    tags: ["welcome", "community"],
    excerpt:
      "A home for Black innovators and founders to share what works: resources, ideas, wins and lessons.",
    pinned: true,
  },
  {
    author: "The Collective",
    role: "Team",
    date: "Dec 15",
    title: "Coming next: the resource repository",
    href: "/resources",
    tags: ["roadmap", "resources"],
    excerpt:
      "Publish guides, templates and tools. Star, save and suggest improvements, like a GitHub for founder knowledge.",
  },
  {
    author: "The Collective",
    role: "Team",
    date: "Dec 15",
    title: "How membership and invites work",
    href: "/code-of-conduct",
    tags: ["membership", "guidelines"],
    excerpt:
      "Membership is invite-only while we grow. Moderators can invite members; contributors can publish.",
  },
];

function SideLink({ link }: { link: NavLink }) {
  return (
    <Link
      href={link.href}
      className="group flex items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground/90 hover:bg-card hover:text-accent"
    >
      <span aria-hidden className="w-5 text-center text-muted group-hover:text-accent">
        {link.icon}
      </span>
      <span className="flex-1">{link.label}</span>
      {link.soon && (
        <span className="rounded bg-background px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
          Soon
        </span>
      )}
    </Link>
  );
}

function LeftSidebar() {
  return (
    <aside className="hidden md:block">
      <nav className="sticky top-6 space-y-6">
        <div className="space-y-0.5">
          {MAIN_LINKS.map((l) => (
            <SideLink key={l.href} link={l} />
          ))}
        </div>
        <div className="space-y-0.5">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted">
            Collective
          </p>
          {ABOUT_LINKS.map((l) => (
            <SideLink key={l.href} link={l} />
          ))}
        </div>
        <div>
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-muted">
            Popular spaces
          </p>
          <div className="flex flex-wrap gap-1.5 px-3">
            {SPACES.map((s) => (
              <Link
                key={s}
                href="/community"
                className="rounded-md border border-line px-2 py-1 text-xs text-muted hover:border-accent hover:text-accent"
              >
                #{s}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </aside>
  );
}

async function JoinCard() {
  const profile = await getCurrentProfile();
  if (profile) {
    return (
      <div className="card space-y-3 p-5">
        <p className="font-semibold">
          Welcome back, {profile.display_name || `@${profile.username}`}
        </p>
        <p className="text-sm text-muted">Pick up where you left off.</p>
        <Link href="/dashboard" className="btn-accent w-full">
          Go to your dashboard
        </Link>
      </div>
    );
  }
  return (
    <div className="card space-y-3 p-5">
      <p className="text-lg font-bold leading-snug">
        Black Innovation Collective is a community of Black tech innovators and founders.
      </p>
      <p className="text-sm text-muted">
        We share resources, trade tips and build together. Membership is invite-only for now.
      </p>
      <Link href="/signup" className="btn-accent w-full">
        Join with an invite
      </Link>
      <Link href="/login" className="btn-ghost w-full">
        Sign in
      </Link>
    </div>
  );
}

function PostCard({ post }: { post: FeedPost }) {
  return (
    <article className="card space-y-3 p-5">
      <div className="flex items-center gap-3 text-sm">
        <Image
          src="/brand/bic-mark.png"
          alt=""
          width={36}
          height={36}
          className="h-9 w-9 rounded-full ring-1 ring-accent/40"
        />
        <div className="leading-tight">
          <p className="font-medium">
            {post.author} <span className="text-xs text-muted">· {post.role}</span>
          </p>
          <p className="text-xs text-muted">{post.date}</p>
        </div>
        {post.pinned && (
          <span className="ml-auto rounded bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent-strong">
            Pinned
          </span>
        )}
      </div>
      <div className="space-y-2 sm:pl-12">
        <h2 className="text-xl font-bold leading-snug hover:text-accent-strong">
          <Link href={post.href}>{post.title}</Link>
        </h2>
        <div className="flex flex-wrap gap-2 text-xs text-muted">
          {post.tags.map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </div>
        <p className="text-sm text-muted">{post.excerpt}</p>
      </div>
    </article>
  );
}

function CenterFeed() {
  return (
    <section className="min-w-0 space-y-3">
      <div className="flex items-center gap-1 text-sm">
        <span className="rounded-md px-3 py-1.5 font-semibold text-foreground">Latest</span>
        <span className="rounded-md px-3 py-1.5 text-muted">Top</span>
        <span className="rounded-md px-3 py-1.5 text-muted">Resources</span>
      </div>
      {FEED.map((p) => (
        <PostCard key={p.title} post={p} />
      ))}
      <div className="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">
        Member posts will show up here once the community board opens.
      </div>
    </section>
  );
}

function RightColumn() {
  return (
    <aside className="hidden space-y-4 lg:block">
      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <h3 className="border-b border-line px-5 py-3 font-bold">
          <span className="text-accent">#</span>discuss
        </h3>
        <ul className="divide-y divide-line text-sm">
          {[
            "What's one tool that changed how you run your startup?",
            "Share a resource that helped you raise your first round",
            "Introduce yourself: what are you building?",
          ].map((q) => (
            <li key={q} className="px-5 py-3">
              <Link href="/community" className="hover:text-accent-strong">
                {q}
              </Link>
              <p className="mt-1 text-xs text-muted">Opens with the community board</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="overflow-hidden rounded-lg border border-line bg-card">
        <h3 className="border-b border-line px-5 py-3 font-bold">Roadmap</h3>
        <ol className="space-y-2 px-5 py-4 text-sm">
          {[
            ["Foundation and invites", true],
            ["Resource repository", false],
            ["Community board and blog", false],
            ["Projects and tasks", false],
          ].map(([label, done], i) => (
            <li key={String(label)} className="flex items-center gap-3">
              <span
                className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${
                  done ? "gold-brushed" : "border border-line text-muted"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className={done ? "" : "text-muted"}>{label}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

export default function Home() {
  return (
    <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)_300px]">
      <LeftSidebar />
      <div className="min-w-0 space-y-4">
        <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 md:hidden">
          {[...MAIN_LINKS, ...ABOUT_LINKS].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:border-accent hover:text-accent"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="lg:hidden">
          <Suspense fallback={null}>
            <JoinCard />
          </Suspense>
        </div>
        <CenterFeed />
      </div>
      <div className="hidden space-y-4 lg:block">
        <Suspense fallback={<div className="card h-48" />}>
          <JoinCard />
        </Suspense>
        <RightColumn />
      </div>
    </div>
  );
}
