import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "labs/signals",
  envDir: "../..",
  plugins: [react()],
  build: { outDir: "../../dist-signals", emptyOutDir: true },
});
