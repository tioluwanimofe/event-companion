# cyberdatacon.com 2.0: every fix, and where it lives

Tio's fixes PDF (2026-11-30), one row each, plus what the scrape of the old site turned up.
Code lives in [`site/`](../site) and [`packages/shared/`](../packages/shared). Why it's built
this way: [ADR 0007](decisions/0007-website-and-shared-code.md).

![The new home page](images/site-home.png)

## From Tio's PDF

| # | Old site | 2.0 | Where |
|---|---|---|---|
| 1 | Track icons (Healthcare, IoT…) turn the cursor into a pointer but go nowhere | Each icon **is** a link to its track page (`/tracks/iot`), which explains the track and lists its sessions from the live agenda, with a link to `/schedule?track=IoT`. Hover lifts the tile and lights the border. | `pages/HomePage.tsx`, `pages/TrackPage.tsx`, `.track-tile` in `site.css` |
| 2 | The CYBERDATACON banner: pointer cursor, but is it clickable? | The **header logo** is a real link home (labelled "CyberDataCon home", hover highlight). The big **hero banner** is decoration: plain cursor, no hover effect; only its two buttons are clickable. | `components/Layout.tsx`, `.hero` in `site.css` |
| 3 | Home page is an endless scroll of every section | Home answers *what, when, where*, gives two actions (Get tickets, Get 2027 updates), and links to real pages: three "Plan your day" cards, six track tiles, one app banner. Everything else has its own page. | `pages/HomePage.tsx` |
| 4 | The chat box is maroon, unlike the rest of the site | "Have a question?" is our own widget, drawn from the site's color tokens, so it can't drift. Questions land in the same `inquiries` table as every form. | `components/QuestionWidget.tsx`, `styles/tokens.css` |
| 5 | Clicking About gives `cyberdatacon.com/#section-RV4RID76OX` | Real addresses: `/about`, `/schedule`, `/speakers`, `/tracks`, `/sponsors`, `/location`, `/call-for-speakers`, `/tickets`, `/contact`, `/2025`. Every page sets its own tab title. Old links redirect (`/conference-schedule-839793` → `/schedule`). | `App.tsx`, `usePageMeta.ts`, `site/netlify.toml` |
| 6 | Speaker cards on the schedule page are unclear | `SpeakerCard` reads in one order: photo → name → title and organization → the talk (time · room, title, track) → "Read bio". Broken photo links fall back to initials. Shared with the app. | `packages/shared/src/components/SpeakerCard.tsx` |

![Speaker cards](images/site-speakers.png)

## Also fixed (found while scraping)

- The schedule page was titled **"ORDER PAGE"**, with the template's meta description
  ("description for your awesome landing page") and author "Your Name". Each page now has a real
  title and description.
- The home page says 2027 but shows the **2025** agenda and speakers; the call-for-speakers page
  shows a **2023** agenda. 2.0 shows the live 2027 data from the API, and, until it's posted, says
  "coming soon" and links to a clearly labelled **2025 archive** (`/2025`).
- Copyright years disagreed (2025 vs 2026) across pages; now one footer, one year.
- Sponsor logos had no names (empty alt text). Sponsors now come from a CSV with a name for each.

## Needs Dr. Simmons / Tio before going live

1. **Copy review:** the About text, track descriptions and ticket page were rewritten in plain
   words from the old site's content. Dr. Simmons should approve the wording.
2. **2025 speaker photos:** matched to names by their order on the old page. Check each face.
3. **2025 sponsor names:** the old page only had unnamed logos, so the archive leaves them out.
4. **Privacy policy / Legal / Affiliate Agreement:** the old footer links had no content we could
   read. Send the text and they get their own pages.
5. **Domain:** the site deploys to a `.netlify.app` preview first. Moving `cyberdatacon.com` is
   Dr. Simmons's call.
