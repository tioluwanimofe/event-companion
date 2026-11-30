import { SpeakerCard } from "@cdc/shared";
import { past2025 } from "../content";
import { usePageMeta } from "../usePageMeta";

export default function ArchivePage() {
  usePageMeta("Past conferences", "Programs and speakers from previous CyberDataCon conferences.");
  return (
    <section className="section">
      <h1>Past conferences</h1>
      <p className="lead">A look back at our most recent conference: {past2025.date}, at Lipscomb University.</p>
      <div className="archive">
        <div>
          <h2 className="section__title">Program</h2>
          <ol className="timeline">
            {past2025.agenda.map((a) => (
              <li key={a.title}><span className="timeline__time">{a.time}</span><strong>{a.title}</strong><span className="fineprint">{a.room}</span></li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="section__title">Speakers</h2>
          <div className="stack">{past2025.speakers.map((s) => <SpeakerCard key={s.id} speaker={s} />)}</div>
        </div>
      </div>
    </section>
  );
}
