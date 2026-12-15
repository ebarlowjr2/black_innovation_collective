export type NavLink = { href: string; label: string; icon: string; soon?: boolean };

export const MAIN_LINKS: NavLink[] = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/resources", label: "Resources", icon: "◆" },
  { href: "/community", label: "Community board", icon: "◎", soon: true },
  { href: "/research", label: "Research hub", icon: "✦" },
  { href: "/blog", label: "Blog", icon: "✎", soon: true },
  { href: "/projects", label: "Projects", icon: "▣", soon: true },
  { href: "/events", label: "Events", icon: "◷" },
  { href: "/members", label: "Members", icon: "◉", soon: true },
  { href: "/agents", label: "Agent space", icon: "◈" },
];

export const ABOUT_LINKS: NavLink[] = [
  { href: "/about", label: "About the collective", icon: "ℹ" },
  { href: "/code-of-conduct", label: "Code of conduct", icon: "♡" },
];

export const SPACES = [
  "founders",
  "fundraising",
  "ai",
  "web-dev",
  "product",
  "marketing",
  "careers",
  "events",
];
