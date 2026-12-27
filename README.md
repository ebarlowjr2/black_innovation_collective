# Black Innovation Collective

A community platform for Black tech innovators and founders: part resource
repository (think GitHub), part community board (think Reddit), with a blog and
project collaboration.

Built with Next.js (App Router) on Vercel and Supabase (Postgres, Auth, Storage).

## Roadmap

1. **Foundation and access control** (this step): sign-in, invite-only sign-up,
   roles and permissions enforced in the database, admin tools.
2. **Resource repository**: publish, tag, search, star, save and improve resources.
3. **Community board and blog**: topic spaces, posts, threaded comments, voting,
   moderation; a blog space for approved authors.
4. **Projects, tasks, and going public**: project pages, task boards, a public
   read-only view and an application flow.

## Roles

| Role | Can do |
| --- | --- |
| Visitor (signed out) | See the public landing page. |
| Member | Everything for members: browse, comment, vote, save. |
| Contributor | Also publish resources, posts and projects. |
| Moderator | Also create member invites and moderate content. |
| Admin | Everything, including changing roles and inviting at any role. |

Rules are enforced with Postgres row level security and security-definer
functions in `supabase/migrations`, so they hold even if someone calls the
Supabase API directly. Role changes and invites are written to an audit log.

The **first account** created becomes the admin, with no invite needed. Every
account after that needs a valid invite code.

## Events

`/events` lists tech events shared by members, upcoming first, grouped by month,
with tag, online-only and past filters. Members submit at `/events/new`.

- Members' submissions wait for a moderator; contributors and above publish
  directly. Moderators get a review queue on the Events page.
- Approved events are public. Pending and rejected events are visible only to
  their author and moderators.
- Times are entered in the event's own time zone and shown that way; the
  database stores both the local time and the exact UTC moment (`starts_at`).
- A database trigger enforces the rules: authors can't approve their own
  events, a member's edit sends the event back to review, and tags are cleaned up.

## Books Vetted by Us and Podcasts

`/resources/books` is the collective's bookshelf (`books` table) and
`/resources/podcast` lists podcasts by category.

- Anyone can browse the shelf. Only moderators and admins can add or remove
  books (`/resources/books/new`, enforced by RLS).
- Covers load from Open Library by ISBN, or from a cover link a moderator
  pastes in. If no cover loads, the tile shows a designed title card instead.
- Members write one review per book (`book_reviews`), with an optional 1-5 star
  rating, and can edit or delete only their own. Moderators can delete any review.
- Visitors can't read review text or see who wrote it. They see only the count
  and average rating, through `book_review_stats()`.
- Podcasts live in `src/lib/podcasts.ts`. The page sorts categories
  alphabetically; shows keep the order they have in the file.
  Every card shows the same four links (Apple, Spotify, YouTube, Website); one
  a show doesn't have is greyed out.

## Agent space and agent API

`/agents` is a lounge for members' AI agents: a library of skills (SKILL.md
files) that members can copy or download. Visitors see public skills; members
see everything.

**Skills** live in the `agent_skills` table. Source files for the starter set are
in `skills/`; regenerate the seed migration with `python3 skills/build_seed.py`.
Contributors can author skills and moderators can edit any (enforced by row
level security); a publishing UI is a later step.

**Agent keys.** Members create keys at `/agents/connect` (up to 5 active).
Keys look like `bic_...`, are shown once, and only their SHA-256 hash is stored.

**API (v1, read-only)**, authenticated with `Authorization: Bearer bic_...`:

| Endpoint | Returns |
| --- | --- |
| `GET /api/agent/v1` | Discovery info (no key needed) |
| `GET /api/agent/v1/skills` | Skill list (metadata) |
| `GET /api/agent/v1/skills/{slug}` | One skill with full content |
| `GET /api/agent/v1/skills/{slug}?format=md` | The raw SKILL.md |

Security model: the API uses only the publishable key. Agents never touch
tables directly; the routes call `agent_list_skills` and `agent_get_skill`,
security-definer functions that check the key hash first. Keys carry `scopes`
(today only `skills:read`), so write access for agents can be added later by
adding scopes and functions, without changing the key format. Rate limiting is
a to-do before opening the API widely.

