# 0008: Prerender every page of the website at build time, for search and link previews

## Status

**Accepted**, 2026-12-15. Tio chose option A (all five fixes, with prerendering). Tio asked whether the site has good SEO so it ranks first for CyberDataCon
and similar searches.

## Context

The site (ADR 0007) is a single-page React app. Every address Netlify served returned the same
`index.html`: one title, one description, and an empty `<div id="root"></div>`. The real content
only appeared after JavaScript ran.

- **Google** does run JavaScript, but in a second "render" pass that can come days later, and it
  first sees 18 addresses with identical titles.
- **LinkedIn, Slack, iMessage, Facebook, X** (link previews) and some other search engines never
  run JavaScript. Every shared link showed the same generic card.
- Unknown addresses (`/anything`) returned a `200` page, which Google calls a "soft 404".

The per-page titles we already had (`usePageMeta`) only existed after JavaScript ran.

## The picture 🧠

```mermaid
flowchart LR
  subgraph before["Before: client-side rendering"]
    B1["GET /speakers"] --> B2["index.html\nempty #root\nsame title everywhere"] --> B3["JS runs → text appears\n(crawlers may never see it)"]
  end
  subgraph after["After: prerendered at build time"]
    A1["npm run build"] --> A2["vite build (browser JS)\n+ vite build --ssr (entry-server.tsx)"]
    A2 --> A3["scripts/prerender.mjs\nrenderToString for each route"]
    A3 --> A4["dist/speakers/index.html\nown title · canonical · og: tags · text"]
    A4 --> A5["Browser: hydrateRoot\n(React adopts the HTML)"]
  end
```

## Options

| | What | Cost |
|---|---|---|
| **A. Prerender (static generation)** | Render each route to HTML once, at build time. Netlify keeps serving plain files. | One build script. Live data (agenda, speakers) still loads in the browser. |
| B. Server-side rendering (SSR) | A Node server renders each request. | A server to run and pay for, cold starts, more moving parts. Only pays off when every request needs fresh HTML. |
| C. Move to a framework (Next.js, React Router framework mode) | The framework does A or B. | Rewrites the site's structure for a problem one script solves. |
| D. Nothing; rely on Google's JS rendering | — | Slow, unreliable indexing; broken link previews. |

## Decision

**A.** The site's ranking text (about, tracks, FAQ, location, call for speakers) is static copy in
`content.ts`, so it can be rendered once per build. The live parts (schedule, speakers) render
their loading state in the HTML and fill in in the browser, as before.

What ships with it:

- `site/src/seo.ts`: one place for title, description, canonical URL, Open Graph tags and JSON-LD.
- `site/src/entry-server.tsx`: renders one route to HTML; lists every route (`ROUTES`).
- `site/scripts/prerender.mjs`: writes `dist/<route>/index.html`, `404.html` and `sitemap.xml`.
- `site/public/robots.txt`: allows crawling, points at the sitemap.
- `netlify.toml`: unknown addresses now get `404.html` with a real `404` status.
- **Canonical URL = `https://cyberdatacon.com`** (`VITE_SITE_URL` to change), so the `.netlify.app`
  preview never competes with the real domain.
- **Structured data**: `Organization` + `WebSite` always; `Event` (date, venue, tickets) only when
  the build can read the real event from the API (`PRERENDER_API_URL`). A wrong date is worse than
  none.

## Consequences

- A new page must be added to `ROUTES` or it 404s. A test renders every page and fails if any
  internal link points outside `ROUTES`.
- Content changes in the API (a new speaker) don't need a rebuild; changes to `content.ts` do,
  as before.
- `/contact?updates=1` hydrates from the `/contact` HTML; React re-renders that one page in the
  browser. Harmless.
