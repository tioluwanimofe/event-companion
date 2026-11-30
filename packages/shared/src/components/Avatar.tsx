import { useState } from "react";

/** Initials from a name: "Dr. Chris Simmons" -> "CS" (titles like Dr. are skipped). */
export function initials(name: string): string {
  const words = name.replace(/\b(dr|prof|mr|mrs|ms)\.?\s+/gi, "").split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? words.at(-1)![0] : "")).toUpperCase() || "?";
}

/**
 * A person's photo, or their initials if there's no photo or it fails to load.
 * 🧠 Photos come from links in a spreadsheet, so some WILL break one day. A broken
 * image icon looks like a bug; initials look like a design decision.
 */
export function Avatar({ name, photoUrl, size = 56 }: { name: string; photoUrl?: string | null; size?: number }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (photoUrl && !failed) {
    return <img className="avatar" src={photoUrl} alt="" style={style} loading="lazy" onError={() => setFailed(true)} />;
  }
  return <span className="avatar avatar--initials" style={style} aria-hidden="true">{initials(name)}</span>;
}
