import { useMutation } from "@tanstack/react-query";
import { api, type InquiryKind } from "@cdc/shared";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { config } from "../content";

export interface ExtraField {
  name: string;
  label: string;
  type?: "text" | "textarea" | "select";
  options?: string[];
  required?: boolean;
  /** Pre-filled answer, e.g. the track when you came from a track page */
  defaultValue?: string;
}

/**
 * Every form on the site (question, sponsor, speaker, updates) is this one component.
 * It POSTs to /api/events/{slug}/inquiries, and organizers read the answers in /admin.
 * Fields beyond name/email/phone/organization/message go into `details`.
 */
export function InquiryForm({ kind, submitLabel, extra = [], askMessage = true, askPhone = false,
  askOrganization = true, messageLabel = "Message", done, compact = false }: {
  kind: InquiryKind; submitLabel: string; extra?: ExtraField[]; askMessage?: boolean; askPhone?: boolean;
  askOrganization?: boolean; messageLabel?: string; done: ReactNode; compact?: boolean;
}) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  const send = useMutation({
    mutationFn: (form: Parameters<typeof api.sendInquiry>[1]) => api.sendInquiry(config.eventSlug, form),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const details: Record<string, string> = {};
    for (const field of extra) if (text(field.name)) details[field.name] = text(field.name);
    send.mutate(
      { kind, name: text("name"), email: text("email"), phone: text("phone") || undefined,
        organization: text("organization") || undefined, message: text("message") || undefined,
        details: Object.keys(details).length ? details : undefined, website: text("website") },
      { onError: (err) => setError(err.message) },
    );
  }

  if (send.isSuccess) return <div className="note note--ok" role="status">{done}</div>;

  const field = (name: string, label: string, input: ReactNode) => (
    <div className="field" key={name}>
      <label htmlFor={`${id}-${name}`}>{label}</label>
      {input}
    </div>
  );
  const input = (name: string, opts: { type?: string; required?: boolean; autoComplete?: string } = {}) => (
    <input id={`${id}-${name}`} name={name} type={opts.type ?? "text"} required={opts.required} autoComplete={opts.autoComplete} />
  );

  return (
    <form className={`form ${compact ? "form--compact" : ""}`} onSubmit={onSubmit}>
      <div className="form__grid">
        {field("name", "Name *", input("name", { required: true, autoComplete: "name" }))}
        {field("email", "Email *", input("email", { type: "email", required: true, autoComplete: "email" }))}
        {askPhone && field("phone", "Phone", input("phone", { type: "tel", autoComplete: "tel" }))}
        {askOrganization && field("organization", "Organization", input("organization", { autoComplete: "organization" }))}
        {extra.map((f) => field(f.name, f.label + (f.required ? " *" : ""),
          f.type === "textarea" ? <textarea id={`${id}-${f.name}`} name={f.name} rows={4} required={f.required} />
          : f.type === "select" ? (
            <select id={`${id}-${f.name}`} name={f.name} required={f.required} defaultValue={f.defaultValue ?? ""}>
              <option value="" disabled>Choose one</option>
              {f.options?.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : input(f.name, { required: f.required })))}
        {askMessage && field("message", messageLabel, <textarea id={`${id}-message`} name="message" rows={compact ? 3 : 5} />)}
      </div>
      {/* 🧠 Spam trap: hidden from people (and screen readers), but bots fill it in. */}
      <div className="trap" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {error && <p className="note note--problem" role="alert">{error}</p>}
      <button className="button" type="submit" disabled={send.isPending}>
        {send.isPending ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
