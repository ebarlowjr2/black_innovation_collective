import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { VisitorCounter } from "@/components/visitor-counter";
import { getCurrentProfile, atLeast } from "@/lib/auth";
import { signOut } from "@/app/auth/actions";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  // No title here: each page's own title and description fill in its preview.
  // The preview images come from the opengraph-image.tsx files.
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

async function UserNav() {
  const profile = await getCurrentProfile();
  return (
    <div className="ml-auto flex items-center gap-5">
      {profile ? (
        <>
          <Link href="/dashboard" className="hover:text-accent">
            Dashboard
          </Link>
          {atLeast(profile.role, "moderator") && (
            <Link href="/admin" className="hover:text-accent">
              Admin
            </Link>
          )}
          <Link href="/profile" className="hover:text-accent">
            @{profile.username}
          </Link>
          <form action={signOut}>
            <button className="text-muted hover:text-foreground">Sign out</button>
          </form>
        </>
      ) : (
        <>
          <Link href="/login" className="hover:text-accent">
            Sign in
          </Link>
          <Link href="/signup" className="btn-accent">
            Join with invite
          </Link>
        </>
      )}
    </div>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fontVariables} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-line bg-header text-foreground">
          <nav className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 text-sm sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2 font-semibold tracking-tight"
            >
              <Image
                src="/brand/bic-mark.png"
                alt=""
                width={32}
                height={32}
                priority
                className="h-8 w-8 rounded-md ring-1 ring-accent/40"
              />
              <span className="hidden sm:inline">Black Innovation Collective</span>
            </Link>
            <form action="/search" className="hidden flex-1 md:block md:max-w-md">
              <input
                name="q"
                type="search"
                placeholder="Search resources, posts and people…"
                aria-label="Search"
                className="input bg-background/60"
              />
            </form>
            <Suspense fallback={<div className="ml-auto" />}>
              <UserNav />
            </Suspense>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
            {children}
          </Suspense>
        </main>
        <footer className="border-t border-line py-6 text-center text-xs text-muted">
          <p>Black Innovation Collective · Built by and for our community</p>
          <p className="mt-2 min-h-4 tabular-nums">
            <Suspense fallback={null}>
              <VisitorCounter />
            </Suspense>
          </p>
        </footer>
      </body>
    </html>
  );
}
