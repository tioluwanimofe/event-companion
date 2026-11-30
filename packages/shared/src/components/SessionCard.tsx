import type { ReactNode } from "react";
import { timeIn, timing } from "../agenda";
import type { AgendaSession } from "../types";
import { Avatar } from "./Avatar";

const KIND_LABEL: Partial<Record<AgendaSession["kind"], string>> = {
  keynote: "Keynote", panel: "Panel", meal: "Meal", networking: "Networking",
};

/**
 * One session. The app's agenda and the website's schedule both draw this card,
 * so a talk looks the same on the site before the event and in your hand on the day.
 * `footer` lets each app add its own action (e.g. "Open in the app").
 */
export function SessionCard({ session: s, timeZone, now, footer }: {
  session: AgendaSession; timeZone: string; now: Date; footer?: ReactNode;
}) {
  const when = timing(s, now);
  const where = [s.room, s.building].filter(Boolean).join(", ");
  return (
    <article className={`card session session--${s.kind} session--${when}`}>
      <div className="session__top">
        <span className="fineprint">{timeIn(s.starts_at, timeZone)} – {timeIn(s.ends_at, timeZone)}</span>
        {when === "now" && <span className="badge badge--now">Happening now</span>}
        {KIND_LABEL[s.kind] && <span className="badge">{KIND_LABEL[s.kind]}</span>}
        {s.track && <span className="badge badge--track">{s.track}</span>}
      </div>
      <h3>{s.title}</h3>
      {where && <p className="where session__where">{where}</p>}
      {s.speakers.length > 0 && (
        <ul className="session__speakers">
          {s.speakers.map((p) => (
            <li key={p.id}>
              <Avatar name={p.name} photoUrl={p.photo_url} size={32} />
              <span>
                <strong>{p.name}</strong>
                {(p.job_title || p.company) && (
                  <span className="fineprint"> · {[p.job_title, p.company].filter(Boolean).join(", ")}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {s.description && (
        <details>
          <summary>About this session</summary>
          <p className="notes__body">{s.description}</p>
        </details>
      )}
      {footer}
    </article>
  );
}
