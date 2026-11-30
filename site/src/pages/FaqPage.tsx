// /faq: the short answers people actually look for. Dr. Simmons and Tio agreed an
// event site is better served by an FAQ than a chatbot. Every answer comes from
// content.ts or the live event, so it can't say something the rest of the site doesn't.
import { useEventSummary } from "@cdc/shared";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { InquiryForm } from "../components/InquiryForm";
import { about, config, site, venue } from "../content";
import { eventDateLabel } from "../dates";
import { usePageMeta } from "../usePageMeta";

export default function FaqPage() {
  usePageMeta("FAQ", "Answers to common questions about CyberDataCon 2027: dates, location, tickets, speaking and sponsoring.");
  const event = useEventSummary(config.eventSlug);
  const when = event.data ? eventDateLabel(event.data) : site.whenFallback;

  const faqs: { q: string; a: ReactNode }[] = [
    { q: "When is CyberDataCon 2027?", a: <>{when}. <Link to="/contact?updates=1">Get 2027 updates</Link> to hear first.</> },
    { q: "Where is it?", a: <>{venue.name}, {venue.building}, {venue.street}, {venue.city}. <Link to="/location">Directions</Link>.</> },
    { q: "Who is it for?", a: about.intro },
    { q: "How do I get a ticket?", a: <>Registration is on our <Link to="/tickets">tickets page</Link>.</> },
    { q: "How can I speak?", a: <>The call for speakers is open. <Link to="/call-for-speakers#propose">Propose a talk</Link>, and pick the track you'd like to speak in.</> },
    { q: "How can my organization sponsor?", a: <>Tell us about your organization on the <Link to="/sponsors#become-a-sponsor">sponsors page</Link> and we'll send the options.</> },
    { q: "What is the Event Companion app?", a: <>The free app shows the live agenda on the day, and lets you scan a career booth's code to share your profile with that employer. <a href={config.appUrl}>Open the app</a>.</> },
    { q: "Who organizes CyberDataCon?", a: about.host },
  ];

  return (
    <section className="section section--narrow">
      <h1>Frequently asked questions</h1>
      <div className="faq">
        {faqs.map((f) => (
          <details key={f.q} className="card faq__item">
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <div className="card form-card">
        <h2>Still have a question?</h2>
        <InquiryForm kind="question" submitLabel="Send question" askOrganization={false} messageLabel="Your question"
          done={<><strong>Thanks, we got it.</strong> We'll reply by email.</>} />
      </div>
    </section>
  );
}
