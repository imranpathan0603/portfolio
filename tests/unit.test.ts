import assert from "node:assert/strict";
import test from "node:test";
import { parseContentMarkdown } from "../src/lib/content/markdown";
import { syncContentRepository } from "../src/lib/content/sync";
import { GitHubClient } from "../src/lib/github/client";
import { transformRepoToProject } from "../src/lib/projects/extractor";
import { deriveSkillsFromRepositories } from "../src/lib/skills/extractor";
import { getPortfolioData } from "../src/lib/portfolio/service";
import { cacheStore } from "../src/lib/cache/cache-store";
import type { DiscoveredRepoBundle } from "../src/lib/github/discovery";

test("Draft Markdown articles are filtered out and never published", async () => {
  const draftMd = `---
title: "Secret Draft"
slug: "secret-draft"
contentType: "Blog"
status: "draft"
---
Hidden body`;

  const result = await parseContentMarkdown(draftMd, {
    source: "local-starter",
    sourcePath: "content/blogs/secret-draft.md",
    sourceUrl: null,
  });

  assert.equal(result, null);
});

test("Published Markdown articles are parsed and XSS scripts are sanitized", async () => {
  const pubMd = `---
title: "Safe Guide"
slug: "safe-guide"
contentType: "Problem Solving"
tags: ["Java", "Spring Boot"]
status: "published"
---
## Problem

<script>alert("xss")</script>

\`\`\`java
System.out.println("hello");
\`\`\`
`;

  const article = await parseContentMarkdown(pubMd, {
    source: "github",
    sourcePath: "problem-solving/safe-guide.md",
    sourceUrl: "https://github.com/imranpathan0603/portfolio-content/blob/main/safe-guide.md",
  });

  assert.ok(article);
  assert.equal(article.title, "Safe Guide");
  assert.equal(article.contentType, "Problem Solving");
  assert.equal(article.status, "published");
  assert.ok(!article.bodyHtml.includes("<script>"));
  assert.ok(article.bodyHtml.includes("System.out.println"));
});

test("Project extractor filters shields badges, detects live URL, and handles missing README without hallucinating", async () => {
  const withReadme: DiscoveredRepoBundle = {
    repo: {
      id: 1,
      name: "demo-app",
      full_name: "imranpathan0603/demo-app",
      description: "Demo full stack app",
      html_url: "https://github.com/imranpathan0603/demo-app",
      homepage: null,
      language: "TypeScript",
      topics: ["nextjs"],
      fork: false,
      archived: false,
      private: false,
      stargazers_count: 2,
      forks_count: 0,
      open_issues_count: 0,
      default_branch: "main",
      created_at: "2026-08-01T00:00:00Z",
      updated_at: "2026-08-10T00:00:00Z",
      pushed_at: "2026-08-10T00:00:00Z",
      size: 120,
    },
    readmeMarkdown: `# Demo App
![Badge](https://img.shields.io/badge/Next.js-15-black)
![Preview](./docs/screen.png)

Live demo: https://demo-app.vercel.app

## Problem
Manual tracking fails under load.

## Features
- Real-time validation
`,
    languages: { TypeScript: 50000 },
    manifests: {
      packageJsonDeps: ["next", "react", "tailwindcss"],
      hasPomXml: false,
      pomText: null,
      requirementsTxt: null,
      hasDockerfile: false,
      hasRenderYaml: false,
      hasCatalystJson: false,
      hasZohoManifest: false,
      rootFiles: ["package.json"],
    },
  };

  const project = await transformRepoToProject(withReadme);
  assert.equal(project.liveDemoUrl, "https://demo-app.vercel.app");
  assert.deepEqual(project.screenshots, [
    "https://raw.githubusercontent.com/imranpathan0603/demo-app/main/docs/screen.png",
  ]);
  assert.ok(project.presentation.problemStatement?.includes("Manual tracking fails"));
  assert.deepEqual(project.presentation.keyFeatures, ["Real-time validation"]);

  const noReadme: DiscoveredRepoBundle = {
    ...withReadme,
    repo: { ...withReadme.repo, name: "bare-repo", description: null },
    readmeMarkdown: null,
  };
  const bareProject = await transformRepoToProject(noReadme);
  assert.equal(bareProject.presentation.problemStatement, null);
  assert.equal(bareProject.presentation.solution, null);
  assert.deepEqual(bareProject.presentation.keyFeatures, []);
});

