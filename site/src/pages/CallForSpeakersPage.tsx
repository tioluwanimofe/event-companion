import { InquiryForm } from "../components/InquiryForm";
import { useSearchParams } from "react-router";
import { callForSpeakers as cfs, idealSpeakerIcons, tracks } from "../content";
import { usePageMeta } from "../usePageMeta";

export default function CallForSpeakersPage() {
  usePageMeta("Call for speakers", "Propose a talk for CyberDataCon 2027: breakouts, tool trainings and keynotes on cybersecurity and data analytics.");
  // "Request to speak" on a track page links here with ?track=Healthcare, so the track is already chosen.
  const [params] = useSearchParams();
  const trackNames = tracks.map((t) => t.name);
  const chosenTrack = trackNames.find((n) => n === params.get("track"));
  return (
    <section className="section section--narrow">
      <h1>Call for speakers</h1>
      <p className="lead">{cfs.status}</p>

      <div className="grid grid--2">
        <div className="card">
          <h2>Session formats</h2>
          <ul className="plain">
            {cfs.formats.map((f) => <li key={f.name}><strong>{f.name}</strong> · {f.length}</li>)}
          </ul>
        </div>
        <div className="card">
          <h2>Our ideal speaker is</h2>
          <ul className="ideal">
            {cfs.idealSpeaker.map((t, i) => (
              <li key={t}><img src={idealSpeakerIcons[i]} alt="" width={40} height={40} loading="lazy" />{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className="section__title">Topics we'd love to hear about</h2>
      <ul className="pills">{cfs.topics.map((t) => <li key={t}>{t}</li>)}</ul>

      <div className="card form-card" id="propose">
        <h2>Propose a talk</h2>
        <InquiryForm kind="speaker" submitLabel="Send my proposal" askPhone messageLabel="Anything else we should know?"
          extra={[
            { name: "position", label: "Position / title" },
            { name: "talk_title", label: "Talk title", required: true },
            { name: "track", label: "Track you'd like to speak in", type: "select", options: trackNames, required: true, defaultValue: chosenTrack },
            { name: "topic", label: "Topic", type: "select", options: cfs.topics, required: true },
            { name: "format", label: "Format", type: "select", options: cfs.formats.map((f) => f.name) },
            { name: "abstract", label: "Talk description", type: "textarea", required: true },
            { name: "bio", label: "Speaker bio", type: "textarea" },
            { name: "spoken_before", label: "Have you spoken at a conference before?", type: "select", options: ["Yes", "No"] },
          ]}
          done={<><strong>Proposal received.</strong> The program committee will email you about next steps.</>} />
      </div>
    </section>
  );
}
