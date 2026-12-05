import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globalSetup: ["./scripts/vitest-global-setup.ts"],
    silent: "passed-only",
    name: "bb-plugin-claude-code-telemetry",
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: ["node_modules/**"],
  },
});
