import { createContext, useContext, useEffect } from "react";
import { useLocation } from "react-router";
import { applyMeta, buildMeta, type PageMeta } from "./seo";

/**
 * Where the prerender collects the page's meta while React renders it to HTML.
 * 🧠 Why a context and not just the effect below: useEffect never runs on the server
 * (renderToString renders once and stops), so the build would never see the title.
 * Writing to the collector during render is how the server learns it.
 */
export const MetaCollector = createContext<{ meta?: PageMeta } | null>(null);

/**
 * Every page gets its own browser-tab title, search-engine description, canonical URL
 * and link-preview card. (The old schedule page was titled "ORDER PAGE", with
 * "description for your awesome landing page" as its description: template leftovers
 * Google indexed.)
 */
export function usePageMeta(title: string, description?: string) {
  const { pathname } = useLocation();
  const meta = buildMeta(title, description, pathname);
  const collector = useContext(MetaCollector);
  if (collector) collector.meta = meta; // build time: hand it to scripts/prerender.mjs

  useEffect(() => {
    applyMeta(meta); // in the browser: keep the tags right as you click around
  }, [meta.title, meta.description, meta.url]); // eslint-disable-line react-hooks/exhaustive-deps
}
