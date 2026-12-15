"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const me = await requireRole("member");
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const avatar = String(formData.get("avatar_url") ?? "").trim();

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      username,
      display_name: String(formData.get("display_name") ?? "").trim().slice(0, 80),
      bio: String(formData.get("bio") ?? "").trim().slice(0, 1000),
      avatar_url: avatar || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", me.id);

  if (error) {
    const msg = error.code === "23505"
      ? "That username is taken."
      : error.code === "23514"
        ? "Check the username (3 to 30 lowercase letters, numbers, underscores) and that the photo link starts with https://."
        : "Couldn't save your profile.";
    redirect(`/profile?error=${encodeURIComponent(msg)}`);
  }
  revalidatePath("/", "layout");
  redirect("/profile?saved=1");
}
