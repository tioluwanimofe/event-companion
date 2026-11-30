import type { ReactNode } from "react";

/** A row that scrolls sideways forever (pauses when you hover it).
 *
 *  🧠 The trick: draw the items twice in a row, slide the whole strip left by
 *  exactly half its width, then jump back to the start. Because both halves are
 *  identical, the jump is invisible. The second copy is hidden from screen readers
 *  so nobody hears every name twice. */
export function Marquee({ children, label, seconds = 40 }: { children: ReactNode; label: string; seconds?: number }) {
  return (
    <div className="marquee" role="region" aria-label={label}>
      <div className="marquee__track" style={{ animationDuration: `${seconds}s` }}>
        <div className="marquee__group">{children}</div>
        <div className="marquee__group" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}
