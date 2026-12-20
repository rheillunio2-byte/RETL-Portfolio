import { defineConfig } from "vite";

// React islands (src/islands.jsx) use the automatic JSX runtime, so no plugin is required.
// Note: the build prints harmless `"use client"` notices from the React Bits-style components
// and a dynamic-import notice for react (see README, Known limitations).
export default defineConfig({
  esbuild: { jsx: "automatic" },
  build: { chunkSizeWarningLimit: 900 }
});
