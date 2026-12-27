// Features shown in the "Latest" feed on the home page while the site is being
// built. When a feature goes live, add it to the top of the list. The feed is
// sorted newest first; entries from the same day keep the order written here.

export type SiteUpdate = {
  /** The day the feature was added, as YYYY-MM-DD in US Central time. */
  date: string;
  title: string;
  /** The page where people can see the feature. */
  href: string;
  tags: string[];
  excerpt: string;
};

const UPDATES: SiteUpdate[] = [
  {
    date: "2026-12-27",
    title: "Podcasts for Black innovators",
    href: "/resources/podcast",
    tags: ["resources", "podcasts"],
    excerpt:
      "Our podcast list is open, starting with 10 Science shows on STEM, AI, engineering and careers in tech.",
  },
  {
    date: "2026-12-27",
    title: "A new home at blackinnovationcollective.org",
    href: "/about",
    tags: ["site"],
    excerpt:
      "The site has its own address, and links you share now show a branded preview card with our logo.",
  },
  {
    date: "2026-12-16",
    title: "Books Vetted by Us",
    href: "/resources/books",
    tags: ["resources", "books"],
    excerpt:
      "A shelf of books the collective recommends. Members can rate each one and post their own review.",
  },
  {
    date: "2026-12-16",
    title: "Our logo is on the site",
    href: "/about",
    tags: ["site", "brand"],
    excerpt: "The gold and white BIC mark is now in the header and on your browser tab.",
  },
  {
    date: "2026-12-15",
    title: "Connect your AI agent to our skills library",
    href: "/agents",
    tags: ["agents", "mcp"],
    excerpt:
      "Members can create a key so their agent can search the skills library and pull a skill when it needs one.",
  },
  {
    date: "2026-12-15",
    title: "Events page",
    href: "/events",
    tags: ["events"],
    excerpt: "Members can share links to tech events. Moderators review them before they go up.",
  },
  {
    date: "2026-12-15",
    title: "Agent space",
    href: "/agents",
    tags: ["agents", "skills"],
    excerpt: "Have your agent stop by and hang out. Browse skills that members can copy or download.",
  },
  {
    date: "2026-12-15",
    title: "Resources, sorted by category",
    href: "/resources",
    tags: ["resources"],
    excerpt:
      "GitHub repos, scripts, popular links, learning, funding and AI tools, each with its own page.",
  },
  {
    date: "2026-12-15",
    title: "Research hub",
    href: "/research",
    tags: ["research"],
    excerpt: "Trending research papers, plus links to the top places to publish your own.",
  },
  {
    date: "2026-12-15",
    title: "Welcome to the Black Innovation Collective",
    href: "/about",
    tags: ["welcome", "community"],
    excerpt:
      "The site opened with invite-only membership: a home for Black innovators and founders to share what works.",
  },
];

export function getUpdates(): SiteUpdate[] {
  return UPDATES.toSorted((a, b) => b.date.localeCompare(a.date));
}

/** "2026-12-16" becomes "Dec 16, 2026", without shifting across time zones. */
export function formatUpdateDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}
