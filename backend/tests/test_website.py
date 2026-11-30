"""The public website's endpoints (ADR 0007): event summary, speakers, sponsors,
public booths and the website's forms."""
from pathlib import Path

from sqlalchemy import select

from app.models import Inquiry
from tests.conftest import upload_csv

DATA = Path(__file__).resolve().parent.parent / "sample_data"


def load(client, what: str, name: str | None = None):
    path = DATA / (name or f"{what}_sample.csv")
    return upload_csv(client, f"/admin/events/cdc/{what}/import", path.read_bytes())


# Speakers ---------------------------------------------------------------------

def test_speaker_import_reports_bad_rows_and_unsafe_photo_links(client, cdc):
    report = load(client, "speakers").json()
    assert report["rows_read"] == 4
    assert report["created"] == 3
    assert [p["row"] for p in report["skipped"]] == [5]
    assert any("https://" in w["reason"] for w in report["warnings"])


def test_speakers_page_joins_profiles_with_their_sessions(client, anon_client, cdc):
    load(client, "agenda")
    load(client, "speakers")
    speakers = {s["name"]: s for s in anon_client.get("/events/cdc/speakers").json()}

    priya = speakers["Priya Raman"]
    assert priya["job_title"] == "Director of Product Security"
    assert priya["photo_url"] == "https://images.example.com/priya.jpg"
    assert [t["title"] for t in priya["sessions"]] == [
        "Securing Connected Medical Devices", "Panel: Careers in Cyber"]
    assert priya["sessions"][0]["starts_at"].startswith("2027-04-16T09:00:00-05:00")

    # On the speakers sheet but not on any session yet: still listed
    assert speakers["Dr. Kemi Adeyemi"]["sessions"] == []
    # The javascript: link never made it into the database
    assert speakers["Dr. Kemi Adeyemi"]["photo_url"] is None
    # Public page: no emails anywhere
    assert "@" not in str(speakers)


def test_blank_speaker_cells_never_erase(client, cdc):
    load(client, "speakers")
    upload_csv(client, "/admin/events/cdc/speakers/import",
               "Email,Title,Bio\npriya.raman@example.com,,\n")
    speakers = {s["name"]: s for s in client.get("/events/cdc/speakers").json()}
    assert speakers["Priya Raman"]["job_title"] == "Director of Product Security"


def test_agenda_speakers_carry_title_and_photo(client, anon_client, cdc):
    load(client, "agenda")
    load(client, "speakers")
    sessions = {s["title"]: s for s in anon_client.get("/events/cdc/agenda").json()["sessions"]}
    (priya,) = sessions["Securing Connected Medical Devices"]["speakers"]
    assert priya["job_title"] == "Director of Product Security"
    assert priya["photo_url"].startswith("https://")
    assert "email" not in priya


# Sponsors ---------------------------------------------------------------------

def test_sponsors_sorted_by_tier_then_order(client, anon_client, cdc):
    report = load(client, "sponsors").json()
    assert report["created"] == 4
    reasons = " | ".join(w["reason"] for w in report["warnings"])
    assert "tier 'Community' not recognised" in reasons
    assert "website url must start with https://" in reasons

    sponsors = anon_client.get("/events/cdc/sponsors").json()
    assert [s["name"] for s in sponsors] == ["Keystone Security", "Harbor Cloud", "Lumen Labs", "Career Commons"]
    assert sponsors[2]["website_url"] is None


def test_sponsor_reupload_updates_and_keeps_missing(client, cdc):
    load(client, "sponsors")
    report = upload_csv(client, "/admin/events/cdc/sponsors/import",
                        "Sponsor,Tier\nHarbor Cloud,Platinum\n").json()
    assert report["updated"] == 1
    assert sum("kept, not deleted" in w["reason"] for w in report["warnings"]) == 3


def test_only_admins_upload_sponsors(anon_client, cdc):
    response = upload_csv(anon_client, "/admin/events/cdc/sponsors/import", "Sponsor\nX\n")
    assert response.status_code == 401


# Event summary and booths -----------------------------------------------------

def test_event_summary_in_local_time_with_counts(client, anon_client, cdc):
    load(client, "agenda")
    summary = anon_client.get("/events/cdc").json()
    assert summary["name"] == "CDC"
    assert summary["starts_at"] == "2027-04-16T07:30:00-05:00"
    assert summary["session_count"] == 13
    assert summary["speaker_count"] == 8
    assert anon_client.get("/events/nope").status_code == 404


def test_public_booths_hide_the_qr_secret(client, anon_client, cdc):
    upload_csv(client, "/admin/events/cdc/booths/import", (DATA / "booths_sample.csv").read_bytes())
    booths = anon_client.get("/events/cdc/booths").json()
    assert booths[0]["name"] == "Career Commons"
    assert set(booths[0]) == {"id", "name", "description", "location_label"}


# Inquiries --------------------------------------------------------------------

SPEAKER_FORM = {
    "kind": "speaker", "name": "Ada Morgan", "email": "Ada@Example.com",
    "organization": "Harbor Cloud", "message": "I'd love to speak.",
    "details": {"talk_title": "Zero Trust on a Budget", "abstract": "How small teams do it."},
}


def test_website_form_is_saved_and_admins_can_read_it(client, anon_client, cdc):
    assert anon_client.post("/events/cdc/inquiries", json=SPEAKER_FORM).status_code == 202
    (saved,) = client.get("/admin/events/cdc/inquiries").json()
    assert saved["email"] == "ada@example.com"
    assert saved["details"]["talk_title"] == "Zero Trust on a Budget"
    assert client.get("/admin/events/cdc/inquiries?kind=sponsor").json() == []
    assert anon_client.get("/admin/events/cdc/inquiries").status_code == 401


def test_spam_trap_answers_the_same_but_saves_nothing(anon_client, cdc, db):
    response = anon_client.post("/events/cdc/inquiries", json={**SPEAKER_FORM, "website": "http://spam"})
    assert response.status_code == 202
    assert db.scalars(select(Inquiry)).all() == []


def test_bad_forms_are_rejected(anon_client, cdc):
    assert anon_client.post("/events/cdc/inquiries", json={**SPEAKER_FORM, "email": "nope"}).status_code == 422
    assert anon_client.post("/events/cdc/inquiries", json={**SPEAKER_FORM, "kind": "hack"}).status_code == 422
    huge = {f"f{i}": "x" for i in range(20)}
    assert anon_client.post("/events/cdc/inquiries", json={**SPEAKER_FORM, "details": huge}).status_code == 422
