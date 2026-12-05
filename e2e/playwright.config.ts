import { defineConfig } from "@playwright/test";
import path from "path";

const ROOT = path.resolve(__dirname, "..");

export default defineConfig({
  testDir: "./",
  timeout: 60_000,
  use: {
    baseURL: "http://localhost:5180",
    channel: "chrome",
    headless: true,
  },
  webServer: [
    {
      command: "uv run uvicorn backend.app.main:app --port 8001",
      url: "http://localhost:8001/health",
      reuseExistingServer: true,
      timeout: 30_000,
      cwd: ROOT,
      env: {
        DATABASE_URL: "sqlite:///test-e2e.db",
      },
    },
    {
      command: "npx vite frontend --port 5180 --strictPort",
      url: "http://localhost:5180",
      reuseExistingServer: true,
      timeout: 30_000,
      cwd: ROOT,
      env: {
        VITE_API_BASE: "http://localhost:8001",
      },
    },
  ],
  projects: [
    {
      name: "chromium",
      use: { channel: "chrome" },
    },
  ],
});
