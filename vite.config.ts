import { defineConfig } from "vite";

export default defineConfig({
  // Relative base so the same build works at a GitHub Pages project subpath
  // and from a local static server.
  base: "./",
  build: {
    target: "es2022",
    assetsInlineLimit: 0,
  },
  worker: {
    format: "es",
  },
});
