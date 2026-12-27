import { NextResponse, type NextRequest } from "next/server";
import { createAnonClient } from "@/lib/supabase/anon";

const COOKIE = "bic_visitor";
const ONE_YEAR = 60 * 60 * 24 * 365;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;

/**
 * Counts one page view and returns the site totals. A random id in a cookie
 * tells a returning browser from a new one. Previews, local development and
 * bots get the totals without being counted.
 */
export async function POST(request: NextRequest) {
  const counted =
    process.env.VERCEL_ENV === "production" &&
    !BOT.test(request.headers.get("user-agent") ?? "bot");

  const saved = request.cookies.get(COOKIE)?.value;
  const visitor = saved && UUID.test(saved) ? saved : crypto.randomUUID();

  const supabase = createAnonClient();
  const { data, error } = counted
    ? await supabase.rpc("record_site_visit", { p_visitor: visitor }).single()
    : await supabase.rpc("site_visit_totals").single();
  if (error) {
    console.error("Visitor counter failed:", error.message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  const response = NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  if (counted) {
    response.cookies.set(COOKIE, visitor, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: ONE_YEAR,
    });
  }
  return response;
}
