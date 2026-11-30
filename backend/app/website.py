"""What the public website needs from the database (ADR 0007).

- Speaker profiles: title, company, photo and bio, loaded from a speakers CSV.
- Sponsors: logos and links, loaded from a sponsors CSV.
- Inquiries: the website's forms (question, sponsor, speaker, "send me updates").

🧠 The same API serves the app AND the website. The website never gets its own
copy of the agenda or speakers: if the organizer moves a talk to another room,
the website and every phone show the new room on their next refresh.
"""
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.csv_utils import EMAIL_PATTERN, decode_csv, read_rows
from app.models import (SPONSOR_TIERS, Event, EventRole, Inquiry, Session as AgendaSession,
                        SessionSpeaker, Sponsor, User)
from app.people import PeopleBook
from app.schemas import (InquiryIn, RowProblem, ScheduleImportReport, SpeakerOut,
                         SpeakerProfileOut, SpeakerSessionOut)


def safe_url(value: str | None) -> str | None:
    """Only http(s) links reach the website.

    🧠 A spreadsheet cell like `javascript:alert(1)` would otherwise become a
    clickable link that runs code on our site (a classic XSS trick). So any
    link we store must start with https:// or http://.
    """
    if not value:
        return None
    value = value.strip()
    return value if value.lower().startswith(("https://", "http://")) else None


def full_name(user: User) -> str:
    return f"{user.first_name} {user.last_name}".strip()


def speaker_out(user: User) -> SpeakerOut:
    """A speaker inside an agenda session (public: no email)."""
    return SpeakerOut(id=user.id, name=full_name(user), company=user.company,
                      job_title=user.job_title, photo_url=user.photo_url)


# Speakers --------------------------------------------------------------------

SPEAKER_ALIASES: dict[str, set[str]] = {
    "name": {"name", "speaker", "speaker_name", "full_name"},
    "email": {"email", "speaker_email", "email_address"},
    "job_title": {"title", "job_title", "position", "position_title", "role"},
    "company": {"organization", "organisation", "company", "employer", "affiliation"},
    "photo_url": {"photo", "photo_url", "headshot", "image", "picture"},
    "bio": {"bio", "biography", "about", "speaker_bio"},
}
PROFILE_FIELDS = ("job_title", "company", "photo_url", "bio")
SPEAKER_MAX = {"job_title": 200, "company": 200, "photo_url": 500}


def import_speakers(db: Session, event: Event, raw: bytes) -> ScheduleImportReport:
    """Speakers and their public profile. Matched by email, like everyone else,
    so a speaker who is also in the agenda sheet is ONE person.

    A blank cell never erases what we already have (same rule as registrants):
    the profile may have been filled in by the registration import.
    """
    rows = read_rows(decode_csv(raw), SPEAKER_ALIASES, required=["email"])
    people = PeopleBook(db, event)
    skipped: list[RowProblem] = []
    warnings: list[RowProblem] = []
    seen: dict[str, int] = {}
    created_before = people.created
    updated = unchanged = rows_read = 0

    for row, v in rows:
        rows_read += 1
        email = v["email"].lower()
        if not EMAIL_PATTERN.match(email):
            skipped.append(RowProblem(row=row, item=v.get("name") or None,
                                      reason=f"'{v['email']}' doesn't look like an email"))
            continue
        if email in seen:
            skipped.append(RowProblem(row=row, item=email, reason=f"same email as row {seen[email]}"))
            continue
        too_long = [f for f, limit in SPEAKER_MAX.items() if len(v.get(f, "")) > limit]
        if too_long:
            skipped.append(RowProblem(row=row, item=email, reason=f"too long: {', '.join(too_long)}"))
            continue
        seen[email] = row

        if v.get("photo_url") and not safe_url(v["photo_url"]):
            warnings.append(RowProblem(row=row, item=email,
                                       reason="photo must be a link starting with https://, ignored"))
            v["photo_url"] = ""

        is_new = db.scalar(select(User.id).where(User.email == email)) is None
        user = people.person(email, v.get("name"))
        people.give_role(user, "speaker")
        changed = False
        for field in PROFILE_FIELDS:
            value = v.get(field)
            if value and getattr(user, field) != value:
                setattr(user, field, value)
                changed = True
        if not is_new:
            updated += changed
            unchanged += not changed

    db.commit()
    return ScheduleImportReport(event_slug=event.slug, rows_read=rows_read,
                                created=people.created - created_before, updated=updated,
                                unchanged=unchanged, people_created=people.created - created_before,
                                skipped=skipped, warnings=warnings)


