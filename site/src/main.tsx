import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";
import { shouldRetry } from "@cdc/shared";
import App from "./App";
import "@cdc/shared/styles.css";
import "./styles/tokens.css";
import "./styles/site.css";

// Same retry rules as the app (from @cdc/shared).
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: shouldRetry, refetchOnWindowFocus: false } },
});

const app = (
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
);

// 🧠 A prerendered page (npm run build) arrives with its HTML already inside #root, so
// React "hydrates" it: it adopts the existing HTML and wires up the clicks, instead of
// throwing it away and drawing it again. In `npm run dev` #root is empty, so it renders.
const root = document.getElementById("root")!;
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
