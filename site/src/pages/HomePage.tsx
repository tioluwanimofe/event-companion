// The home page. Fix: the old one was one endless scroll holding every section.
// Now it answers three questions (what, when, where), gives two actions, and
// links to a real page for everything else.
import { useEventSummary } from "@cdc/shared";
import { Link } from "react-router";
import { TrackIcon } from "../components/TrackIcon";
import { Wordmark } from "../components/Wordmark";
import { config, site, tracks } from "../content";
import { usePageMeta } from "../usePageMeta";
import { eventDateLabel } from "../dates";

export default function HomePage() {
  usePageMeta("", "CyberDataCon 2027 at Lipscomb University, Nashville: cybersecurity and data analytics talks, career booths and networking in one day.");
  const event = useEventSummary(config.eventSlug);
  const when = event.data ? eventDateLabel(event.data) : site.whenFallback;
  const sessions = event.data?.session_count ?? 0;
  const speakers = event.data?.speaker_count ?? 0;

  return (
    <>
      {/* Decorative banner: nothing in it is clickable, and nothing pretends to be. */}
      <section className="hero">
        <div className="hero__inner">
          <p className="eyebrow">{site.edition}</p>
          <h1 className="visually-hidden">{site.edition}</h1>
          <Wordmark size="xl" tagline />
          <p className="hero__pitch">{site.pitch}</p>
          <p className="hero__facts"><strong>{when}</strong><span aria-hidden="true"> · </span>{site.venueShort}</p>
          <div className="hero__actions">
            <Link className="button button--hot button--big" to="/tickets">Get tickets</Link>
            <Link className="button button--ghost button--big" to="/contact?updates=1">Get 2027 updates</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section__title">Plan your day</h2>
        <div className="grid grid--3">
          <Link className="card link-card" to="/schedule">
            <span className="eyebrow">Schedule</span>
            <strong>{sessions ? `${sessions} sessions` : "Program coming soon"}</strong>
            <span>Talks, panels, lunch and networking, room by room.</span>
            <span className="link-card__go" aria-hidden="true">View schedule →</span>
          </Link>
          <Link className="card link-card" to="/speakers">
            <span className="eyebrow">Speakers</span>
            <strong>{speakers ? `${speakers} speakers` : "Announced soon"}</strong>
            <span>Practitioners from federal agencies, industry and universities.</span>
            <span className="link-card__go" aria-hidden="true">Meet the speakers →</span>
          </Link>
          <Link className="card link-card" to="/location">
            <span className="eyebrow">Location</span>
            <strong>Lipscomb University</strong>
            <span>Swang Business Center and Ezell Center, Nashville.</span>
            <span className="link-card__go" aria-hidden="true">Directions →</span>
          </Link>
        </div>
      </section>

      <section className="section">
        <h2 className="section__title">Six tracks</h2>
        <ul className="track-row">
          {tracks.map((t) => (
            <li key={t.slug}>
              {/* Fix: these icons now go somewhere (that track's page), so the pointer is honest. */}
              <Link className="track-tile" to={`/tracks/${t.slug}`}>
                <TrackIcon icon={t.icon} />
                <span>{t.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="card app-promo">
          <div>
            <p className="eyebrow">On the day</p>
            <h2>Your phone is your navigator and your passport</h2>
            <p>The free Event Companion app shows the live agenda, and lets you scan a career booth's code to share your profile with that employer in one tap.</p>
          </div>
          <a className="button" href={config.appUrl}>Open the app</a>
        </div>
      </section>
    </>
  );
}
