import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    target: "es2022",
    sourcemap: false,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    env: {
      VITE_API_BASE_URL: "http://api.test",
      VITE_FEATURE_HISTORY: "true",
    },
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/lib/**", "src/features/**/use*.ts", "src/features/**/use*.tsx"],
      exclude: ["src/**/*.test.{ts,tsx}"],
      thresholds: {
        "src/lib/**": { statements: 80, branches: 80, functions: 80, lines: 80 },
        "src/features/**/use*.{ts,tsx}": {
          statements: 80,
          branches: 80,
          functions: 80,
          lines: 80,
        },
      },
    },
  },
});
