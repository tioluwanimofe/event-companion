// /sponsors: sponsors and career booths, both from the API, plus the sponsor form.
import { useBooths, useSponsors, type Sponsor, type SponsorTier } from "@cdc/shared";
import { useState } from "react";
import { InquiryForm } from "../components/InquiryForm";
import { config, IMG, pastSponsors } from "../content";
import { usePageMeta } from "../usePageMeta";

const TIER_NAME: Record<SponsorTier, string> = {
  platinum: "Platinum sponsors", gold: "Gold sponsors", silver: "Silver sponsors", partner: "Partners",
};

function SponsorLogo({ sponsor: s }: { sponsor: Sponsor }) {
  const [broken, setBroken] = useState(false); // a dead logo link shows the name instead
  const inner = s.logo_url && !broken
    ? <img src={s.logo_url} alt={s.name} loading="lazy" onError={() => setBroken(true)} />
    : <span>{s.name}</span>;
  // Only a real link when there IS a website: no pointer cursor on things that go nowhere.
  return s.website_url
    ? <a className="sponsor" href={s.website_url} target="_blank" rel="noopener noreferrer">{inner}</a>
    : <div className="sponsor">{inner}</div>;
}

export default function SponsorsPage() {
  usePageMeta("Sponsors", "Sponsor CyberDataCon 2027 and meet the cybersecurity and data analytics community in Nashville.");
  const sponsors = useSponsors(config.eventSlug);
  const booths = useBooths(config.eventSlug);
  const tiers = (Object.keys(TIER_NAME) as SponsorTier[])
    .map((tier) => ({ tier, list: sponsors.data?.filter((s) => s.tier === tier) ?? [] }))
    .filter((t) => t.list.length > 0);

  return (
    <section className="section">
      <div className="page-banner" style={{ backgroundImage: `url(${IMG}bg-sponsors-presenter-blue.jpg)` }}>
        <h1>Sponsors</h1>
        <p className="lead">The premier cybersecurity and data analytics conferences, combined into one. Thank you to the organizations who make it possible.</p>
        <a className="button button--hot" href="#become-a-sponsor">Become a sponsor</a>
      </div>

      {tiers.map(({ tier, list }) => (
        <div key={tier} className="tier">
          <h2 className="section__title">{TIER_NAME[tier]}</h2>
          <div className={`sponsors sponsors--${tier}`}>{list.map((s) => <SponsorLogo key={s.id} sponsor={s} />)}</div>
        </div>
      ))}
      {sponsors.isSuccess && tiers.length === 0 && <p>2027 sponsors will be listed here as they sign on.</p>}
      {!sponsors.isPending && tiers.length === 0 && (
        <div className="tier">
          <h2 className="section__title">Past partners</h2>
          <ul className="partner-row">
            {pastSponsors.map((s) => <li key={s.name} className="sponsor"><img src={s.logo} alt={s.name} loading="lazy" /></li>)}
          </ul>
        </div>
      )}

      <p className="sponsor-cta"><a className="button" href="#become-a-sponsor">Become a sponsor</a></p>

      {booths.isSuccess && booths.data.length > 0 && (
        <div className="tier">
          <h2 className="section__title">Career booths</h2>
          <p>Visit them on the day and scan their code with the Event Companion app to share your profile.</p>
          <ul className="booths">
            {booths.data.map((b) => (
              <li key={b.id} className="card">
                <strong>{b.name}</strong>
                {b.location_label && <span className="where">{b.location_label}</span>}
                {b.description && <span className="fineprint">{b.description}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card form-card" id="become-a-sponsor">
        <h2>Become a sponsor</h2>
        <p>Tell us a little about your organization and we'll send the 2027 sponsorship options.</p>
        <InquiryForm kind="sponsor" submitLabel="I'm interested in sponsoring" askPhone
          done={<><strong>Thank you!</strong> We'll be in touch about sponsoring CyberDataCon 2027.</>} />
      </div>
    </section>
  );
}
