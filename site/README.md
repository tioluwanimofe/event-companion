# cyberdatacon.com 2.0: the conference website (React + TypeScript)

Why it's built this way: [ADR 0007](../docs/decisions/0007-website-and-shared-code.md).
Every fix from the old site, and where it lives: [website-fixes.md](../docs/website-fixes.md).

## Run it (VS Code: Terminal → Run Task…)

1. **3. Start the API** (FastAPI on port 8000)
2. **6. Install app + website packages** (first time, and whenever a `package.json` changes)
3. **9. Start the website** → open **http://localhost:5174**

The site shows the event named in `VITE_EVENT_SLUG` (default `cyberdatacon-2027`). Create it in
`http://localhost:8000/api/docs` and upload the agenda, speakers, sponsors and booths CSVs
(samples in `backend/sample_data/`). With no data yet, the pages say "coming soon" and show 2025.

## Where things live

| File | What it does |
|---|---|
| `src/content.ts` | All the words that aren't live data: tagline, About, tracks, call for speakers, venue, the 2025 archive. **Edit copy here.** |
| `src/App.tsx` | The list of pages and their addresses |
| `src/components/Layout.tsx` | Header (logo + menu), footer, the question box |
| `src/components/InquiryForm.tsx` | Every form on the site → `POST /api/events/{slug}/inquiries` |
| `src/components/QuestionWidget.tsx` | "Have a question?" in the corner, in the site's colors |
| `src/pages/*.tsx` | One file per page |
| `src/styles/tokens.css` | The brand: navy, cyan, red. Shared cards read these too. |
| `netlify.toml` | Build, the `/api` forward to Render, and redirects from the old site's addresses |

Shared with the app (from `@cdc/shared`, in `packages/shared/`): the API client and types,
`SessionCard`, `AgendaList`, `TrackChips`, `SpeakerCard`, `Avatar`, and the data hooks
(`useAgenda`, `useSpeakers`, `useSponsors`...).
