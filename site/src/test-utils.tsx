// Helpers for the website's tests: a fake API and a way to open any page.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";
import App from "./App";

type Answer = { status: number; body?: unknown };

/** Fake API: each entry answers one "METHOD /path". Returns the calls made (with bodies). */
export function fakeApi(routes: Record<string, Answer>) {
  const calls: { key: string; body?: unknown }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? "GET"} ${url}`;
    calls.push({ key, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    const answer = routes[key] ?? { status: 404, body: { detail: "Not Found" } };
    const body = answer.body === undefined ? null : JSON.stringify(answer.body);
    return new Response(body, { status: answer.status });
  }));
  return calls;
}

/** Open the whole website at `url`, with a fresh cache. */
export function openSite(url: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}><App /></MemoryRouter>
    </QueryClientProvider>,
  );
}

export const SLUG = "cyberdatacon-2027";
