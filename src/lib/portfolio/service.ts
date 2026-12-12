import {
  GROUNDED_PROFILE_BASE,
  getPortfolioConfig,
} from "@/config/portfolio";
import {
  cacheStore,
  readSnapshotFile,
  writeSnapshotFile,
} from "@/lib/cache/cache-store";
import { syncContentRepository } from "@/lib/content/sync";
import { GitHubClient } from "@/lib/github/client";
import { discoverRepositories } from "@/lib/github/discovery";
import { transformRepoToProject } from "@/lib/projects/extractor";
import { deriveSkillsFromRepositories } from "@/lib/skills/extractor";
import type {
  DiscoveredProject,
  PortfolioData,
  PortfolioProfile,
  ProjectCategory,
} from "@/lib/types";

interface GitHubUserResponse {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  html_url: string;
  blog: string | null;
  public_repos: number;
  followers: number;
}

const PORTFOLIO_CACHE_KEY = "portfolio:full-data";

function buildCategoriesSummary(
  projects: DiscoveredProject[]
): { name: ProjectCategory; count: number }[] {
  const counts = new Map<ProjectCategory, number>();
  for (const project of projects) {
    counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

function buildProfile(user?: GitHubUserResponse | null): PortfolioProfile {
  const cfg = getPortfolioConfig();
  const igMatch = cfg.instagramUrl.match(/instagram\.com\/([^/?#]+)/i);
  const instagramHandle = igMatch?.[1] ? `@${igMatch[1]}` : "@its_immmu";

  return {
    name: GROUNDED_PROFILE_BASE.name,
    roleTitle: GROUNDED_PROFILE_BASE.roleTitle,
    handle: user?.login ?? cfg.githubUsername,
    tagline: GROUNDED_PROFILE_BASE.tagline,
    shortIntro: GROUNDED_PROFILE_BASE.shortIntro,
    location: user?.location?.trim() || GROUNDED_PROFILE_BASE.location,
    email: cfg.email,
    githubUrl: user?.html_url ?? `https://github.com/${cfg.githubUsername}`,
    linkedinUrl: cfg.linkedinUrl,
    instagramUrl: cfg.instagramUrl,
    instagramHandle,
    leetcodeUrl: cfg.leetcodeUrl,
    resumeUrl:
      user?.blog && user.blog.startsWith("http") ? user.blog : cfg.resumeUrl,
    avatarUrl: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/imran-avatar.jpg`,
    bio: user?.bio ?? GROUNDED_PROFILE_BASE.shortIntro,
    publicReposCount: user?.public_repos ?? 0,
    followersCount: user?.followers ?? 0,
    education: GROUNDED_PROFILE_BASE.education,
    certifications: GROUNDED_PROFILE_BASE.certifications,
    engineeringPrinciples: GROUNDED_PROFILE_BASE.engineeringPrinciples,
    aboutParagraphs: GROUNDED_PROFILE_BASE.aboutParagraphs,
    linkedinStatus: {
      connectedUrl: cfg.linkedinUrl,
      syncNote:
        "LinkedIn blocks automated scraping (HTTP 429). Profile basics, education, and certifications are sourced from your GitHub-linked Resume PDF; work experience can be added in src/config/portfolio.ts.",
    },
  };
}

export async function getPortfolioData(options?: {
  forceRefresh?: boolean;
}): Promise<PortfolioData> {
  const cfg = getPortfolioConfig();

  if (!options?.forceRefresh) {
    const cached = cacheStore.get<PortfolioData>(PORTFOLIO_CACHE_KEY);
    if (cached?.isFresh) {
      return {
        ...cached.value,
        syncStatus: {
          ...cached.value.syncStatus,
          mode: "cached-github",
        },
      };
    }
  } else {
    cacheStore.invalidatePrefix("gh:");
    cacheStore.invalidatePrefix("portfolio:");
  }

  const client = new GitHubClient(cfg.githubToken, cfg.cacheTtlSeconds);
  const warnings: string[] = [];

  try {
    const [user, bundles, contentResult] = await Promise.all([
      client.fetchJson<GitHubUserResponse>(
        `/users/${encodeURIComponent(cfg.githubUsername)}`
      ),
      discoverRepositories(client, {
        username: cfg.githubUsername,
        excludedRepos: cfg.excludedRepos,
        hasToken: Boolean(cfg.githubToken),
      }),
      syncContentRepository(client, {
        contentRepo: cfg.contentRepo,
        contentBranch: cfg.contentBranch,
        contentPath: cfg.contentPath,
      }),
    ]);

    if (contentResult.warning) {
      warnings.push(contentResult.warning);
    }

    const projects = (await Promise.all(bundles.map(transformRepoToProject))).sort(
      (a, b) =>
        b.featuredScore - a.featuredScore ||
        b.pushedAt.localeCompare(a.pushedAt)
    );

    const featuredProjects = projects.filter((p) => p.featured).slice(0, 6);
    const { skills, skillsByCategory } = deriveSkillsFromRepositories(bundles);
    const rate = client.getRateInfo();

    const data: PortfolioData = {
      profile: buildProfile(user),
      projects,
      featuredProjects:
        featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 6),
      categories: buildCategoriesSummary(projects),
      articles: contentResult.articles,
      skills,
      skillsByCategory,
      syncStatus: {
        mode: "live-github",
        lastSyncedAt: new Date().toISOString(),
        githubRateRemaining: rate.remaining,
        githubRateLimit: rate.limit,
        contentSource: contentResult.contentSource,
        contentRepoSlug: contentResult.contentRepoSlug,
        warnings,
      },
    };

    cacheStore.set(PORTFOLIO_CACHE_KEY, data, cfg.cacheTtlSeconds);
    await writeSnapshotFile(data);
    return data;
  } catch (err) {
    const stale = cacheStore.get<PortfolioData>(PORTFOLIO_CACHE_KEY);
    const message =
      err instanceof Error ? err.message : "GitHub synchronization failed";

    if (stale) {
      return {
        ...stale.value,
        syncStatus: {
          ...stale.value.syncStatus,
          mode: "cached-github",
          warnings: [
            ...stale.value.syncStatus.warnings,
            `Live GitHub sync degraded (${message}); serving cached data.`,
          ],
        },
      };
    }

    const snapshot = await readSnapshotFile<PortfolioData>();
    if (snapshot) {
      const freshConfigProfile = buildProfile(null);
      const freshContent = await syncContentRepository(client, {
        contentRepo: cfg.contentRepo,
        contentBranch: cfg.contentBranch,
        contentPath: cfg.contentPath,
      });
      const articles =
        freshContent.contentSource === "github-content-repo"
          ? freshContent.articles
          : snapshot.articles;

      return {
        ...snapshot,
        articles,
        profile: {
          ...freshConfigProfile,
          ...snapshot.profile,
          roleTitle: freshConfigProfile.roleTitle,
          tagline: freshConfigProfile.tagline,
          shortIntro: freshConfigProfile.shortIntro,
          instagramUrl: freshConfigProfile.instagramUrl,
          instagramHandle: freshConfigProfile.instagramHandle,
          linkedinUrl: freshConfigProfile.linkedinUrl,
          email: freshConfigProfile.email,
          avatarUrl: freshConfigProfile.avatarUrl,
          aboutParagraphs: freshConfigProfile.aboutParagraphs,
        },
        syncStatus: {
          ...snapshot.syncStatus,
          mode: "snapshot-fallback",
          contentSource: freshContent.contentSource,
          contentRepoSlug: freshContent.contentRepoSlug,
          warnings: [
            `GitHub API unavailable (${message}); serving last verified snapshot.`,
          ],
        },
      };
    }

    const fallbackContent = await syncContentRepository(client, {
      contentRepo: cfg.contentRepo,
      contentBranch: cfg.contentBranch,
      contentPath: cfg.contentPath,
    });

    return {
      profile: buildProfile(null),
      projects: [],
      featuredProjects: [],
      categories: [],
      articles: fallbackContent.articles,
      skills: [],
      skillsByCategory: {
        "Programming Languages": [],
        "Backend Development": [],
        "Frontend Development": [],
        Databases: [],
        "Zoho & Business Automation": [],
        "API & Integrations": [],
        "AI & Intelligent Systems": [],
        "DevOps & Tools": [],
        "Testing & Quality": [],
        "Architecture & Design": [],
      },
      syncStatus: {
        mode: "snapshot-fallback",
        lastSyncedAt: new Date().toISOString(),
        githubRateRemaining: null,
        githubRateLimit: null,
        contentSource: fallbackContent.contentSource,
        contentRepoSlug: fallbackContent.contentRepoSlug,
        warnings: [
          `Unable to reach GitHub API (${message}). Configure GITHUB_TOKEN or retry shortly.`,
        ],
      },
    };
  }
}
