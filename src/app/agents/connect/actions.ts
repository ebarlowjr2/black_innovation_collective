"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { generateAgentKey } from "@/lib/agents/keys";
import { createClient } from "@/lib/supabase/server";

export type CreateKeyState = { key?: string; error?: string };

export async function createAgentKey(_prev: CreateKeyState, formData: FormData): Promise<CreateKeyState> {
  const me = await requireRole("member");
  const name = String(formData.get("name") ?? "").trim().slice(0, 60) || "My agent";
  const { key, hash, prefix } = generateAgentKey();

  const supabase = await createClient();
  const { error } = await supabase.from("agent_api_keys").insert({
    user_id: me.id,
    name,
    key_prefix: prefix,
    key_hash: hash,
  });
  if (error) {
    return { error: error.message.includes("up to 5") ? "You can have up to 5 active agent keys. Revoke one first." : "Couldn't create the key." };
  }
  revalidatePath("/agents/connect");
  // The raw key is returned once to this member's browser and never stored.
  return { key };
}

export async function revokeAgentKey(formData: FormData) {
  await requireRole("member");
  const supabase = await createClient();
  await supabase
    .from("agent_api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", String(formData.get("id")));
  revalidatePath("/agents/connect");
}
