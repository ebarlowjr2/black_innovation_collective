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

## Design system: colors and fonts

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

## Deploying on Vercel

Import the repo in Vercel and set `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_SITE_URL` as
environment variables.
