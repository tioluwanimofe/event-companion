import { useEffect, useRef, useState, type ReactNode } from "react";

/** Fades and slides its content in the first time it scrolls into view.
 *
 *  🧠 IntersectionObserver is the browser telling us "this box is now on screen",
 *  without us checking the scroll position 60 times a second. If the browser has
 *  no IntersectionObserver (old browsers, the test runner) the content simply shows.
 *  People who ask their OS for less motion get no animation at all (see site.css). */
export function Reveal({ children, delay = 0, as: Tag = "div", className = "" }:
  { children: ReactNode; delay?: number; as?: "div" | "section" | "li"; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    if (shown || !ref.current) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); watcher.disconnect(); }
    }, { rootMargin: "0px 0px -10% 0px" });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [shown]);

  return (
    <Tag ref={ref as never} className={`reveal ${shown ? "reveal--in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  );
}
