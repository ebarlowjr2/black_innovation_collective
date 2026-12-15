"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function safeNext(next: FormDataEntryValue | null) {
  const value = typeof next === "string" ? next : "";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

function back(path: string, params: Record<string, string>): never {
  redirect(`${path}?${new URLSearchParams(params).toString()}`);
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) back("/login", { error: "That email and password didn't match.", next });
  redirect(next);
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const inviteCode = String(formData.get("invite_code") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("display_name") ?? "").trim();

  const keep = { invite: inviteCode, email, username, display_name: displayName };

  if (!/^[a-z0-9_]{3,30}$/.test(username)) {
    back("/signup", { ...keep, error: "Usernames are 3 to 30 lowercase letters, numbers or underscores." });
  }
  if (password.length < 10) {
    back("/signup", { ...keep, error: "Use a password of at least 10 characters." });
  }

  const supabase = await createClient();

  // Friendly early check. The database enforces this again when the account is
  // created (an empty code only works for the very first account, the founder).
  if (inviteCode) {
    const { data: valid } = await supabase.rpc("invite_is_valid", { invite_code: inviteCode });
    if (!valid) back("/signup", { ...keep, error: "That invite code isn't valid or has expired." });
  }

  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
      data: { invite_code: inviteCode, username, display_name: displayName },
    },
  });
  if (error) {
    const msg = /invite/i.test(error.message) || /database error/i.test(error.message)
      ? "That invite code isn't valid or has expired."
      : error.message;
    back("/signup", { ...keep, error: msg });
  }
  redirect("/signup/check-email");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
