// Data hooks for public event data, used by the app's agenda AND the website.
// 🧠 Same query keys in both apps means the same caching rules everywhere.
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { api, ApiError } from "./api";

/** The names TanStack Query files each answer under in its cache. */
export const keys = {
  me: ["me"] as const,
  scan: (token: string) => ["scan", token] as const,
  visits: ["visits"] as const,
  myBooths: ["my-booths"] as const,
  leads: (boothId: string) => ["leads", boothId] as const,
  event: (slug: string) => ["event", slug] as const,
  agenda: (slug: string) => ["agenda", slug] as const,
  speakers: (slug: string) => ["speakers", slug] as const,
  sponsors: (slug: string) => ["sponsors", slug] as const,
  booths: (slug: string) => ["booths", slug] as const,
};

/**
 * 🧠 Retry only when it might help. A 404 or 403 will say the same thing every
 * time, but a dropped connection (status 0) or a server hiccup (5xx) might not.
 */
export function shouldRetry(failures: number, error: unknown): boolean {
  return failures < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500);
}

const FIVE_MINUTES = 300_000;

export function useEventSummary(slug: string) {
  return useQuery({ queryKey: keys.event(slug), queryFn: () => api.event(slug), staleTime: FIVE_MINUTES });
}

/** Re-checked every 5 minutes: organizers do move rooms on the day. */
export function useAgenda(slug: string) {
  return useQuery({ queryKey: keys.agenda(slug), queryFn: () => api.agenda(slug), refetchInterval: FIVE_MINUTES });
}

export function useSpeakers(slug: string) {
  return useQuery({ queryKey: keys.speakers(slug), queryFn: () => api.speakers(slug), staleTime: FIVE_MINUTES });
}

export function useSponsors(slug: string) {
  return useQuery({ queryKey: keys.sponsors(slug), queryFn: () => api.sponsors(slug), staleTime: FIVE_MINUTES });
}

export function useBooths(slug: string) {
  return useQuery({ queryKey: keys.booths(slug), queryFn: () => api.booths(slug), staleTime: FIVE_MINUTES });
}

/** The current time, ticking once a minute so "Happening now" stays true. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer); // 🧠 clean up, or every visit leaves a timer running
  }, []);
  return now;
}
