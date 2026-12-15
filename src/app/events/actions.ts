"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole, atLeast } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TIMEZONES } from "@/lib/events";

function fail(msg: string, keep: Record<string, string> = {}): never {
  redirect(`/events/new?${new URLSearchParams({ ...keep, error: msg })}`);
}

export async function submitEvent(formData: FormData) {
  const me = await requireRole("member");
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const keep = {
    title: get("title"), url: get("url"), description: get("description"), starts: get("starts"),
    ends: get("ends"), timezone: get("timezone"), location: get("location"), tags: get("tags"),
    online: formData.get("is_online") ? "1" : "",
  };

  if (keep.title.length < 3) fail("Give the event a title.", keep);
  if (!/^https:\/\/\S+$/.test(keep.url)) fail("Use a full event link that starts with https://", keep);
  if (!keep.starts) fail("Add a start date and time.", keep);
  if (!TIMEZONES.some(([tz]) => tz === keep.timezone)) fail("Pick a time zone.", keep);
  if (!keep.online && !keep.location) fail("Add a location, or mark the event as online.", keep);
  if (keep.ends && keep.ends < keep.starts) fail("The end time is before the start time.", keep);

  const supabase = await createClient();
  const { error } = await supabase.from("events").insert({
    title: keep.title.slice(0, 120),
    url: keep.url.slice(0, 500),
    description: keep.description.slice(0, 500),
    starts_local: keep.starts,
    ends_local: keep.ends || null,
    timezone: keep.timezone,
    is_online: Boolean(keep.online),
    location: keep.location.slice(0, 120),
    tags: keep.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 6),
  });
  if (error) fail("Couldn't save the event. Check the details and try again.", keep);

  revalidatePath("/events");
  redirect(atLeast(me.role, "contributor") ? "/events?posted=1" : "/events?submitted=1");
}

export async function moderateEvent(formData: FormData) {
  await requireRole("moderator");
  const status = String(formData.get("status"));
  if (status !== "approved" && status !== "rejected") return;
  const supabase = await createClient();
  await supabase.from("events").update({ status }).eq("id", String(formData.get("id")));
  revalidatePath("/events");
}

export async function deleteEvent(formData: FormData) {
  await requireRole("member");
  const supabase = await createClient();
  // RLS only lets authors and moderators delete.
  await supabase.from("events").delete().eq("id", String(formData.get("id")));
  revalidatePath("/events");
}
