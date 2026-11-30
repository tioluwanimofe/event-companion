// The shapes the API sends back. Each one mirrors a class in backend/app/schemas.py.
// 🧠 If you change a schema in Python, change it here too (or TypeScript can't warn you).
// Dates arrive as ISO strings like "2027-04-16T10:42:00-05:00".

export interface MyRole {
  event_slug: string;
  role: string;
}

/** GET /api/auth/me (MeOut) */
export interface Me {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_platform_admin: boolean;
  roles: MyRole[];
}

/** GET /api/scan/{token} (ScanPreview): shown before anything is shared */
export interface ScanPreview {
  booth_name: string;
  description: string | null;
  location_label: string | null;
  event_name: string;
  signed_in: boolean;
  already_shared_at: string | null;
}

/** POST /api/scan/{token} (ScanResult) */
export interface ScanResult {
  booth_name: string;
  location_label: string | null;
  preloaded_notes: string | null;
  shared_at: string;
  first_time: boolean;
}

/** GET /api/me/booth-visits (VisitOut) */
export interface Visit {
  event_slug: string;
  booth_name: string;
  location_label: string | null;
  preloaded_notes: string | null;
  shared_at: string;
}

/** GET /api/my-booths (MyBoothOut): booths I run */
export interface MyBooth {
  id: string;
  event_slug: string;
  name: string;
  location_label: string | null;
  lead_count: number;
  leads_csv: string; // e.g. "/my-booths/<id>/leads.csv" (add /api in front)
}

/** GET /api/my-booths/{id}/leads (LeadOut): someone who tapped "Share my profile" */
export interface Lead {
  first_name: string;
  last_name: string;
  email: string;
  company: string | null;
  job_title: string | null;
  is_student: boolean | null;
  university: string | null;
  major: string | null;
  shared_at: string;
}

/** A speaker inside an agenda session (SpeakerOut). Public: never an email. */
export interface Speaker {
  id: string;
  name: string;
  company: string | null;
  job_title: string | null;
  photo_url: string | null;
}

export type SessionKind = "keynote" | "breakout" | "panel" | "meal" | "networking" | "other";

export interface AgendaSession {
  id: string;
  title: string;
  description: string | null;
  track: string | null;
  kind: SessionKind;
  room: string | null;
  building: string | null;
  starts_at: string; // with the event's offset, e.g. "2027-04-16T09:30:00-05:00"
  ends_at: string;
  speakers: Speaker[];
}

/** GET /api/events/{slug}/agenda (AgendaOut) */
export interface Agenda {
  event_slug: string;
  event_name: string;
  timezone: string; // IANA name, e.g. "America/Chicago"
  sessions: AgendaSession[];
}

// ---- The public website (ADR 0007) ----

/** GET /api/events/{slug} (EventSummaryOut) */
export interface EventSummary {
  slug: string;
  name: string;
  venue: string | null;
  timezone: string;
  starts_at: string;
  ends_at: string;
  session_count: number;
  speaker_count: number;
}

/** A talk on a speaker's card (SpeakerSessionOut) */
export interface SpeakerSession {
  id: string;
  title: string;
  track: string | null;
  room: string | null;
  starts_at: string;
  ends_at: string;
}

/** GET /api/events/{slug}/speakers (SpeakerProfileOut) */
export interface SpeakerProfile {
  id: string;
  name: string;
  company: string | null;
  job_title: string | null;
  photo_url: string | null;
  bio: string | null;
  sessions: SpeakerSession[];
}

export type SponsorTier = "platinum" | "gold" | "silver" | "partner";

/** GET /api/events/{slug}/sponsors (SponsorOut) */
export interface Sponsor {
  id: string;
  name: string;
  tier: SponsorTier;
  logo_url: string | null;
  website_url: string | null;
}

/** GET /api/events/{slug}/booths (PublicBoothOut): no QR token, ever */
export interface PublicBooth {
  id: string;
  name: string;
  description: string | null;
  location_label: string | null;
}

export type InquiryKind = "question" | "sponsor" | "speaker" | "updates";

/** POST /api/events/{slug}/inquiries (InquiryIn) */
export interface Inquiry {
  kind: InquiryKind;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  message?: string;
  details?: Record<string, string>;
  /** The spam trap. Always send it empty. */
  website?: string;
}
