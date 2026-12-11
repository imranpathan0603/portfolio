import type { GitHubClient } from "@/lib/github/client";
import type { GitHubRepoRaw } from "@/lib/types";

export interface RepoManifestSignals {
  packageJsonDeps: string[];
  hasPomXml: boolean;
  pomText: string | null;
  requirementsTxt: string | null;
  hasDockerfile: boolean;
  hasRenderYaml: boolean;
  hasCatalystJson: boolean;
  hasZohoManifest: boolean;
  rootFiles: string[];
}

export interface DiscoveredRepoBundle {
  repo: GitHubRepoRaw;
  readmeMarkdown: string | null;
  languages: Record<string, number>;
  manifests: RepoManifestSignals;
}

const EMPTY_MANIFESTS: RepoManifestSignals = {
  packageJsonDeps: [],
  hasPomXml: false,
  pomText: null,
  requirementsTxt: null,
  hasDockerfile: false,
  hasRenderYaml: false,
  hasCatalystJson: false,
  hasZohoManifest: false,
  rootFiles: [],
};

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current]);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

async function fetchReadmeSafe(
  client: GitHubClient,
  fullName: string,
  branch: string
): Promise<string | null> {
  const candidates = ["README.md", "Readme.md", "readme.md"];
  for (const name of candidates) {
    const raw = await client.fetchRawText(
      `https://raw.githubusercontent.com/${fullName}/${branch}/${name}`
    );
    if (raw !== null) return raw;
  }
  return null;
}

async function fetchManifestSignals(
  client: GitHubClient,
  fullName: string,
  branch: string,
  hasToken: boolean
): Promise<RepoManifestSignals> {
  const signals: RepoManifestSignals = { ...EMPTY_MANIFESTS, packageJsonDeps: [], rootFiles: [] };

  // When unauthenticated (60 req/hr), probe raw.githubusercontent.com directly for manifests
  // because raw.githubusercontent.com does not count against the core REST API 60 req/hr quota.
  const baseRaw = `https://raw.githubusercontent.com/${fullName}/${branch}`;

  const [pkgRaw, reqRaw, pomRaw, renderRaw, catalystRaw, pluginRaw, dockerRaw] =
    await Promise.all([
      client.fetchRawText(`${baseRaw}/package.json`),
      client.fetchRawText(`${baseRaw}/requirements.txt`),
      client.fetchRawText(`${baseRaw}/pom.xml`),
      client.fetchRawText(`${baseRaw}/render.yaml`),
      client.fetchRawText(`${baseRaw}/catalyst.json`),
      client.fetchRawText(`${baseRaw}/plugin-manifest.json`),
      client.fetchRawText(`${baseRaw}/Dockerfile`),
    ]);

  if (pkgRaw) {
    signals.rootFiles.push("package.json");
    try {
      const parsed = JSON.parse(pkgRaw) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      signals.packageJsonDeps = [
        ...Object.keys(parsed.dependencies ?? {}),
        ...Object.keys(parsed.devDependencies ?? {}),
      ];
    } catch {
      // Ignore malformed package.json
    }
  }

  if (reqRaw) {
    signals.rootFiles.push("requirements.txt");
    signals.requirementsTxt = reqRaw;
  }
  if (pomRaw) {
    signals.rootFiles.push("pom.xml");
    signals.hasPomXml = true;
    signals.pomText = pomRaw.slice(0, 6000);
  }
  if (renderRaw) {
    signals.rootFiles.push("render.yaml");
    signals.hasRenderYaml = true;
  }
  if (catalystRaw) {
    signals.rootFiles.push("catalyst.json");
    signals.hasCatalystJson = true;
  }
  if (pluginRaw) {
    signals.rootFiles.push("plugin-manifest.json");
    signals.hasZohoManifest = true;
  }
  if (dockerRaw) {
    signals.rootFiles.push("Dockerfile");
    signals.hasDockerfile = true;
  }

  // If a token is available, also check languages/contents via API cleanly
  if (hasToken) {
    try {
      const contents = await client.fetchJson<Array<{ name: string }>>(
        `/repos/${fullName}/contents`
      );
      signals.rootFiles = Array.from(
        new Set([...signals.rootFiles, ...contents.map((c) => c.name)])
      );
    } catch {
      // Keep raw-derived signals
    }
  }

  return signals;
}

export async function discoverRepositories(
  client: GitHubClient,
  options: {
    username: string;
    excludedRepos: Set<string>;
    hasToken: boolean;
  }
): Promise<DiscoveredRepoBundle[]> {
  const repos = await client.fetchJson<GitHubRepoRaw[]>(
    `/users/${encodeURIComponent(options.username)}/repos?per_page=100&sort=pushed`
  );

  const activeRepos = repos.filter(
    (repo) =>
      !repo.private &&
      !repo.archived &&
      !options.excludedRepos.has(repo.name)
  );

  // Hydrate README + manifests (via raw.githubusercontent.com, zero REST quota cost)
  // and languages (via REST API for top/non-fork repos or when token is present)
  return mapWithConcurrency(activeRepos, 5, async (repo) => {
    const [readmeMarkdown, manifests] = await Promise.all([
      fetchReadmeSafe(client, repo.full_name, repo.default_branch),
      fetchManifestSignals(client, repo.full_name, repo.default_branch, options.hasToken),
    ]);

    let languages: Record<string, number> = {};
    // Conserve unauthenticated REST quota: call /languages only when token is set or repo has description/README
    if (options.hasToken || readmeMarkdown || repo.description) {
      try {
        languages = await client.fetchJson<Record<string, number>>(
          `/repos/${repo.full_name}/languages`
        );
      } catch {
        if (repo.language) {
          languages = { [repo.language]: Math.max(1, repo.size * 1024) };
        }
      }
    } else if (repo.language) {
      languages = { [repo.language]: Math.max(1, repo.size * 1024) };
    }

    return {
      repo,
      readmeMarkdown,
      languages,
      manifests,
    };
  });
}
