import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // Allow override via process.env (used by Playwright webServer env injection)
  const backendBase =
    process.env["VITE_API_BASE"] ?? env["VITE_API_BASE"] ?? "http://localhost:8000";

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        "/api": backendBase,
        "/images": backendBase,
        "/health": backendBase,
      },
    },
    test: {
      environment: "jsdom",
      setupFiles: ["./tests/setup.ts"],
      globals: true,
    },
  };
});
