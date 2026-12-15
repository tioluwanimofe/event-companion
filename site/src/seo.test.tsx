// SEO: what Google and link previews see (ADR 0008).
import { waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { render, ROUTES } from "./entry-server";
import { structuredData } from "./seo";
import { fakeApi, openSite, SLUG } from "./test-utils";

afterEach(() => vi.unstubAllGlobals());

it("a prerendered page already has its heading, title and canonical URL in the HTML", () => {
  const { html, meta } = render("/tracks/healthcare");
  expect(html).toContain("<h1>Healthcare</h1>");
  expect(meta.title).toBe("Healthcare track · CyberDataCon 2027");
  expect(meta.url).toBe("https://cyberdatacon.com/tracks/healthcare");
});

// Unknown addresses now get a real 404 (netlify.toml), so a link to a page that isn't
// prerendered would be a dead link. This catches it at build time instead.
it("every link inside the site goes to a page that gets prerendered", () => {
  const pages = new Set(ROUTES);
  for (const route of ROUTES) {
    const hrefs = [...render(route).html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
    for (const href of hrefs) {
      if (href.startsWith("/images/") || href.startsWith("/api/")) continue;
      expect(pages, `${route} links to ${href}`).toContain(href);
    }
  }
});

it("the browser keeps the canonical URL and preview card right as you navigate", async () => {
  fakeApi({ [`GET /api/events/${SLUG}`]: { status: 404 } });
  openSite("/faq");
  await waitFor(() => expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute("href", "https://cyberdatacon.com/faq"));
  expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute("content", "FAQ · CyberDataCon 2027");
});

it("only claims an Event (date, venue) for Google once the real date exists", () => {
  expect(structuredData(null).map((d) => (d as { "@type": string })["@type"])).toEqual(["Organization", "WebSite"]);
  const withEvent = structuredData({
    slug: SLUG, name: "CyberDataCon 2027", venue: null, timezone: "America/Chicago",
    starts_at: "2027-04-16T08:00:00-05:00", ends_at: "2027-04-16T17:00:00-05:00", session_count: 0, speaker_count: 0,
  });
  expect(withEvent[2]).toMatchObject({ "@type": "Event", startDate: "2027-04-16T08:00:00-05:00" });
});
