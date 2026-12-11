import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const apiDir = path.join(root, "src", "app", "api");
const backupDir = path.join(root, ".api-pages-backup");
const outDir = path.join(root, "out");
const nextDir = path.join(root, ".next");

async function main() {
  let movedApi = false;
  try {
    // Next.js static export (`output: "export"`) does not support dynamic API Route Handlers.
    // During GitHub Pages build, temporarily move src/app/api aside and restore it afterward.
    if (existsSync(apiDir)) {
      if (existsSync(backupDir)) {
        await fs.rm(backupDir, { recursive: true, force: true });
      }
      await fs.rename(apiDir, backupDir);
      movedApi = true;
    }

    if (existsSync(nextDir)) {
      await fs.rm(nextDir, { recursive: true, force: true });
    }
    if (existsSync(outDir)) {
      await fs.rm(outDir, { recursive: true, force: true });
    }

    execSync("npx next build", {
      stdio: "inherit",
      env: {
        ...process.env,
        GITHUB_PAGES: "true",
        NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio",
      },
    });

    // Prevent GitHub Pages Jekyll from ignoring _next/ static assets
    await fs.writeFile(path.join(outDir, ".nojekyll"), "", "utf8");
    console.log("\nStatic GitHub Pages build ready in ./out");
  } finally {
    if (movedApi && existsSync(backupDir) && !existsSync(apiDir)) {
      await fs.rename(backupDir, apiDir);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
