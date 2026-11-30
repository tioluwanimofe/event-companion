/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The website (ADR 0007). Same one-address rule as the app (ADR 0005):
// the browser calls /api/... on THIS site, and the dev server (or Netlify,
// online) forwards it to FastAPI. So the site needs no CORS setup at all.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174, // the app keeps 5173 (QR codes and Google expect it)
    strictPort: true,
    proxy: { "/api": { target: "http://127.0.0.1:8000", changeOrigin: false } },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
  },
});
