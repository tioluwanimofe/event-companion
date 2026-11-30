import { Link } from "react-router";
import { Reveal } from "../components/Reveal";
import { TrackIcon } from "../components/TrackIcon";
import { tracks } from "../content";
import { usePageMeta } from "../usePageMeta";

export default function TracksPage() {
  usePageMeta("Tracks", "Six CyberDataCon tracks: Healthcare, IoT, Mobile Security, Blockchain, Penetration Testing and Cyber Education.");
  return (
    <section className="section">
      <h1>Tracks</h1>
      <p className="lead">Pick a track to see what it covers and every session in it.</p>
      <div className="grid grid--3">
        {tracks.map((t, i) => (
          <Reveal key={t.slug} delay={(i % 3) * 90}>
          <Link className="card link-card track-card" to={`/tracks/${t.slug}`}>
            <TrackIcon track={t} />
            <strong>{t.name}</strong>
            <span>{t.blurb}</span>
            <span className="link-card__go" aria-hidden="true">See {t.name} sessions →</span>
          </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