test("Skills derivation uses manifest/language evidence and filters vendored C/C++ in Catalyst repos", () => {
  const catalystBundle: DiscoveredRepoBundle = {
    repo: {
      id: 2,
      name: "PDF-Reader-Function",
      full_name: "imranpathan0603/PDF-Reader-Function",
      description: "Zoho Catalyst async PDF reader",
      html_url: "https://github.com/imranpathan0603/PDF-Reader-Function",
      homepage: null,
      language: "Python",
      topics: [],
      fork: false,
      archived: false,
      private: false,
      stargazers_count: 0,
      forks_count: 0,
      open_issues_count: 0,
      default_branch: "main",
      created_at: "2026-10-09T00:00:00Z",
      updated_at: "2026-12-08T00:00:00Z",
      pushed_at: "2026-12-08T00:00:00Z",
      size: 1000,
    },
    readmeMarkdown: "# Zoho Catalyst Asynchronous PDF Processing",
    languages: { Python: 37000000, "C++": 3600000, C: 1600000 },
    manifests: {
      packageJsonDeps: [],
      hasPomXml: false,
      pomText: null,
      requirementsTxt: "pypdf==4.0.0",
      hasDockerfile: false,
      hasRenderYaml: false,
      hasCatalystJson: true,
      hasZohoManifest: false,
      rootFiles: ["catalyst.json", "requirements.txt"],
    },
  };

  const { skills } = deriveSkillsFromRepositories([catalystBundle]);
  const skillNames = skills.map((s) => s.name);
  assert.ok(skillNames.includes("Python"));
  assert.ok(skillNames.includes("Zoho Catalyst & Creator"));
  assert.ok(!skillNames.includes("C++"));
  assert.ok(!skillNames.includes("C"));
});

test("GitHub API failure degrades gracefully without crashing the portfolio", async () => {
  cacheStore.clear();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ message: "API rate limit exceeded" }), {
      status: 403,
      headers: { "x-ratelimit-remaining": "0" },
    })) as typeof fetch;

  try {
    const data = await getPortfolioData({ forceRefresh: true });
    assert.ok(data.profile.name.includes("Imran"));
    assert.ok(data.articles.length >= 4, "Local starter articles still load");
    assert.equal(data.syncStatus.mode, "snapshot-fallback");
  } finally {
    globalThis.fetch = originalFetch;
    cacheStore.clear();
  }
});

test("Empty Markdown placeholder files are ignored cleanly", async () => {
  const result = await parseContentMarkdown("", {
    source: "github",
    sourcePath: "blogs/test.md",
    sourceUrl: "https://github.com/imranpathan0603/portfolio-content/blob/main/blogs/test.md",
  });
  assert.equal(result, null);
});

test("Content sync falls back to raw content-index.json when GitHub REST API is rate-limited", async () => {
  cacheStore.clear();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("api.github.com")) {
      return new Response(JSON.stringify({ message: "rate limit" }), {
        status: 403,
        headers: { "x-ratelimit-remaining": "0" },
      });
    }
    if (url.endsWith("/content-index.json")) {
      return new Response(JSON.stringify({ files: ["blogs/hello.md"] }), {
        status: 200,
      });
    }
    if (url.endsWith("/blogs/hello.md")) {
      return new Response(
        `---\ntitle: "Raw Fallback Blog"\nslug: "raw-fallback-blog"\ncontentType: "Blog"\nstatus: "published"\n---\nHello world`,
        { status: 200 }
      );
    }
    return new Response("Not Found", { status: 404 });
  }) as typeof fetch;

  try {
    const client = new GitHubClient(undefined, 300);
    const res = await syncContentRepository(client, {
      contentRepo: "imranpathan0603/portfolio-content",
      contentBranch: "main",
      contentPath: "",
    });
    assert.equal(res.contentSource, "github-content-repo");
    assert.equal(res.articles.length, 1);
    assert.equal(res.articles[0].slug, "raw-fallback-blog");
  } finally {
    globalThis.fetch = originalFetch;
    cacheStore.clear();
  }
});
