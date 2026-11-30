import { groupAgenda } from "../agenda";
import type { AgendaSession } from "../types";
import { SessionCard } from "./SessionCard";

/** Sessions grouped by day, then by start time: a time column with cards beside it. */
export function AgendaList({ sessions, timeZone, now }: {
  sessions: AgendaSession[]; timeZone: string; now: Date;
}) {
  const days = groupAgenda(sessions, timeZone);
  return (
    <>
      {days.map((day) => (
        <section key={day.day} className="agenda__day">
          {days.length > 1 && <h2>{day.day}</h2>}
          {day.slots.map((slot) => (
            <div key={slot.start} className="slot">
              <p className="slot__time">{slot.start}</p>
              <div className="slot__sessions">
                {slot.sessions.map((s) => <SessionCard key={s.id} session={s} timeZone={timeZone} now={now} />)}
              </div>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
