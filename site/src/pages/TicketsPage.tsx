import { Link } from "react-router";
import { config, site } from "../content";
import { usePageMeta } from "../usePageMeta";

// Registration stays in the organizer's CRM for now (its CSV export feeds the app).
// This page gives the old order-form address a real name: /tickets.
export default function TicketsPage() {
  usePageMeta("Tickets", "Reserve your seat at CyberDataCon 2027.");
  return (
    <section className="section section--narrow">
      <h1>Tickets</h1>
      <p className="lead">Reserve your seat at {site.edition}. {site.whenFallback.replace(" · ", ", ")}, at {site.venueShort}.</p>
      <div className="card">
        <h2>What's included</h2>
        <ul className="plain">
          <li>Every talk, panel and tool training</li>
          <li>Breakfast, lunch and networking</li>
          <li>The career booths, and the Event Companion app to share your profile with employers</li>
        </ul>
        <a className="button button--hot button--big" href={config.ticketsUrl}>Reserve my seat</a>
        <p className="fineprint">You'll finish on our secure registration page. Use the same email when you sign in to the app, so it recognizes you.</p>
      </div>
      <p>Not ready yet? <Link to="/contact?updates=1">Get 2027 updates</Link>.</p>
    </section>
  );
}
