"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ROLES, atLeast, requireRole, type Role } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

function fail(msg: string): never {
  redirect(`/admin?error=${encodeURIComponent(msg)}`);
}

export async function createInvite(formData: FormData) {
  const me = await requireRole("moderator");
  const role = String(formData.get("role") ?? "member") as Role;
  if (!ROLES.includes(role)) fail("Unknown role.");
  if (role !== "member" && !atLeast(me.role, "admin")) fail("Only admins can invite above member.");

  const maxUses = Math.min(Math.max(Number(formData.get("max_uses") ?? 1) || 1, 1), 500);
  const days = Math.min(Math.max(Number(formData.get("days") ?? 14) || 14, 1), 90);

  const supabase = await createClient();
  const { error } = await supabase.from("invites").insert({
    role,
    max_uses: maxUses,
    note: String(formData.get("note") ?? "").trim().slice(0, 200),
    expires_at: new Date(Date.now() + days * 86_400_000).toISOString(),
    created_by: me.id,
  });
  if (error) fail("Couldn't create the invite.");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function revokeInvite(formData: FormData) {
  await requireRole("moderator");
  const supabase = await createClient();
  const { error } = await supabase
    .from("invites")
    .update({ revoked: true })
    .eq("code", String(formData.get("code")));
  if (error) fail("Couldn't revoke the invite.");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function changeRole(formData: FormData) {
  await requireRole("admin");
  const role = String(formData.get("role")) as Role;
  if (!ROLES.includes(role)) fail("Unknown role.");
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_user_role", {
    target: String(formData.get("user_id")),
    new_role: role,
  });
  if (error) fail(error.message);
  revalidatePath("/admin");
  redirect("/admin");
}
