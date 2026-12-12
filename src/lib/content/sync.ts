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

interface ContentIndexManifest {
  files: string[];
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

function filterMarkdownPaths(paths: string[], contentPath: string): string[] {
  const prefix = contentPath
    ? `${contentPath.replace(/^\/|\/$/g, "")}/`
    : "";

  return paths.filter(
    (p) =>
      /\.mdx?$/i.test(p) &&
      p.toLowerCase() !== "readme.md" &&
      !p.split("/").some((seg) => seg.startsWith("_")) &&
      (!prefix || p.startsWith(prefix))
  );
}

async function fetchMarkdownFilesFromRaw(
  client: GitHubClient,
  contentRepo: string,
  contentBranch: string,
  mdFiles: string[]
): Promise<ContentArticle[]> {
  const parsed = await Promise.all(
    mdFiles.map(async (filePath) => {
      const rawUrl = `https://raw.githubusercontent.com/${contentRepo}/${contentBranch}/${filePath}`;
      const raw = await client.fetchRawText(rawUrl);
      if (!raw) return null;
      return parseContentMarkdown(raw, {
        source: "github",
        sourcePath: filePath,
        sourceUrl: `https://github.com/${contentRepo}/blob/${contentBranch}/${filePath}`,
      });
    })
  );

  return parsed
    .filter((a): a is ContentArticle => a !== null)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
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

      const mdFiles = filterMarkdownPaths(
        tree.tree.filter((item) => item.type === "blob").map((item) => item.path),
        options.contentPath
      );

      const articles = await fetchMarkdownFilesFromRaw(
        client,
        options.contentRepo,
        options.contentBranch,
        mdFiles
      );

      return {
        articles,
        contentSource: "github-content-repo",
        contentRepoSlug: options.contentRepo,
      };
    } catch (err) {
      try {
        const indexRaw = await client.fetchRawText(
          `https://raw.githubusercontent.com/${options.contentRepo}/${options.contentBranch}/content-index.json`
        );
        if (indexRaw) {
          const manifest = JSON.parse(indexRaw) as ContentIndexManifest;
          if (Array.isArray(manifest.files)) {
            const mdFiles = filterMarkdownPaths(manifest.files, options.contentPath);
            const articles = await fetchMarkdownFilesFromRaw(
              client,
              options.contentRepo,
              options.contentBranch,
              mdFiles
            );
            return {
              articles,
              contentSource: "github-content-repo",
              contentRepoSlug: options.contentRepo,
            };
          }
        }
      } catch {
        // Proceed to local starter fallback
      }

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