def event_speakers(db: Session, event: Event) -> list[SpeakerProfileOut]:
    """Everyone speaking at the event: people with the speaker role, plus anyone
    named on a session (in case the agenda sheet came first). A to Z."""
    local = ZoneInfo(event.timezone)

    by_role = db.scalars(select(User).join(EventRole, EventRole.user_id == User.id)
                         .where(EventRole.event_id == event.id, EventRole.role == "speaker")).all()
    links = db.scalars(
        select(SessionSpeaker).join(AgendaSession, AgendaSession.id == SessionSpeaker.session_id)
        .where(AgendaSession.event_id == event.id)
        .options(selectinload(SessionSpeaker.user),
                 selectinload(SessionSpeaker.session).selectinload(AgendaSession.room))
    ).all()

    people: dict = {u.id: u for u in by_role}
    sessions: dict = {u.id: [] for u in by_role}
    for link in links:
        people.setdefault(link.user_id, link.user)
        sessions.setdefault(link.user_id, []).append(link.session)

    out = []
    for uid, user in people.items():
        talks = sorted(sessions.get(uid, []), key=lambda s: s.starts_at)
        out.append(SpeakerProfileOut(
            id=user.id, name=full_name(user), company=user.company, job_title=user.job_title,
            photo_url=user.photo_url, bio=user.bio,
            sessions=[SpeakerSessionOut(id=s.id, title=s.title, track=s.track,
                                        room=s.room.name if s.room else None,
                                        starts_at=s.starts_at.astimezone(local),
                                        ends_at=s.ends_at.astimezone(local)) for s in talks],
        ))
    return sorted(out, key=lambda p: (p.name.split(" ")[-1].lower(), p.name.lower()))


# Sponsors --------------------------------------------------------------------

SPONSOR_ALIASES: dict[str, set[str]] = {
    "name": {"name", "sponsor", "sponsor_name", "company", "organization", "organisation"},
    "tier": {"tier", "level", "sponsorship", "sponsor_level"},
    "logo_url": {"logo", "logo_url", "image"},
    "website_url": {"website", "website_url", "url", "link", "site"},
    "sort_order": {"order", "sort_order", "position", "rank"},
}


def import_sponsors(db: Session, event: Event, raw: bytes) -> ScheduleImportReport:
    """Sponsors, matched by name. Like the agenda and booths, the sheet is the
    source of truth for a sponsor's details (a blank logo cell = no logo), and
    sponsors missing from the file are kept with a warning, never deleted."""
    rows = read_rows(decode_csv(raw), SPONSOR_ALIASES, required=["name"])
    existing = {s.name.lower(): s for s in db.scalars(select(Sponsor).where(Sponsor.event_id == event.id))}
    skipped: list[RowProblem] = []
    warnings: list[RowProblem] = []
    seen: dict[str, int] = {}
    created = updated = unchanged = rows_read = 0

    for row, v in rows:
        rows_read += 1
        name = v["name"]
        if not name:
            skipped.append(RowProblem(row=row, item=None, reason="missing sponsor name"))
            continue
        if name.lower() in seen:
            skipped.append(RowProblem(row=row, item=name, reason=f"same name as row {seen[name.lower()]}"))
            continue
        if len(name) > 200:
            skipped.append(RowProblem(row=row, item=name[:40], reason="name is too long"))
            continue
        seen[name.lower()] = row

        tier = (v.get("tier") or "partner").lower()
        if tier not in SPONSOR_TIERS:
            warnings.append(RowProblem(row=row, item=name,
                                       reason=f"tier '{v['tier']}' not recognised, saved as 'partner'"))
            tier = "partner"
        links = {}
        for field in ("logo_url", "website_url"):
            links[field] = safe_url(v.get(field))
            if v.get(field) and links[field] is None:
                warnings.append(RowProblem(row=row, item=name,
                                           reason=f"{field.replace('_', ' ')} must start with https://, ignored"))
        try:
            order = int(v["sort_order"]) if v.get("sort_order") else row
        except ValueError:
            warnings.append(RowProblem(row=row, item=name, reason="order must be a whole number"))
            order = row

        details = dict(tier=tier, sort_order=order, **links)
        sponsor = existing.get(name.lower())
        if sponsor is None:
            db.add(Sponsor(event_id=event.id, name=name, **details))
            created += 1
        elif any(getattr(sponsor, k) != val for k, val in details.items()):
            for k, val in details.items():
                setattr(sponsor, k, val)
            updated += 1
        else:
            unchanged += 1

    for key, sponsor in existing.items():
        if key not in seen:
            warnings.append(RowProblem(row=0, item=sponsor.name,
                                       reason="in the database but not in this file (kept, not deleted)"))
    db.commit()
    return ScheduleImportReport(event_slug=event.slug, rows_read=rows_read, created=created,
                                updated=updated, unchanged=unchanged, people_created=0,
                                skipped=skipped, warnings=warnings)


TIER_RANK = {tier: i for i, tier in enumerate(SPONSOR_TIERS)}


def event_sponsors(db: Session, event: Event) -> list[Sponsor]:
    """Platinum first, then gold..., and within a tier the sheet's order."""
    sponsors = db.scalars(select(Sponsor).where(Sponsor.event_id == event.id)).all()
    return sorted(sponsors, key=lambda s: (TIER_RANK[s.tier], s.sort_order, s.name.lower()))


# Inquiries -------------------------------------------------------------------

def save_inquiry(db: Session, event: Event, body: InquiryIn) -> Inquiry | None:
    """Store a website form. Returns None (and stores nothing) for spam-trap hits.

    🧠 The honeypot: the form has a hidden "website" box. People can't see it,
    so they leave it empty. Simple spam bots fill in every box they find.
    """
    if body.website:
        return None
    inquiry = Inquiry(event_id=event.id, kind=body.kind, name=body.name.strip(),
                      email=body.email.strip().lower(), phone=body.phone or None,
                      organization=body.organization or None, message=body.message or None,
                      details=body.details or None)
    db.add(inquiry)
    db.commit()
    return inquiry
