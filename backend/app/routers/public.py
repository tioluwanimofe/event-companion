"""Public endpoints: what any attendee (or the event website) can read.

No emails or private details here. Speakers show name and company only.
"""
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.db import get_db
from app.models import Booth, Event, Session as AgendaSession, SessionSpeaker
from app.schemas import (AgendaOut, EventSummaryOut, InquiryIn, PublicBoothOut, SessionOut,
                         SpeakerProfileOut, SponsorOut)
from app.website import event_speakers, event_sponsors, save_inquiry, speaker_out

router = APIRouter(prefix="/events", tags=["Public"])


def public_event_or_404(db: Session, slug: str) -> Event:
    event = db.scalar(select(Event).where(Event.slug == slug))
    if event is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"No event with slug '{slug}'")
    return event


@router.get("/{slug}", response_model=EventSummaryOut)
def get_event(slug: str, db: Session = Depends(get_db)):
    """Name, venue, dates and counts: the website's home page and header."""
    event = public_event_or_404(db, slug)
    local = ZoneInfo(event.timezone)
    sessions = db.scalar(select(func.count()).where(AgendaSession.event_id == event.id))
    return EventSummaryOut(slug=event.slug, name=event.name, venue=event.venue,
                           timezone=event.timezone, starts_at=event.starts_at.astimezone(local),
                           ends_at=event.ends_at.astimezone(local), session_count=sessions,
                           speaker_count=len(event_speakers(db, event)))


@router.get("/{slug}/agenda", response_model=AgendaOut)
def get_agenda(slug: str, db: Session = Depends(get_db)):
    """The event's sessions in time order, with times in the event's local time."""
    event = public_event_or_404(db, slug)
    local = ZoneInfo(event.timezone)
    sessions = db.scalars(
        select(AgendaSession).where(AgendaSession.event_id == event.id)
        .order_by(AgendaSession.starts_at, AgendaSession.title)
        .options(selectinload(AgendaSession.room),
                 selectinload(AgendaSession.speakers).selectinload(SessionSpeaker.user))
    ).all()
    return AgendaOut(
        event_slug=event.slug, event_name=event.name, timezone=event.timezone,
        sessions=[SessionOut(
            id=s.id, title=s.title, description=s.description, track=s.track, kind=s.kind,
            room=s.room.name if s.room else None, building=s.room.building if s.room else None,
            # Stored as UTC; shown as Nashville time (ADR 0003, choice 6)
            starts_at=s.starts_at.astimezone(local), ends_at=s.ends_at.astimezone(local),
            speakers=[speaker_out(link.user) for link in s.speakers],
        ) for s in sessions],
    )


@router.get("/{slug}/speakers", response_model=list[SpeakerProfileOut])
def get_speakers(slug: str, db: Session = Depends(get_db)):
    """Everyone speaking, A to Z by last name, each with their sessions."""
    return event_speakers(db, public_event_or_404(db, slug))


@router.get("/{slug}/sponsors", response_model=list[SponsorOut])
def get_sponsors(slug: str, db: Session = Depends(get_db)):
    """Sponsors, top tier first."""
    return event_sponsors(db, public_event_or_404(db, slug))


@router.get("/{slug}/booths", response_model=list[PublicBoothOut])
def get_booths(slug: str, db: Session = Depends(get_db)):
    """The career booths, A to Z. 🧠 Never the QR token: anyone holding it
    could "visit" a booth without being there."""
    event = public_event_or_404(db, slug)
    return [PublicBoothOut(id=b.id, name=b.name, description=b.description,
                           location_label=b.location_label)
            for b in db.scalars(select(Booth).where(Booth.event_id == event.id).order_by(Booth.name))]


@router.post("/{slug}/inquiries", status_code=status.HTTP_202_ACCEPTED, response_class=Response)
def post_inquiry(slug: str, body: InquiryIn, db: Session = Depends(get_db)):
    """A website form: a question, a sponsor or speaker enquiry, or "send me updates".

    Always answers 202 with no body, even for the spam trap, so bots learn nothing.
    """
    save_inquiry(db, public_event_or_404(db, slug), body)
    return Response(status_code=status.HTTP_202_ACCEPTED)