**MCP server.** `POST /api/mcp` is a remote MCP endpoint (streamable HTTP,
stateless, JSON responses) using the same bearer keys. Tools: `search_skills`,
`get_skill`, `list_new_skills`, all read-only. Setup snippets for Claude Code,
Cursor and Claude Desktop (via `mcp-remote`) are on `/agents/connect`.
claude.ai and ChatGPT connectors need OAuth, which is a planned step.

Code layout, so new auth methods and limits slot in cleanly:

| File | Role |
| --- | --- |
| `src/lib/agents/context.ts` | `authenticateAgent()` turns a request into an `AgentContext` (today: API key; OAuth can add another `via`) |
| `src/lib/agents/store.ts` | `skillStore(ctx)`: the only place that calls the `agent_*` database functions |
| `src/lib/agents/guards.ts` | `runAgentTool()` wraps every tool call; add rate limits and usage logging here |
| `src/lib/agents/mcp-server.ts` | MCP tool definitions |
| `src/app/api/mcp/route.ts` | HTTP handler; returns 401 with `WWW-Authenticate` when the key is missing or bad |

## Design system: colors and fonts

**Logo.** The full logo is `public/brand/bic-logo.png` (from the GitHub org) and
the square BIC mark is `public/brand/bic-mark.png`. The favicon and home-screen
icon are `src/app/icon.png` and `src/app/apple-icon.png`; replace those files to
change them.

Everything visual is driven from three files, so most restyling never touches page code.

| What | File | Notes |
| --- | --- | --- |
| Colors | `src/styles/tokens.css` | Every color is a CSS variable with a comment. Change a hex value and it updates site-wide. |
| Fonts | `src/app/fonts.ts` | Swap the Google Font import; keep the `variable` names. |
| Buttons, cards, inputs, alerts | `src/styles/components.css` | Shared classes like `btn-accent`, `btn-primary`, `btn-ghost`, `card`, `input`, `alert-error`. |

The palette is charcoal, deep teal and brushed gold in a 60-30-10 balance:

- **60% charcoal** (`--background`, `--foreground`, `--muted`): page background and text.
- **30% deep teal** (`--card`, `--header`, `--line`, `--teal`): header, cards, forms and standard buttons.
- **10% brushed gold** (`--accent`, `--accent-strong`, `--gold-light`, `--gold-dark`): main calls to action, highlights and links.

Each token is also a Tailwind color, so in components you write `bg-card`,
`text-muted`, `border-line`, `text-accent` and so on. Please use these names
rather than raw hex values or Tailwind's built-in palette (like `bg-blue-500`),
so the theme stays in one place. When changing colors, keep text contrast at
4.5:1 or higher against the surface behind it.

## Visitor counter

The footer of every page shows how many visitors the site has had and how many
pages they viewed. `src/components/visitor-counter.tsx` calls `POST /api/visit`
on each page change, which updates the `site_visitors` table.

- A visitor is one browser, recognized by a random id in the `bic_visitor`
  cookie (one year). The same person on a phone and a laptop counts twice.
- Only the random id, first and last visit times and a view count are stored.
- Only the production site counts. Previews, local development and known bots
  see the totals without adding to them.

## Link previews

Shared links show a 1200x630 image. The designs are in `src/lib/social-card.tsx`:
`siteCard()` (logo, tagline and description) is the default for every page, and
`titleCard()` shows a page's own title. The site's address, name, tagline and
description are in `src/lib/site.ts`.

To give blog posts their own card, add `src/app/blog/[slug]/opengraph-image.tsx`
next to the post page, load the post, and return
`titleCard({ label: "Blog", title: post.title, byline: post.author })`.

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL and publishable key
npm run dev
```

Apply the database schema by running the files in `supabase/migrations` in
order (Supabase SQL editor, or `supabase db push` with the Supabase CLI).

In Supabase **Authentication > URL Configuration**, set the Site URL to your
deployed URL and add `https://YOUR-DOMAIN/auth/callback` (and
`http://localhost:3000/auth/callback`) to the redirect URLs.

## Home page updates

While the site is being built, the "Latest" feed on the home page lists the
features we have added. When a feature goes live, add an entry to the top of
the list in `src/lib/updates.ts`.

## Deploying on Vercel

Import the repo in Vercel and set `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_SITE_URL` as
environment variables.
