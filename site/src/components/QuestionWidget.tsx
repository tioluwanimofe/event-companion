import { Link } from "react-router";
import { useEffect, useRef, useState } from "react";
import { InquiryForm } from "./InquiryForm";

/**
 * "Have a question?" in the corner of every page.
 * The fix for the old chat box, which arrived in its own maroon theme from the CRM:
 * this one is built from the site's own tokens and InquiryForm, so it matches,
 * and the questions land in the same place as every other form (/admin).
 */
export function QuestionWidget() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector("input")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="ask">
      {open && (
        <div className="ask__panel card" ref={panel} role="dialog" aria-labelledby="ask-title">
          <div className="ask__head">
            <h2 id="ask-title">Have a question?</h2>
            <button className="icon-button" type="button" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
          </div>
          <p className="fineprint">The quick answers are in the <Link to="/faq" onClick={() => setOpen(false)}>FAQ</Link>. Otherwise, ask here and the organizers reply by email.</p>
          <InquiryForm kind="question" submitLabel="Send question" askOrganization={false} messageLabel="Your question"
            compact done={<><strong>Thanks, we got it.</strong> We'll reply by email soon.</>} />
        </div>
      )}
      <button className="ask__toggle button" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Close" : "Have a question?"}
      </button>
    </div>
  );
}
