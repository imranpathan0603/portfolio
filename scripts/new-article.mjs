import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return null;
}

const FOLDER_BY_TYPE = {
  Blog: "blogs",
  "Test Case": "test-cases",
  "Problem Solving": "problem-solving",
  "Technical Guide": "guides",
  "Case Study": "problem-solving",
};

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const rawType =
      getArg("--type") ||
      (await rl.question(
        "Content type [Blog | Test Case | Problem Solving | Technical Guide | Case Study] (default: Blog): "
      )) ||
      "Blog";

    const normalizedType =
      Object.keys(FOLDER_BY_TYPE).find(
        (k) => k.toLowerCase() === rawType.trim().toLowerCase()
      ) || "Blog";

    const title = getArg("--title") || (await rl.question("Article title: "));

    if (!title.trim()) {
      console.error("Title is required.");
      process.exit(1);
    }

    const description =
      getArg("--description") ||
      (await rl.question("Short description: ")) ||
      "Engineering notes and implementation details.";

    const rawTags =
      getArg("--tags") ||
      (await rl.question("Comma-separated tags (e.g. Java,Spring Boot): ")) ||
      "Engineering";

    const rawStatus =
      getArg("--status") ||
      (await rl.question("Status [published | draft] (default: published): ")) ||
      "published";

    const status =
      rawStatus.trim().toLowerCase() === "draft" ? "draft" : "published";
    const slug = slugify(title);
    const today = new Date().toISOString().slice(0, 10);
    const tags = rawTags
      .split(",")
      .map((t) => `"${t.trim()}"`)
      .filter((t) => t !== '""')
      .join(", ");

    const folder = FOLDER_BY_TYPE[normalizedType];
    const siblingContentRepo = path.resolve(process.cwd(), "..", "portfolio-content");
    const useLocalOnly = process.argv.includes("--local");
    const defaultRoot =
      !useLocalOnly && existsSync(siblingContentRepo)
        ? siblingContentRepo
        : path.join(process.cwd(), "content");

    const targetDir = getArg("--dir") || path.join(defaultRoot, folder);
    const targetFile = path.join(targetDir, `${slug}.md`);

    const bodyTemplate =
      normalizedType === "Test Case"
        ? `## Scope\n\nDescribe the workflow, API, or component under test.\n\n## Test Matrix\n\n| ID | Scenario | Input | Expected Result |\n|---|---|---|---|\n| \`TC-01\` | Happy path | Valid request | \`200 OK\` |\n| \`TC-02\` | Edge case | Boundary / duplicate input | Validation enforced |\n`
        : `## Overview\n\nWrite your engineering notes here.\n\n## Key Takeaways\n\n- Point 1\n- Point 2\n`;

    const markdown = `---
title: "${title.trim().replace(/"/g, '\\"')}"
slug: "${slug}"
description: "${description.trim().replace(/"/g, '\\"')}"
category: "${normalizedType}"
tags: [${tags}]
publishedAt: "${today}"
updatedAt: "${today}"
contentType: "${normalizedType}"
status: "${status}"
---

${bodyTemplate}`;

    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetFile, markdown, "utf8");
    console.log(`\nCreated ${normalizedType}: ${targetFile}`);
    console.log(`Status: ${status}`);
    if (defaultRoot === siblingContentRepo && !getArg("--dir")) {
      console.log(
        `\nNext step to publish live:\n  npm run publish:content -- "${title.trim()}"`
      );
    }
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
