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

## Round 2: "looks AI-made", so keep the old site's pictures and add motion

Tio's feedback after the first preview: more animation, and more of the original pictures so it
reads as *cyberdatacon.com improved*, not a new template.

| What | Where |
|---|---|
| The old site's own images (39 files, list and sources in `MANIFEST.md`), shrunk for the web: 5.3 MB to 1.8 MB | `site/public/images/old-site/` |
| Hero: the original "The Awakening" logo over the original waveform banner, which drifts slowly | `pages/HomePage.tsx`, `.hero` in `site.css` |
| Header: the circuit "D" mark next to the name (turns on hover) | `components/Layout.tsx` |
| Track tiles use the original track icons | `components/TrackIcon.tsx` |
| Home: expo photo, a moving row of the 2025 speakers, the campus photo, the 2025 partner logos | `pages/HomePage.tsx`, `components/Marquee.tsx` |
| Track pages show the old "Security by industry" photos (Healthcare, IoT, Mobile Security) | `pages/TrackPage.tsx` |
| Location: the campus photo. Sponsors: the presenter banner, and the 2025 partners until 2027 sponsors are in | `pages/LocationPage.tsx`, `pages/SponsorsPage.tsx` |
| Call for speakers: the "ideal speaker" icons | `pages/CallForSpeakersPage.tsx` |
| Motion: sections fade up as you scroll, cards lift on hover. **All of it switches off** when someone's device asks for reduced motion | `components/Reveal.tsx`, end of `site.css` |

🧠 **Why the moving row is drawn twice:** to loop forever, the strip holds two identical copies and
slides by exactly half. The second copy is `aria-hidden`, so a screen reader reads each speaker once
(a test checks this).

Things to know:
- The old track icons don't really match their names (a rocket for Healthcare). We kept them because
  they're the brand's; Dr. Simmons may want new ones.
- Fixed the spelling of "Bryan F. Thornton" in the 2025 archive.

## Round 3: Dr. Simmons's review (2026-11-30)

He approved the design ("Looks great", "The design is cool") and asked for these changes. He wants
the call for speakers live first, so he can start marketing it.

| He asked | Done | Where |
|---|---|---|
| Don't say "Look back on 2025": with no 2026 conference, it reads like a skipped year | Every link and heading now says **previous / past conferences**. The page moved to `/past-conferences`, and `/2025` still lands there | `App.tsx`, `ArchivePage.tsx`, Home, Schedule, Speakers, About, footer |
| Move About to the front | About is the first menu item | `components/Layout.tsx` (`NAV`) |
| A "request to speak" button on each track, opening the form with that track chosen | Each track page has **Request to speak in {track}**. It opens `/call-for-speakers?track=…#propose` with a new "Track you'd like to speak in" dropdown already set | `TrackPage.tsx`, `CallForSpeakersPage.tsx`, `InquiryForm.tsx` (`defaultValue`) |
| Sponsor logos, with a "Become a sponsor" link above and below | A button in the banner above the logos and another one below them. Both jump to the form | `SponsorsPage.tsx` |
| An FAQ is better than a chatbot for an event | New `/faq` page, built only from facts already on the site. "Still have a question?" form at the bottom. The question box links to it | `FaqPage.tsx`, `QuestionWidget.tsx` |
| The app link was broken in the demo | It pointed at `app.cyberdatacon.com`, which doesn't exist yet. Now it points at the app's real Netlify address | `site/netlify.toml` |

## Needs Dr. Simmons / Tio before going live

1. **Copy review:** the About text, track descriptions and ticket page were rewritten in plain
   words from the old site's content. Dr. Simmons should approve the wording.
2. **2025 speaker photos:** matched to names by their order on the old page. Check each face.
3. **2025 partner names:** the old page had unnamed logos. We named them from what the logos say (Smart Seat and Lipscomb School of Computing, FBI Cyber, Cybersecurity Awareness Month, National Cybersecurity Alliance). Check those are right.
4. **Privacy policy / Legal / Affiliate Agreement:** the old footer links had no content we could
   read. Send the text and they get their own pages.
5. **Domain:** the site deploys to a `.netlify.app` preview first. Moving `cyberdatacon.com` is
   Dr. Simmons's call.
