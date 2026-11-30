import type { Track } from "../content";

// Simple line icons, one per track. Decorative: the track name next to them is the label.
const PATHS: Record<Track["icon"], string> = {
  pulse: "M3 12h4l2-5 4 10 2-5h6",
  chip: "M8 8h8v8H8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l2 2M17 17l2 2M19 5l-2 2M5 19l2-2",
  phone: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2",
  chain: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 11v2M2 12h3M19 12h3M12 2v3M12 19v3",
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6",
};

export function TrackIcon({ icon }: { icon: Track["icon"] }) {
  return (
    <svg className="track-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[icon]} />
    </svg>
  );
}
