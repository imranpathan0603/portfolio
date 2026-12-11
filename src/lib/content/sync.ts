import fs from "node:fs/promises";
import path from "node:path";
import type { GitHubClient } from "@/lib/github/client";
import { parseContentMarkdown } from "@/lib/content/markdown";
import type { ContentArticle } from "@/lib/types";

interface GitTreeResponse {
  tree: Array<{
    path: string;
    type: "blob" | "tree";
  }>;
}

async function listLocalMarkdownFiles(dir: string, baseDir: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files: string[] = [];
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name.startsWith("_")) continue;
        files.push(...(await listLocalMarkdownFiles(fullPath, baseDir)));
      } else if (/\.mdx?$/i.test(entry.name) && !entry.name.startsWith("_")) {
        files.push(path.relative(baseDir, fullPath).replace(/\\/g, "/"));
      }
    }
    return files;
  } catch {
    return [];
  }
}

export async function syncContentRepository(
  client: GitHubClient,
  options: {
    contentRepo?: string;
    contentBranch: string;
    contentPath: string;
  }
): Promise<{
  articles: ContentArticle[];
  contentSource: "github-content-repo" | "local-starter-content";
  contentRepoSlug: string | null;
  warning?: string;
}> {
  if (options.contentRepo && options.contentRepo.includes("/")) {
    try {
      const tree = await client.fetchJson<GitTreeResponse>(
        `/repos/${options.contentRepo}/git/trees/${encodeURIComponent(
          options.contentBranch
        )}?recursive=1`
      );

      const prefix = options.contentPath
        ? `${options.contentPath.replace(/^\/|\/$/g, "")}/`
        : "";

      const mdFiles = tree.tree
        .filter(
          (item) =>
            item.type === "blob" &&
            /\.mdx?$/i.test(item.path) &&
            item.path.toLowerCase() !== "readme.md" &&
            !item.path.split("/").some((seg) => seg.startsWith("_")) &&
            (!prefix || item.path.startsWith(prefix))
        )
        .map((item) => item.path);

      const parsed = await Promise.all(
        mdFiles.map(async (filePath) => {
          const rawUrl = `https://raw.githubusercontent.com/${options.contentRepo}/${options.contentBranch}/${filePath}`;
          const raw = await client.fetchRawText(rawUrl);
          if (!raw) return null;
          return parseContentMarkdown(raw, {
            source: "github",
            sourcePath: filePath,
            sourceUrl: `https://github.com/${options.contentRepo}/blob/${options.contentBranch}/${filePath}`,
          });
        })
      );

      const articles = parsed
        .filter((a): a is ContentArticle => a !== null)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

      return {
        articles,
        contentSource: "github-content-repo",
        contentRepoSlug: options.contentRepo,
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to read remote content repo";
      const localArticles = await loadLocalStarterContent();
      return {
        articles: localArticles,
        contentSource: "local-starter-content",
        contentRepoSlug: options.contentRepo,
        warning: `Remote content repo "${options.contentRepo}" could not be synced (${message}). Showing local starter articles.`,
      };
    }
  }

  const localArticles = await loadLocalStarterContent();
  return {
    articles: localArticles,
    contentSource: "local-starter-content",
    contentRepoSlug: null,
  };
}

export async function loadLocalStarterContent(): Promise<ContentArticle[]> {
  const contentDir = path.join(process.cwd(), "content");
  const relativePaths = await listLocalMarkdownFiles(contentDir, contentDir);

  const parsed = await Promise.all(
    relativePaths.map(async (relPath) => {
      const raw = await fs.readFile(path.join(contentDir, relPath), "utf8");
      return parseContentMarkdown(raw, {
        source: "local-starter",
        sourcePath: `content/${relPath}`,
        sourceUrl: null,
      });
    })
  );

  return parsed
    .filter((a): a is ContentArticle => a !== null)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
