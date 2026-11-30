// The home page. Fix: the old one was one endless scroll holding every section.
// Now it answers three questions (what, when, where), gives two actions, and
// links to a real page for everything else. The pictures are the old site's own
// (logo, banner background, track icons, 2025 speakers and partners), so it reads
// as cyberdatacon.com improved, not a brand-new template.
import { useEventSummary } from "@cdc/shared";
import { Link } from "react-router";
import { Marquee } from "../components/Marquee";
import { Reveal } from "../components/Reveal";
import { TrackIcon } from "../components/TrackIcon";
import { config, IMG, past2025, pastSponsors, site, tracks } from "../content";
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
        <div className="hero__bg" aria-hidden="true" />
        <div className="hero__inner">
          <h1 className="visually-hidden">{site.edition}: {site.tagline}</h1>
          <img className="hero__logo" src={`${IMG}logo-cyberdatacon-wide.png`} alt="" width={1600} height={640} />
          <p className="hero__pitch">{site.pitch}</p>
          <p className="hero__facts"><strong>{when}</strong><span aria-hidden="true"> · </span>{site.venueShort}</p>
          <div className="hero__actions">
            <Link className="button button--hot button--big" to="/tickets">Get tickets</Link>
            <Link className="button button--ghost button--big" to="/contact?updates=1">Get 2027 updates</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <Reveal><h2 className="section__title">Plan your day</h2></Reveal>
        <div className="grid grid--3">
          <Reveal>
            <Link className="card link-card" to="/schedule">
              <span className="eyebrow">Schedule</span>
              <strong>{sessions ? `${sessions} sessions` : "Program coming soon"}</strong>
              <span>Talks, panels, lunch and networking, room by room.</span>
              <span className="link-card__go" aria-hidden="true">View schedule →</span>
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <Link className="card link-card" to="/speakers">
              <span className="eyebrow">Speakers</span>
              <strong>{speakers ? `${speakers} speakers` : "Announced soon"}</strong>
              <span>Practitioners from federal agencies, industry and universities.</span>
              <span className="link-card__go" aria-hidden="true">Meet the speakers →</span>
            </Link>
          </Reveal>
          <Reveal delay={200}>
            <Link className="card link-card" to="/location">
              <span className="eyebrow">Location</span>
              <strong>Lipscomb University</strong>
              <span>Swang Business Center and Ezell Center, Nashville.</span>
              <span className="link-card__go" aria-hidden="true">Directions →</span>
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <Reveal><h2 className="section__title">Six tracks</h2></Reveal>
        <ul className="track-row">
          {tracks.map((t, i) => (
            <Reveal as="li" key={t.slug} delay={i * 70}>
              {/* Fix: these icons now go somewhere (that track's page), so the pointer is honest. */}
              <Link className="track-tile" to={`/tracks/${t.slug}`}>
                <TrackIcon track={t} />
                <span>{t.name}</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Real photos: the expo floor and the campus, both from the old site. */}
      <section className="section">
        <div className="photo-split">
          <Reveal className="photo-split__img">
            <img src={`${IMG}event-booth-conversation.jpg`} alt="An attendee talking with an exhibitor at a career booth" loading="lazy" />
          </Reveal>
          <Reveal className="photo-split__text" delay={120}>
            <p className="eyebrow">Careers built in</p>
            <h2>Meet the people who hire defenders</h2>
            <p>Career booths run right through lunch. Bring your questions, or scan a booth's code with the Event Companion app and share your profile in one tap.</p>
            <Link className="button button--ghost" to="/sponsors">See sponsors and booths</Link>
          </Reveal>
        </div>
      </section>

      <section className="section section--flush">
        <Reveal>
          <div className="section__head">
            <h2 className="section__title">Who spoke in 2025</h2>
            <Link to="/2025">The 2025 program →</Link>
          </div>
        </Reveal>
        <Marquee label="CyberDataCon 2025 speakers" seconds={55}>
          {past2025.speakers.map((s) => (
            <figure key={s.id} className="face">
              <img src={s.photo_url!} alt="" loading="lazy" width={96} height={96} />
              <figcaption><strong>{s.name}</strong><span>{s.company}</span></figcaption>
            </figure>
          ))}
        </Marquee>
      </section>

      <section className="section">
        <div className="campus">
          <img className="campus__img" src={`${IMG}campus-lipscomb-entrance.jpeg`} alt="The Lipscomb University sign in front of a red-brick campus building" loading="lazy" />
          <Reveal className="campus__card card">
            <p className="eyebrow">Where it happens</p>
            <h2>Lipscomb University, Nashville</h2>
            <p>Talks in the Swang Business Center and Ezell Center, lunch in the Student Center.</p>
            <Link className="button" to="/location">Directions</Link>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <Reveal><h2 className="section__title">Our 2025 partners</h2></Reveal>
        <Reveal>
          <ul className="partner-row">
            {pastSponsors.map((s) => (
              <li key={s.name} className="sponsor"><img src={s.logo} alt={s.name} loading="lazy" /></li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="section">
        <Reveal>
          <div className="card app-promo">
            <img className="app-promo__mark" src={`${IMG}logo-cyberdatacon-mark.png`} alt="" width={96} height={96} loading="lazy" />
            <div>
              <p className="eyebrow">On the day</p>
              <h2>Your phone is your navigator and your passport</h2>
              <p>The free Event Companion app shows the live agenda, and lets you scan a career booth's code to share your profile with that employer in one tap.</p>
            </div>
            <a className="button" href={config.appUrl}>Open the app</a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
