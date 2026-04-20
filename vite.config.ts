import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Base path is overridden by BASE_PATH env var at build time
// (set to "/<repo-name>/" in the GitHub Actions workflow).
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || "/",
});
