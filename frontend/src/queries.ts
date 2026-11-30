import { QueryClient, useQuery } from "@tanstack/react-query";
import { api, keys, shouldRetry } from "@cdc/shared";

export { keys };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: shouldRetry, refetchOnWindowFocus: false },
  },
});

export function useMe() {
  return useQuery({ queryKey: keys.me, queryFn: api.me, staleTime: 60_000 });
}

/** Booths the signed-in person runs. Empty list for most attendees. */
export function useMyBooths(enabled = true) {
  return useQuery({ queryKey: keys.myBooths, queryFn: api.myBooths, enabled });
}
