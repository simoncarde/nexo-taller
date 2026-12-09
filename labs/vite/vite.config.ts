
import { defineConfig, configDefaults } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "labs/vite",
  envDir: "../..",
  plugins: [react()],
  build: {
    outDir: "../../dist",
    emptyOutDir: true,
  },
  test: {
    exclude: [
      ...configDefaults.exclude,
      "../../tests/e2e/**",
      "**/tests/e2e/**",
    ],
  },
});
