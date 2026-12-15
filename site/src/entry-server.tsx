// The build-time entry point (scripts/prerender.mjs). It renders one page address to
// HTML, the same React tree the browser builds, so the HTML file already has the text
// in it. The browser then "hydrates" it (main.tsx): React attaches to the existing HTML
// instead of building it again.
//
// 🧠 Live data (schedule, speakers, the event's date) is NOT fetched here: React Query
// doesn't fetch during renderToString, so those parts render their loading state and
// fill in in the browser, exactly as they do today. The text that ranks (descriptions,
// tracks, FAQ, about, location) is all in content.ts, so it's all in the HTML.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "./App";
import { NAV } from "./components/Layout";
import { tracks } from "./content";
import { buildMeta, type PageMeta } from "./seo";
import { MetaCollector } from "./usePageMeta";

export { headHtml, structuredDataHtml, SITE_URL } from "./seo";

/** Every page address the site has. Each becomes a real HTML file and a sitemap entry. */
export const ROUTES: string[] = [
  "/",
  ...NAV.map((item) => item.to),
  ...tracks.map((track) => `/tracks/${track.slug}`),
  "/tickets",
  "/contact",
  "/faq",
  "/past-conferences",
];

export function render(url: string): { html: string; meta: PageMeta } {
  const collector: { meta?: PageMeta } = {};
  const client = new QueryClient();
  const html = renderToString(
    <StrictMode>
      <MetaCollector.Provider value={collector}>
        <QueryClientProvider client={client}>
          <StaticRouter location={url}>
            <App />
          </StaticRouter>
        </QueryClientProvider>
      </MetaCollector.Provider>
    </StrictMode>,
  );
  return { html, meta: collector.meta ?? buildMeta("", undefined, url) };
}
