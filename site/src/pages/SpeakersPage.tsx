// /speakers: live speakers from the API; until they're announced, last year's lineup.
import { SpeakerCard, useAgenda, useSpeakers } from "@cdc/shared";
import { Link } from "react-router";
import { Loading, Problem } from "../components/Status";
import { config, past2025 } from "../content";
import { usePageMeta } from "../usePageMeta";

export default function SpeakersPage() {
  usePageMeta("Speakers", "Meet the CyberDataCon speakers: practitioners from federal agencies, industry and universities.");
  const speakers = useSpeakers(config.eventSlug);
  const agenda = useAgenda(config.eventSlug); // only for the time zone; usually already cached
  const timeZone = agenda.data?.timezone ?? "America/Chicago";

  return (
    <section className="section">
      <h1>Speakers</h1>
      {speakers.isPending && <Loading what="speakers" />}
      {speakers.isError && <Problem message={speakers.error.message} />}
      {speakers.isSuccess && speakers.data.length > 0 && (
        <div className="grid grid--2">
          {speakers.data.map((s) => <SpeakerCard key={s.id} speaker={s} timeZone={timeZone} />)}
        </div>
      )}
      {(speakers.isError || (speakers.isSuccess && speakers.data.length === 0)) && (
        <>
          <p className="lead">The 2027 lineup is announced soon. <Link to="/call-for-speakers">Want to speak?</Link></p>
          <h2 className="section__title">Past speakers</h2>
          <div className="grid grid--2">
            {past2025.speakers.map((s) => <SpeakerCard key={s.id} speaker={s} />)}
          </div>
        </>
      )}
    </section>
  );
}
