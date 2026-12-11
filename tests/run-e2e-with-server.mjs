import { spawn } from "node:child_process";

const PORT = "3099";
const BASE = `http://127.0.0.1:${PORT}`;

const server = spawn("npx.cmd", ["next", "start", "-p", PORT], {
  cwd: process.cwd(),
  stdio: "ignore",
  shell: true,
});

async function waitForHealth() {
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 500));
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.status === 200) return;
    } catch {
      // retry
    }
  }
  throw new Error("Next.js server did not respond on /api/health");
}

try {
  await waitForHealth();
  await import("./e2e-verify.mjs");
} finally {
  server.kill("SIGTERM");
  if (process.platform === "win32" && server.pid) {
    spawn("taskkill", ["/PID", String(server.pid), "/T", "/F"], {
      stdio: "ignore",
    });
  }
}
