import type { EventSummary } from "@cdc/shared";

/** "Friday, April 16, 2027" in the event's own time zone. */
export function eventDateLabel(event: Pick<EventSummary, "starts_at" | "timezone">): string {
  return new Date(event.starts_at).toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: event.timezone,
  });
}
