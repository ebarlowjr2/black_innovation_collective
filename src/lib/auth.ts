import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const ROLES = ["member", "contributor", "moderator", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_INFO: Record<Role, string> = {
  member: "Can browse everything for members, comment, vote and save.",
  contributor: "Can also publish resources, posts and projects.",
  moderator: "Can also invite new members and moderate content.",
  admin: "Full control, including roles and settings.",
};

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  role: Role;
  created_at: string;
};

export function atLeast(role: Role, min: Role) {
  return ROLES.indexOf(role) >= ROLES.indexOf(min);
}

/** The signed-in member's profile, or null for visitors. */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url, role, created_at")
    .eq("id", userId)
    .single();
  return (data as Profile) ?? null;
}

/**
 * Use at the top of member-only pages and in every server action.
 * The database enforces the same rules; this gives a clean redirect.
 */
export async function requireRole(min: Role = "member"): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (!atLeast(profile.role, min)) redirect("/dashboard?denied=1");
  return profile;
}
