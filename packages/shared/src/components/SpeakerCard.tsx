import { timeIn } from "../agenda";
import { Avatar } from "./Avatar";

/** What a speaker card needs. Live speakers from the API and the website's past
 *  speakers (a plain list in its content file) both fit this shape. */
export interface SpeakerCardData {
  id: string;
  name: string;
  job_title: string | null;
  company: string | null;
  photo_url: string | null;
  bio?: string | null;
  /** A topic line for past speakers who have no session in the database */
  topic?: string | null;
  sessions?: { id: string; title: string; track: string | null; room: string | null; starts_at: string }[];
}

/**
 * The fix for "the speaker cards could be clearer" 🧠: one card, one reading order.
 * Face → name → what they do → what they're talking about → when and where.
 * The talk is the reason to care, so it gets the most visual weight after the name.
 */
export function SpeakerCard({ speaker: p, timeZone }: { speaker: SpeakerCardData; timeZone?: string }) {
  const role = [p.job_title, p.company].filter(Boolean);
  return (
    <article className="card speaker-card" aria-labelledby={`speaker-${p.id}`}>
      <Avatar name={p.name} photoUrl={p.photo_url} size={88} />
      <div className="speaker-card__body">
        <h3 id={`speaker-${p.id}`}>{p.name}</h3>
        {role.length > 0 && (
          <p className="speaker-card__role">
            {p.job_title}{p.job_title && p.company && <br />}
            {p.company && <span className="speaker-card__org">{p.company}</span>}
          </p>
        )}
        {p.topic && <p className="speaker-card__talk"><span className="eyebrow">Topic</span>{p.topic}</p>}
        {p.sessions?.map((s) => (
          <p key={s.id} className="speaker-card__talk">
            <span className="eyebrow">{timeZone ? timeIn(s.starts_at, timeZone) : "Talk"}{s.room ? ` · ${s.room}` : ""}</span>
            {s.title}
            {s.track && <span className="badge badge--track">{s.track}</span>}
          </p>
        ))}
        {p.bio && (
          <details className="speaker-card__bio">
            <summary>Read bio</summary>
            <p className="notes__body">{p.bio}</p>
          </details>
        )}
      </div>
    </article>
  );
}
