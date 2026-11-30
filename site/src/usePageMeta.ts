import { useEffect } from "react";

/**
 * Every page gets its own browser-tab title and search-engine description.
 * (The old schedule page was titled "ORDER PAGE", with "description for your
 * awesome landing page" as its description: template leftovers Google indexed.)
 */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} · CyberDataCon 2027` : "CyberDataCon 2027 · Cybersecurity & Data Analytics Conference";
    if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
}
