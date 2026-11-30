import { Link } from "react-router";
import { IMG, venue } from "../content";
import { usePageMeta } from "../usePageMeta";

export default function LocationPage() {
  usePageMeta("Location", "CyberDataCon is held at Lipscomb University, Swang Business Center, 1 University Park Dr., Nashville, TN.");
  return (
    <section className="section section--narrow">
      <h1>Location</h1>
      <img className="banner-photo" src={`${IMG}campus-lipscomb-entrance.jpeg`} alt="The Lipscomb University sign in front of a red-brick campus building" />
      <div className="card">
        <p className="eyebrow">Venue</p>
        <h2>{venue.name}</h2>
        <address>
          {venue.building}<br />{venue.street}<br />{venue.city}
        </address>
        <a className="button" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
      </div>
      <h2 className="section__title">Around campus</h2>
      <ul className="stack plain">
        {venue.buildings.map((b) => (
          <li key={b.name} className="card"><strong>{b.name}</strong><br /><span className="fineprint">{b.rooms}</span></li>
        ))}
      </ul>
      <p className="fineprint">Each session's room is on the <Link to="/schedule">schedule</Link>. On the day, the Event Companion app shows it too.</p>
    </section>
  );
}
