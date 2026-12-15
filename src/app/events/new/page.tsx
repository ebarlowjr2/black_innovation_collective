import Link from "next/link";
import { atLeast, requireRole } from "@/lib/auth";
import { TIMEZONES } from "@/lib/events";
import { submitEvent } from "../actions";

export const metadata = { title: "Share an event" };

export default async function NewEventPage({ searchParams }: PageProps<"/events/new">) {
  const me = await requireRole("member");
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const autoPublish = atLeast(me.role, "contributor");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/events" className="text-xs text-muted hover:text-accent">← Events</Link>
        <h1 className="mt-2 text-2xl font-bold">Share an event</h1>
        <p className="mt-1 text-sm text-muted">
          {autoPublish
            ? "As a contributor, your event goes live right away."
            : "A moderator will give it a quick look before it goes live."}
        </p>
      </div>
      {get("error") && <p className="alert-error">{get("error")}</p>}
      <form action={submitEvent} className="card space-y-4">
        <div>
          <label className="label" htmlFor="title">Event name</label>
          <input className="input" id="title" name="title" required minLength={3} maxLength={120} defaultValue={get("title")} />
        </div>
        <div>
          <label className="label" htmlFor="url">Event link</label>
          <input className="input" id="url" name="url" type="url" required pattern="https://.*" placeholder="https://" defaultValue={get("url")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="starts">Starts</label>
            <input className="input" id="starts" name="starts" type="datetime-local" required defaultValue={get("starts")} />
          </div>
          <div>
            <label className="label" htmlFor="ends">Ends (optional)</label>
            <input className="input" id="ends" name="ends" type="datetime-local" defaultValue={get("ends")} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="timezone">Time zone where it happens</label>
          <select className="input" id="timezone" name="timezone" defaultValue={get("timezone") || "America/New_York"}>
            {TIMEZONES.map(([tz, label]) => <option key={tz} value={tz}>{label}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-end">
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" name="is_online" defaultChecked={get("online") === "1"} className="h-4 w-4 accent-[var(--accent)]" />
            Online event
          </label>
          <div>
            <label className="label" htmlFor="location">Location</label>
            <input className="input" id="location" name="location" maxLength={120} placeholder="City, venue (or platform if online)" defaultValue={get("location")} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="tags">Tags (comma separated, up to 6)</label>
          <input className="input" id="tags" name="tags" placeholder="ai, founders, pitch-night" defaultValue={get("tags")} />
        </div>
        <div>
          <label className="label" htmlFor="description">Short description (optional)</label>
          <textarea className="input min-h-24" id="description" name="description" maxLength={500} defaultValue={get("description")} />
        </div>
        <button className="btn-accent">{autoPublish ? "Publish event" : "Submit for review"}</button>
      </form>
    </div>
  );
}
