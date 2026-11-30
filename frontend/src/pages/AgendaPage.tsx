// /events/:slug/agenda: the schedule. Public, no sign-in needed.
// 🧠 The cards, filters and grouping come from @cdc/shared, so the website's
// /schedule page draws exactly the same agenda (ADR 0007).
import { useState } from "react";
import { Link, useParams } from "react-router";
import { AgendaList, TrackChips, matchesTrack, tracksOf, useAgenda, useNow, zoneLabel } from "@cdc/shared";

export default function AgendaPage() {
  const { slug = "" } = useParams();
  const now = useNow();
  const [track, setTrack] = useState<string | null>(null);
  const agenda = useAgenda(slug);

  if (agenda.isPending) return <main className="page"><p role="status">Loading the agenda…</p></main>;
  if (agenda.isError) {
    return (
      <main className="page">
        <Link className="back" to="/">← Home</Link>
        <p className="note note--problem" role="alert">{agenda.error.message}</p>
      </main>
    );
  }

  const { event_name, timezone, sessions } = agenda.data;
  return (
    <main className="page agenda">
      <Link className="back" to="/">← Home</Link>
      <h1>{event_name}</h1>
      {sessions.length > 0 && (
        <p className="fineprint">All times are {zoneLabel(sessions[0].starts_at, timezone)}, the event's local time.</p>
      )}
      <TrackChips tracks={tracksOf(sessions)} value={track} onChange={setTrack} />
      {sessions.length === 0 && <p className="fineprint">The agenda hasn't been posted yet. Check back soon.</p>}
      <AgendaList sessions={sessions.filter((s) => matchesTrack(s, track))} timeZone={timezone} now={now} />
    </main>
  );
}
