// /schedule: the live agenda from the API, drawn with the SAME cards as the app.
// The track filter lives in the address (?track=IoT), so a track page can link
// straight to a filtered schedule and people can share that link.
import { AgendaList, ApiError, TrackChips, matchesTrack, tracksOf, useAgenda, useNow, zoneLabel } from "@cdc/shared";
import { Link, useSearchParams } from "react-router";
import { Loading, Problem } from "../components/Status";
import { config } from "../content";
import { usePageMeta } from "../usePageMeta";

export default function SchedulePage() {
  usePageMeta("Schedule", "The CyberDataCon 2027 schedule: every talk, panel and break, with times and rooms.");
  const agenda = useAgenda(config.eventSlug);
  const now = useNow();
  const [params, setParams] = useSearchParams();
  const track = params.get("track");
  const setTrack = (t: string | null) => setParams(t ? { track: t } : {}, { replace: true });
  // 🧠 A 404 here just means the organizer hasn't created the event yet: to a visitor
  // that's "coming soon", not an error.
  const notCreated = agenda.error instanceof ApiError && agenda.error.status === 404;
  const empty = notCreated || (agenda.isSuccess && agenda.data.sessions.length === 0);

  return (
    <section className="section section--narrow">
      <h1>Schedule</h1>
      {agenda.isPending && <Loading what="the schedule" />}
      {agenda.isError && !notCreated && (
        <>
          <Problem message={agenda.error.message} />
          <p><Link to="/past-conferences">See the previous program</Link> while we fix this.</p>
        </>
      )}
      {empty && (
        <div className="card empty">
          <h2>The 2027 program is coming soon</h2>
          <p>Speakers and sessions are being confirmed. Want to know when it's posted?</p>
          <div className="row">
            <Link className="button" to="/contact?updates=1">Get 2027 updates</Link>
            <Link className="button button--ghost" to="/past-conferences">See the previous program</Link>
          </div>
        </div>
      )}
      {agenda.isSuccess && agenda.data.sessions.length > 0 && (
        <>
          <p className="fineprint">
            All times are {zoneLabel(agenda.data.sessions[0].starts_at, agenda.data.timezone)}, Nashville time.
            On the day, <a href={`${config.appUrl}/events/${config.eventSlug}/agenda`}>open it in the Event Companion app</a> to
            see what's happening now.
          </p>
          <TrackChips tracks={tracksOf(agenda.data.sessions)} value={track} onChange={setTrack} />
          <AgendaList sessions={agenda.data.sessions.filter((s) => matchesTrack(s, track))}
            timeZone={agenda.data.timezone} now={now} />
        </>
      )}
    </section>
  );
}
