import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * A cookie-less client with the publishable key, for the agent API.
 * It has no user session: agents are checked by database functions that
 * verify their API key.
 */
export function createAnonClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
