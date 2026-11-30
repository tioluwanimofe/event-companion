/** Filter buttons: All, Healthcare, IoT... `aria-pressed` tells screen readers which is on. */
export function TrackChips({ tracks, value, onChange }: {
  tracks: string[]; value: string | null; onChange: (track: string | null) => void;
}) {
  if (tracks.length < 2) return null;
  return (
    <div className="chips" role="group" aria-label="Filter by track">
      {[null, ...tracks].map((t) => (
        <button key={t ?? "all"} type="button" className="chip" aria-pressed={value === t} onClick={() => onChange(t)}>
          {t ?? "All"}
        </button>
      ))}
    </div>
  );
}
