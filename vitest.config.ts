import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    testTimeout: 30_000,
    // The Windows sandbox in which this project is developed does not allow
    // child processes to be spawned. Worker threads keep `npm test` local-only.
    pool: "threads",
  },
});
