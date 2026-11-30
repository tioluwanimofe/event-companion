// /tracks/:slug: what the track is about, plus its sessions from the live agenda.
import { SessionCard, useAgenda, useNow } from "@cdc/shared";
import { Link, useParams } from "react-router";
import { Loading } from "../components/Status";
import { TrackIcon } from "../components/TrackIcon";
import { config, isTrack, tracks } from "../content";
import { usePageMeta } from "../usePageMeta";

export default function TrackPage() {
  const { slug } = useParams();
  const track = tracks.find((t) => t.slug === slug);
  usePageMeta(track ? `${track.name} track` : "Track not found", track?.blurb);
  const agenda = useAgenda(config.eventSlug);
  const now = useNow();

  if (!track) {
    return (
      <section className="section">
        <h1>Track not found</h1>
        <Link className="button" to="/tracks">All tracks</Link>
      </section>
    );
  }
  const sessions = agenda.data?.sessions.filter((s) => isTrack(track, s.track)) ?? [];

  return (
    <section className="section section--narrow">
      <Link className="back" to="/tracks">← All tracks</Link>
      <div className="track-head">
        <TrackIcon track={track} />
        <h1>{track.name}</h1>
      </div>
      <p className="lead">{track.blurb}</p>
      <Link className="button button--hot" to={`/call-for-speakers?track=${encodeURIComponent(track.name)}#propose`}>Request to speak in {track.name}</Link>
      {track.photo && <img className="track-photo" src={track.photo} alt="" loading="lazy" />}
      <h2 className="section__title">Sessions</h2>
      {agenda.isPending && <Loading what="sessions" />}
      {agenda.isSuccess && sessions.length === 0 && (
        <p>No {track.name} sessions are posted yet. <Link to="/contact?updates=1">Get updates</Link> when the program is out.</p>
      )}
      <div className="stack">
        {sessions.map((s) => <SessionCard key={s.id} session={s} timeZone={agenda.data!.timezone} now={now} />)}
      </div>
      {sessions.length > 0 && <p><Link to={`/schedule?track=${encodeURIComponent(sessions[0].track!)}`}>See them in the full schedule →</Link></p>}
    </section>
  );
}
