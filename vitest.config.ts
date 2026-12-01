import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["blocks/**/*.test.ts"],
    // Blocks 07+ touch Postgres/Redis. When you want the pure-logic blocks to
    // run fast on their own, exclude the infra-backed ones here or tag them:
    //   exclude: ["blocks/0[789]-*/**", "blocks/1*/**"],
    environment: "node",
    globals: false,
  },
});
