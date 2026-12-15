// Everything search engines and link previews read about a page, in ONE place.
//
// 🧠 Two consumers, one source of truth:
//   - scripts/prerender.mjs writes these tags into each page's HTML at build time
//     (what Googlebot, LinkedIn, Slack and iMessage see on their first request).
//   - usePageMeta updates the same tags in the browser when you click between pages.
// See docs/decisions/0008-prerendering-and-seo.md for the why.
import type { EventSummary } from "@cdc/shared";
import { IMG, site, venue } from "./content";

/**
 * The one real address of the site. Canonical tags, the sitemap and link previews all
 * point here, so the .netlify.app preview never competes with it in Google.
 * (Apex, no www: Netlify's primary domain. www redirects to it.)
 */
export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) ?? "https://cyberdatacon.com").replace(/\/$/, "");

const DEFAULT_TITLE = `${site.edition} · Cybersecurity & Data Analytics Conference · Nashville`;
export const DEFAULT_DESCRIPTION =
  "CyberDataCon 2027 at Lipscomb University, Nashville: a one-day conference on cybersecurity and data analytics with talks, career booths and networking.";
/** Shown on the card when someone shares a link (LinkedIn, Slack, iMessage, X). */
const SHARE_IMAGE = `${IMG}logo-cyberdatacon-wide.png`;

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute canonical URL: SITE_URL + path, no query string. */
  url: string;
  image: string;
}

export function buildMeta(title: string, description: string | undefined, path: string): PageMeta {
  const cleanPath = path === "/" ? "/" : path.replace(/\/$/, "");
  return {
    title: title ? `${title} · ${site.edition}` : DEFAULT_TITLE,
    description: description ?? DEFAULT_DESCRIPTION,
    url: `${SITE_URL}${cleanPath}`,
    image: `${SITE_URL}${SHARE_IMAGE}`,
  };
}

/** <meta name=...> and <meta property=...> tags, as [attribute, key, value]. */
function metaTags(meta: PageMeta): [string, string, string][] {
  return [
    ["name", "description", meta.description],
    ["property", "og:type", "website"],
    ["property", "og:site_name", site.name],
    ["property", "og:title", meta.title],
    ["property", "og:description", meta.description],
    ["property", "og:url", meta.url],
    ["property", "og:image", meta.image],
    ["name", "twitter:card", "summary_large_image"],
  ];
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The <head> tags as HTML, for the prerender script. */
export function headHtml(meta: PageMeta): string {
  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    ...metaTags(meta).map(([attr, key, value]) => `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`),
    `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
  ].join("\n    ");
}

/** The same tags, updated in the live page (after client-side navigation). */
export function applyMeta(meta: PageMeta, doc: Document = document): void {
  doc.title = meta.title;
  for (const [attr, key, value] of metaTags(meta)) {
    let tag = doc.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (!tag) {
      tag = doc.createElement("meta");
      tag.setAttribute(attr, key);
      doc.head.appendChild(tag);
    }
    tag.setAttribute("content", value);
  }
  let canonical = doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = doc.createElement("link");
    canonical.rel = "canonical";
    doc.head.appendChild(canonical);
  }
  canonical.href = meta.url;
}

/**
 * Structured data (schema.org JSON-LD): facts Google can show directly in results.
 * - Organization + WebSite: helps "CyberDataCon" searches show the right name and logo.
 * - Event: the date, venue and ticket link in Google's event listings. Only when the
 *   organizer has created the event with a real date in the API; a guessed date would
 *   be worse than none (Google penalizes wrong event data).
 */
export function structuredData(event?: EventSummary | null): object[] {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: SITE_URL,
    logo: `${SITE_URL}${IMG}logo-cyberdatacon-mark.png`,
  };
  const website = { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: SITE_URL };
  if (!event) return [organization, website];

  const eventData = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: site.edition,
    description: DEFAULT_DESCRIPTION,
    startDate: event.starts_at,
    endDate: event.ends_at,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [`${SITE_URL}${SHARE_IMAGE}`],
    url: SITE_URL,
    location: {
      "@type": "Place",
      name: `${venue.name}, ${venue.building}`,
      address: {
        "@type": "PostalAddress",
        streetAddress: venue.street,
        addressLocality: "Nashville",
        addressRegion: "TN",
        postalCode: "37204",
        addressCountry: "US",
      },
    },
    organizer: { "@type": "Organization", name: site.name, url: SITE_URL },
    offers: { "@type": "Offer", url: `${SITE_URL}/tickets`, availability: "https://schema.org/InStock" },
  };
  return [organization, website, eventData];
}

export function structuredDataHtml(event?: EventSummary | null): string {
  // "<" escaped so text inside the JSON can never close the <script> tag early.
  return structuredData(event)
    .map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`)
    .join("\n    ");
}
