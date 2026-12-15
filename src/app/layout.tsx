import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentProfile, atLeast } from "@/lib/auth";
import { signOut } from "@/app/auth/actions";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Black Innovation Collective",
    template: "%s · Black Innovation Collective",
  },
  description:
    "A community of Black tech innovators and founders sharing resources, ideas and projects.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-line bg-header text-foreground">
          <nav className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 text-sm sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2 font-semibold tracking-tight"
            >
              <span className="grid h-7 w-7 place-items-center rounded gold-brushed text-xs font-bold">
                BIC
              </span>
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
          Black Innovation Collective · Built by and for our community
        </footer>
      </body>
    </html>
  );
}
