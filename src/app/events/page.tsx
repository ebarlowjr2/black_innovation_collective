import Link from "next/link";
import { atLeast, getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { EVENT_COLUMNS, eventParts, type EventRow } from "@/lib/events";
import { deleteEvent, moderateEvent } from "./actions";

export const metadata = { title: "Events" };

function EventCard({ e, canDelete, review }: { e: EventRow; canDelete?: boolean; review?: boolean }) {
  const p = eventParts(e);
  return (
    <article className="card flex gap-4 p-4 sm:p-5">
      <div className="flex w-14 shrink-0 flex-col items-center rounded-lg border border-line bg-header py-2 text-center">
        <span className="text-[10px] font-bold tracking-widest text-accent">{p.month}</span>
        <span className="text-2xl font-bold leading-none">{p.day}</span>
        <span className="mt-0.5 text-[10px] text-muted">{p.weekday}</span>
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-lg font-bold leading-snug">
            <a href={e.url} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-accent-strong">
              {e.title} <span aria-hidden className="text-sm text-muted">↗</span>
            </a>
          </h3>
          {e.status !== "approved" && (
            <span className={`rounded px-2 py-0.5 text-xs ${e.status === "pending" ? "bg-accent/15 text-accent-strong" : "bg-background text-danger"}`}>
              {e.status === "pending" ? "Awaiting review" : "Not approved"}
            </span>
          )}
        </div>
        <p className="text-sm text-foreground/90">{p.when}</p>
        <p className="text-sm text-muted">
          {e.is_online ? <span className="rounded bg-teal/40 px-1.5 py-0.5 text-xs text-foreground">Online</span> : <>📍 {e.location}</>}
          {e.is_online && e.location && <> · {e.location}</>}
        </p>
        {e.description && <p className="text-sm text-muted">{e.description}</p>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted">
          {e.tags.map((t) => (
            <Link key={t} href={`/events?tag=${t}`} className="hover:text-accent">#{t}</Link>
          ))}
          {e.submitter && <span>Shared by @{e.submitter.username}</span>}
          {review && (
            <span className="ml-auto flex gap-2">
              <form action={moderateEvent}>
                <input type="hidden" name="id" value={e.id} />
                <input type="hidden" name="status" value="approved" />
                <button className="btn-accent px-3 py-1 text-xs">Approve</button>
              </form>
              <form action={moderateEvent}>
                <input type="hidden" name="id" value={e.id} />
                <input type="hidden" name="status" value="rejected" />
                <button className="btn-ghost px-3 py-1 text-xs">Reject</button>
              </form>
            </span>
          )}
          {canDelete && !review && (
            <form action={deleteEvent} className="ml-auto">
              <input type="hidden" name="id" value={e.id} />
              <button className="text-danger hover:underline">Remove</button>
            </form>
          )}
        </div>
      </div>
    </article>
  );
}

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  const sp = await searchParams;
  const tag = typeof sp.tag === "string" ? sp.tag.toLowerCase() : null;
  const onlineOnly = sp.online === "1";
  const past = sp.past === "1";
  const profile = await getCurrentProfile();
  const isMod = profile ? atLeast(profile.role, "moderator") : false;
  const supabase = await createClient();
  const now = new Date().toISOString();

  let q = supabase.from("events").select(EVENT_COLUMNS).eq("status", "approved");
  q = past ? q.lt("starts_at", now).order("starts_at", { ascending: false }).limit(50) : q.gte("starts_at", now).order("starts_at").limit(200);
  if (tag) q = q.contains("tags", [tag]);
  if (onlineOnly) q = q.eq("is_online", true);

  const [{ data: events }, { data: queue }, { data: mine }] = await Promise.all([
    q,
    isMod ? supabase.from("events").select(EVENT_COLUMNS).eq("status", "pending").order("created_at") : Promise.resolve({ data: [] }),
    profile && !isMod
      ? supabase.from("events").select(EVENT_COLUMNS).eq("submitted_by", profile.id).neq("status", "approved").order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);
  const list = (events ?? []) as unknown as EventRow[];
  const reviewQueue = (queue ?? []) as unknown as EventRow[];
  const myPending = (mine ?? []) as unknown as EventRow[];

  // Group by month
  const groups = new Map<string, EventRow[]>();
  for (const e of list) {
    const k = eventParts(e).monthKey;
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }
  const allTags = [...new Set(list.flatMap((e) => e.tags))].sort().slice(0, 20);
  const href = (o: Record<string, string | null>) => {
    const params = new URLSearchParams();
    const merged = { tag, online: onlineOnly ? "1" : null, past: past ? "1" : null, ...o };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `/events?${s}` : "/events";
  };
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-xs ${active ? "border-accent text-accent" : "border-line text-muted hover:text-accent"}`;

  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card via-header to-background px-6 py-10 sm:px-10">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-teal/30 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Events</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Where the collective shows up</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Tech meetups, conferences, pitch nights and workshops, shared by members. See you there.
        </p>
        <div className="mt-5">
          <Link href={profile ? "/events/new" : "/login?next=/events/new"} className="btn-accent">
            {profile ? "Share an event" : "Sign in to share an event"}
          </Link>
        </div>
      </section>

      {sp.submitted && <p className="alert-success">Thanks! Your event was sent to moderators for a quick review.</p>}
      {sp.posted && <p className="alert-success">Your event is live.</p>}

      {isMod && reviewQueue.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Review queue <span className="text-sm font-normal text-muted">({reviewQueue.length})</span></h2>
          {reviewQueue.map((e) => <EventCard key={e.id} e={e} review />)}
        </section>
      )}

      {myPending.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Your submissions</h2>
          {myPending.map((e) => <EventCard key={e.id} e={e} canDelete />)}
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={href({ past: null })} className={chip(!past)}>Upcoming</Link>
          <Link href={href({ past: "1" })} className={chip(past)}>Past</Link>
          <span className="mx-1 h-4 w-px bg-line" />
          <Link href={href({ online: onlineOnly ? null : "1" })} className={chip(onlineOnly)}>Online only</Link>
          {tag && <Link href={href({ tag: null })} className={chip(true)}>#{tag} ✕</Link>}
          {!tag && allTags.map((t) => <Link key={t} href={href({ tag: t })} className={chip(false)}>#{t}</Link>)}
        </div>

        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line p-10 text-center text-muted">
            <p className="font-medium text-foreground">{past ? "No past events yet." : "No upcoming events yet."}</p>
            <p className="mt-1 text-sm">Know a great tech event? Be the first to share it.</p>
          </div>
        ) : (
          [...groups.entries()].map(([month, items]) => (
            <div key={month} className="space-y-3">
              <h2 className="pt-2 text-sm font-semibold uppercase tracking-wider text-muted">{month}</h2>
              {items.map((e) => (
                <EventCard key={e.id} e={e} canDelete={isMod || e.submitted_by === profile?.id} />
              ))}
            </div>
          ))
        )}
      </section>
    </div>
  );
}
