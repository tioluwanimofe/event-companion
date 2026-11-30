# 0007: cyberdatacon.com 2.0 lives in this repo and shares code and data with the app

## Status

**Proposed**, 2026-11-30. Built on the recommended option (A) so Tio can see it working.
Tio decides; if he picks B or C, the code moves but the components and API stay the same.

## Context

Dr. Simmons's current site (cyberdatacon.com) is a page-builder site. Tio listed what's wrong with
it ([website-fixes.md](../website-fixes.md)): things that look clickable but aren't, one endless
home page, `/#section-RV4RID76OX` addresses, a chat box in someone else's colors, unclear speaker
cards. The scrape found more: the agenda and speakers are still 2025, and the schedule page's
title is literally "ORDER PAGE".

The bigger reason to rebuild: **the website and the Event Companion app show the same things.**
The agenda, the speakers, the sponsors and the career booths are on the website before the event
and in the app on the day. If they live in two places, they *will* disagree (a room changes, one
gets updated, the other doesn't).

## The picture 🧠

```mermaid
flowchart TB
  subgraph repo["event-companion repo (npm workspaces)"]
    S["packages/shared\n@cdc/shared\nAPI client · types · hooks\nSessionCard · SpeakerCard · AgendaList"]
    APP["frontend/\nEvent Companion app (PWA)"]
    SITE["site/\ncyberdatacon.com 2.0"]
    API["backend/\nFastAPI"]
    APP -- imports --> S
    SITE -- imports --> S
  end
  P1["📱 app.cyberdatacon.com"] --> N1["Netlify site 1"]
  P2["💻 cyberdatacon.com"] --> N2["Netlify site 2"]
  N1 -- "/api/*" --> R["Render: FastAPI"]
  N2 -- "/api/*" --> R
  R --> DB[("Neon Postgres\nagenda · speakers · sponsors · booths · inquiries")]
```

One database, one API, two websites, one box of shared parts.

## Decision 1: where the website's code lives (Tio's call)

| | **A. Same repo, two apps + shared package (recommended)** | B. One React app, two sections | C. Separate repo |
|---|---|---|---|
| How | `site/` and `frontend/` are separate Vite apps; both import `@cdc/shared` (npm workspaces) | Site pages and app pages are routes in `frontend/` | New repo; shared code copied or published to npm |
| Shared cards | Imported, always in sync | Same files | Copied (drift) or versioned package (ceremony) |
| Deploys | Two Netlify sites from one repo | One | Two repos, two pipelines |
| PWA | Only the app is installable | The whole website becomes the installable app and its service worker caches marketing pages | Only the app |
| Brand | Each app sets its own CSS tokens | Two brands fighting in one stylesheet | Separate |
| Interview story | "Monorepo with a shared component library" | "One big app" | "Two repos" |

**Why A:** the site and the app have different jobs (marketing for everyone vs. a tool in your hand
on the day), different addresses and different brands, but the same data and the same cards.
A monorepo with a shared package is exactly the tool for "different apps, same parts".
It's how big teams (Google, Vercel, Shopify) organize front-ends.

## Decision 2: what comes from the API vs. the site's own files

**The rule:** *if the app also needs it, it comes from the API.*

| From the API (organizer uploads a CSV, both apps update) | In `site/src/content.ts` (edit the file) |
|---|---|
| Agenda, rooms, tracks of each session | Tagline, About text, track descriptions |
| Speakers (new: title, photo, bio via a speakers CSV) | Call-for-speakers formats and topics |
| Sponsors (new table, sponsors CSV) | Venue address and directions |
| Career booths (public list, never the QR secret) | The 2025 archive (history never changes) |
| Event name and date | Ticket link (registration stays in the CRM) |

New API endpoints (all under `/api/events/{slug}`): `GET /` (summary), `GET /speakers`,
`GET /sponsors`, `GET /booths`, `POST /inquiries`. Admin: speakers and sponsors CSV imports, and
`GET /api/admin/events/{slug}/inquiries`. Details in [database.md](../database.md).

## Decision 3: the website's forms go to our own API

The old "Have a question?" box was the CRM's chat widget, in the CRM's colors. Now every form
(question, sponsor, speaker proposal, "send me 2027 updates") is one `InquiryForm` component that
POSTs to `/api/events/{slug}/inquiries`, stored in a new `inquiries` table. Organizers read them in
`/api/docs` today, and in an admin screen later.

Spam: a hidden "honeypot" field. People never see it; bots fill it in; we answer `202` either way
and save nothing. That's enough for an event site; rate-limiting can come if bots get smarter.

**Registration stays in the CRM** (its CSV export feeds the app, per the requirements). The site's
`/tickets` page links to it; the old `/order-form36453254` address redirects there.

## Decision 4: same one-address rule as the app (ADR 0005)

The website calls `/api/...` on its own address and Netlify forwards it to Render. No CORS, no
cross-site cookies. `site/netlify.toml` also 301-redirects the old addresses
(`/conference-schedule-839793` → `/schedule`, `/call-for-speakers-page` → `/call-for-speakers`) so
links people already shared keep working.

## Security notes 🧠

- **Links from spreadsheets must start with `https://`** (or `http://`). Otherwise a cell like
  `javascript:alert(1)` would become a clickable link that runs code on our site (XSS).
  `safe_url()` in `backend/app/website.py` drops anything else, with a warning in the import report.
- Public speaker and booth data never includes emails or QR tokens (tests check this).

## Consequences

- ✅ One agenda, one speakers list: change a room once, the site and every phone show it.
- ✅ The app's agenda now shows speaker photos and titles too (it uses the same `SessionCard`).
- ⚠️ `npm install` now runs at the **repo root** (VS Code task 6). The app's `netlify.toml` builds
  from the root too; clear any "Base directory = frontend" in Netlify's UI.
- ⚠️ The free Render API sleeps (ADR 0006). The website shows "the server is waking up" after
  4 seconds. Before the site goes live on cyberdatacon.com, the API needs an always-on plan.
- 🔜 Open questions for later ADRs:
  1. **Shared sign-in** between `cyberdatacon.com` and `app.cyberdatacon.com`: set the session
     cookie's `Domain=.cyberdatacon.com`, or keep sign-in in the app only (today's choice).
  2. **Search engines:** the site renders in the browser. Google handles that, but pre-rendering
     each page to HTML at build time would make it faster and more robust.
  3. **An admin screen** for inquiries, speakers and sponsors (today: `/api/docs` + CSV).
