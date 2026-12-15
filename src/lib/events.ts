export type EventRow = {
  id: string;
  title: string;
  url: string;
  description: string;
  starts_at: string;
  ends_at: string | null;
  timezone: string;
  is_online: boolean;
  location: string;
  tags: string[];
  status: "pending" | "approved" | "rejected";
  submitted_by: string | null;
  submitter: { username: string } | null;
};

export const EVENT_COLUMNS =
  "id, title, url, description, starts_at, ends_at, timezone, is_online, location, tags, status, submitted_by, submitter:profiles!events_submitted_by_fkey(username)";

export const TIMEZONES = [
  ["America/New_York", "Eastern (New York, Atlanta)"],
  ["America/Chicago", "Central (Chicago, Houston)"],
  ["America/Denver", "Mountain (Denver)"],
  ["America/Phoenix", "Arizona (Phoenix)"],
  ["America/Los_Angeles", "Pacific (Los Angeles, Oakland)"],
  ["America/Anchorage", "Alaska"],
  ["Pacific/Honolulu", "Hawaii"],
  ["America/Toronto", "Toronto"],
  ["America/Sao_Paulo", "São Paulo"],
  ["Europe/London", "London"],
  ["Europe/Paris", "Paris, Berlin"],
  ["Africa/Lagos", "Lagos"],
  ["Africa/Accra", "Accra"],
  ["Africa/Nairobi", "Nairobi"],
  ["Africa/Johannesburg", "Johannesburg"],
  ["Asia/Dubai", "Dubai"],
  ["Asia/Kolkata", "India"],
  ["Asia/Singapore", "Singapore"],
  ["Asia/Tokyo", "Tokyo"],
  ["Australia/Sydney", "Sydney"],
  ["UTC", "UTC"],
] as const;

export function eventParts(e: Pick<EventRow, "starts_at" | "ends_at" | "timezone">) {
  const tz = e.timezone;
  const start = new Date(e.starts_at);
  const part = (opts: Intl.DateTimeFormatOptions, d = start) =>
    new Intl.DateTimeFormat("en-US", { timeZone: tz, ...opts }).format(d);
  const time = part({ hour: "numeric", minute: "2-digit" });
  const end = e.ends_at ? new Date(e.ends_at) : null;
  const sameDay = end && part({ dateStyle: "short" }, end) === part({ dateStyle: "short" });
  return {
    month: part({ month: "short" }).toUpperCase(),
    day: part({ day: "numeric" }),
    weekday: part({ weekday: "short" }),
    monthKey: part({ month: "long", year: "numeric" }),
    when:
      `${part({ weekday: "long", month: "long", day: "numeric" })} · ${time}` +
      (end ? (sameDay ? ` to ${part({ hour: "numeric", minute: "2-digit" }, end)}` : ` to ${part({ month: "short", day: "numeric" }, end)}`) : "") +
      ` ${part({ timeZoneName: "short" }).split(" ").pop()}`,
  };
}
