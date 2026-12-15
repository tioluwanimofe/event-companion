// Prerendering: turns the built single-page app into one real HTML file per page.
//
// 🧠 Why: without this, every address returns the same empty <div id="root"></div>
// and the same title. Google has to come back later and run our JavaScript to see any
// text, and LinkedIn/Slack/iMessage link previews never run it at all. After this step,
// /speakers is dist/speakers/index.html with its own title, description, canonical URL,
// link-preview tags and the page's text already inside. (ADR 0008.)
//
// Runs after `vite build` (the browser bundle) and `vite build --ssr` (entry-server.tsx
// compiled for Node). Also writes sitemap.xml and 404.html.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const siteDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(siteDir, "dist");
const serverBundle = join(siteDir, "dist-server", "entry-server.js");

const { render, ROUTES, headHtml, structuredDataHtml, SITE_URL } = await import(pathToFileURL(serverBundle).href);
const template = await readFile(join(dist, "index.html"), "utf8");

/**
 * The event's real date, if the organizer has created it in the API, for Google's event
 * listing (Event structured data). Optional: if the API is asleep or the event doesn't
 * exist yet, the build carries on without it. Set PRERENDER_API_URL to turn it on.
 */
async function fetchEvent() {
  const api = process.env.PRERENDER_API_URL;
  const slug = process.env.VITE_EVENT_SLUG ?? "cyberdatacon-2027";
  if (!api) return null;
  try {
    const response = await fetch(`${api.replace(/\/$/, "")}/api/events/${slug}`, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(`prerender: no event data (${error.message}); building without Event structured data.`);
    return null;
  }
}

function page(url, extraHead = "") {
  const { html, meta } = render(url);
  const head = headHtml(meta) + (extraHead ? `\n    ${extraHead}` : "");
  return template
    .replace(/<!--seo-head-->[\s\S]*<!--\/seo-head-->/, head)
    .replace("<!--app-html-->", html);
}

const event = await fetchEvent();
const routes = [...new Set(ROUTES)];
for (const url of routes) {
  // Structured data goes on the home page only: one page per fact.
  const html = page(url, url === "/" ? structuredDataHtml(event) : "");
  const file = url === "/" ? join(dist, "index.html") : join(dist, url.slice(1), "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

// Netlify serves 404.html (with a real 404 status, see netlify.toml) for any address
// that isn't one of the pages above, so Google doesn't index made-up URLs.
await writeFile(join(dist, "404.html"), page("/404").replace(/<link rel="canonical"[^>]*>/, `<meta name="robots" content="noindex" />`));

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((url) => `  <url><loc>${SITE_URL}${url === "/" ? "/" : url}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
await writeFile(join(dist, "sitemap.xml"), sitemap);

await rm(join(siteDir, "dist-server"), { recursive: true, force: true });
console.log(`prerender: ${routes.length} pages + 404.html + sitemap.xml${event ? " (with Event data)" : ""}`);
