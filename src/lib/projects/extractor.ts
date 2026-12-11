import type { DiscoveredRepoBundle } from "@/lib/github/discovery";
import { renderMarkdownToSafeHtml, slugify } from "@/lib/content/markdown";
import type {
  DiscoveredProject,
  ProjectCategory,
  ProjectPresentation,
} from "@/lib/types";

const BADGE_OR_TRACKER_HOSTS = [
  "img.shields.io",
  "shields.io",
  "komarev.com",
  "github-stats",
  "github-readme-activity-graph",
  "github-profile-trophy",
  "github-contributor-stats",
  "readme-typing-svg",
  "visitcount.itsvg.in",
];

function humanizeRepoName(name: string): string {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

function stripMarkdownNoise(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractSectionsFromReadme(readme: string): Map<string, string> {
  const sections = new Map<string, string>();
  const lines = readme.split(/\r?\n/);
  let currentHeading = "intro";
  let buffer: string[] = [];

  for (const line of lines) {
    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      if (buffer.length > 0) {
        sections.set(currentHeading, buffer.join("\n").trim());
      }
      currentHeading = headingMatch[1]
        .replace(/[^\w\s&/-]/g, "")
        .trim()
        .toLowerCase();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  if (buffer.length > 0) {
    sections.set(currentHeading, buffer.join("\n").trim());
  }
  return sections;
}

function findSectionText(sections: Map<string, string>, keywords: string[]): string | null {
  for (const [heading, content] of sections.entries()) {
    if (keywords.some((kw) => heading.includes(kw))) {
      const cleaned = stripMarkdownNoise(content);
      if (cleaned.length > 20) return cleaned.slice(0, 600);
    }
  }
  return null;
}

function extractBulletList(sections: Map<string, string>, keywords: string[]): string[] {
  for (const [heading, content] of sections.entries()) {
    if (keywords.some((kw) => heading.includes(kw))) {
      const items = content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => /^[-*•✅]\s+/.test(line) || /^\d+\.\s+/.test(line))
        .map((line) =>
          stripMarkdownNoise(line.replace(/^([-*•✅]|\d+\.)\s+/, ""))
        )
        .filter((item) => item.length > 3 && item.length < 180);
      if (items.length > 0) return items.slice(0, 8);
    }
  }
  return [];
}

function extractScreenshots(
  readme: string | null,
  fullName: string,
  branch: string
): string[] {
  if (!readme) return [];
  const urls = new Set<string>();
  const mdRegex = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const htmlRegex = /<img[^>]+src=["']([^"']+)["']/gi;

  const normalize = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("data:")) return null;
    if (BADGE_OR_TRACKER_HOSTS.some((host) => trimmed.includes(host))) return null;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const cleanRel = trimmed.replace(/^\.?\//, "");
    return `https://raw.githubusercontent.com/${fullName}/${branch}/${cleanRel}`;
  };

  for (const m of readme.matchAll(mdRegex)) {
    const url = normalize(m[1]);
    if (url) urls.add(url);
  }
  for (const m of readme.matchAll(htmlRegex)) {
    const url = normalize(m[1]);
    if (url) urls.add(url);
  }

  return Array.from(urls).slice(0, 4);
}

function extractLiveDemoUrl(homepage: string | null, readme: string | null): string | null {
  if (homepage && /^https?:\/\//i.test(homepage.trim())) {
    return homepage.trim();
  }
  if (!readme) return null;

  const urlMatches = readme.match(/https?:\/\/[^\s)"'<>]+/g) ?? [];
  const deployHosts = ["netlify.app", "vercel.app", "onrender.com", "github.io"];
  for (const u of urlMatches) {
    if (deployHosts.some((host) => u.includes(host))) {
      return u.replace(/[.,;]+$/, "");
    }
  }
  return null;
}

function deriveCategory(bundle: DiscoveredRepoBundle): ProjectCategory {
  const { repo, readmeMarkdown, manifests } = bundle;
  const text = `${repo.name} ${repo.description ?? ""} ${repo.topics.join(" ")} ${readmeMarkdown ?? ""}`.toLowerCase();

  if (
    manifests.hasZohoManifest ||
    manifests.hasCatalystJson ||
    text.includes("zoho") ||
    text.includes("deluge") ||
    text.includes("sales order") ||
    text.includes("purchase order") ||
    text.includes("scopofwork") ||
    text.includes("scope of work")
  ) {
    return "Zoho & Business Automation";
  }

  if (
    text.includes("gemini") ||
    text.includes("claude") ||
    text.includes("openai") ||
    text.includes("mcp") ||
    text.includes("ai ") ||
    text.includes("ai-") ||
    text.includes("tripflow ai")
  ) {
    return "AI & Intelligent Systems";
  }

  if (
    text.includes("spring boot") ||
    text.includes("next.js") ||
    text.includes("angular") ||
    text.includes("react") ||
    text.includes("full-stack") ||
    text.includes("full stack") ||
    text.includes("e commerce") ||
    text.includes("e-commerce") ||
    text.includes("food ordering") ||
    text.includes("chatroom")
  ) {
    return "Full Stack Applications";
  }

  if (
    text.includes("formatter") ||
    text.includes("widget") ||
    text.includes("todo") ||
    repo.language === "HTML"
  ) {
    return "Developer Tools & Utilities";
  }

  return "Backend & APIs";
}

function deriveTechStack(bundle: DiscoveredRepoBundle): string[] {
  const stack = new Set<string>();
  const { repo, languages, manifests, readmeMarkdown } = bundle;
  const text = `${repo.description ?? ""} ${readmeMarkdown ?? ""}`.toLowerCase();

  // Add primary & notable languages (filter vendored C/C++ if Zoho Catalyst Python project)
  for (const [lang, bytes] of Object.entries(languages)) {
    if (manifests.hasCatalystJson && (lang === "C" || lang === "C++" || lang === "Roff")) {
      continue;
    }
    if (bytes > 500 || lang === repo.language) {
      stack.add(lang);
    }
  }

  // From manifests
  const deps = manifests.packageJsonDeps.map((d) => d.toLowerCase());
  if (deps.some((d) => d === "next")) stack.add("Next.js");
  if (deps.some((d) => d === "react")) stack.add("React");
  if (deps.some((d) => d === "@angular/core")) stack.add("Angular");
  if (deps.some((d) => d === "express")) stack.add("Express.js");
  if (deps.some((d) => d.includes("baileys"))) stack.add("Baileys WebSockets");
  if (deps.some((d) => d.includes("supabase"))) stack.add("Supabase");
  if (deps.some((d) => d.includes("leaflet"))) stack.add("Leaflet");
  if (deps.some((d) => d.includes("tailwindcss"))) stack.add("Tailwind CSS");
  if (manifests.hasPomXml) stack.add("Maven");
  if (manifests.pomText?.includes("spring-boot")) stack.add("Spring Boot");
  if (manifests.hasDockerfile) stack.add("Docker");
  if (manifests.hasRenderYaml) stack.add("Render");
  if (manifests.hasCatalystJson) stack.add("Zoho Catalyst");
  if (manifests.hasZohoManifest) stack.add("Zoho Embedded SDK");

  // Grounded README signals
  const readmeSignals: Array<[string, string]> = [
    ["spring boot", "Spring Boot"],
    ["hibernate", "Hibernate / JPA"],
    ["mysql", "MySQL"],
    ["postgresql", "PostgreSQL"],
    ["supabase", "Supabase"],
    ["zoho crm", "Zoho CRM"],
    ["zoho books", "Zoho Books"],
    ["zoho creator", "Zoho Creator"],
    ["zoho catalyst", "Zoho Catalyst"],
    ["zoho workdrive", "Zoho WorkDrive"],
    ["claude", "Claude AI"],
    ["gemini", "Google Gemini AI"],
    ["model context protocol", "MCP (JSON-RPC 2.0)"],
    ["jwt", "JWT"],
    ["osrm", "OSRM Routing"],
    ["jspdf", "jsPDF"],
  ];

  for (const [needle, label] of readmeSignals) {
    if (text.includes(needle)) stack.add(label);
  }

  return Array.from(stack).slice(0, 12);
}

function buildPresentation(
  bundle: DiscoveredRepoBundle,
  techStack: string[]
): ProjectPresentation {
  const { repo, readmeMarkdown, manifests } = bundle;
  if (!readmeMarkdown) {
    return {
      overview: repo.description ?? null,
      problemStatement: null,
      solution: null,
      keyFeatures: [],
      techStack,
      technicalHighlights: buildRepoHighlightsFromManifests(manifests),
      challengesAndSolutions: [],
    };
  }

  const sections = extractSectionsFromReadme(readmeMarkdown);
  const overview =
    findSectionText(sections, ["overview", "introduction", "about", "what is this"]) ??
    repo.description ??
    stripMarkdownNoise(readmeMarkdown).slice(0, 320) ??
    null;

  const problemStatement = findSectionText(sections, [
    "problem",
    "challenge",
    "why",
    "motivation",
  ]);
  const solution = findSectionText(sections, [
    "solution",
    "how it works",
    "purpose",
    "workflow",
    "execution flow",
  ]);

  const keyFeatures = extractBulletList(sections, ["feature", "capabilit", "user feature"]);
  const technicalHighlights = [
    ...extractBulletList(sections, ["architecture", "technical", "stack", "integration"]),
    ...buildRepoHighlightsFromManifests(manifests),
  ].slice(0, 6);

  const challengesAndSolutions = extractBulletList(sections, [
    "challenge",
    "learning",
    "problem",
    "validation",
  ]);

  return {
    overview,
    problemStatement,
    solution,
    keyFeatures,
    techStack,
    technicalHighlights: Array.from(new Set(technicalHighlights)),
    challengesAndSolutions,
  };
}

function buildRepoHighlightsFromManifests(
  manifests: DiscoveredRepoBundle["manifests"]
): string[] {
  const notes: string[] = [];
  if (manifests.hasZohoManifest) {
    notes.push("Packaged with plugin-manifest.json for Zoho embedded widget execution.");
  }
  if (manifests.hasCatalystJson) {
    notes.push("Configured with Zoho Catalyst serverless job function orchestration.");
  }
  if (manifests.hasDockerfile) {
    notes.push("Containerized deployment configured via Dockerfile.");
  }
  if (manifests.hasRenderYaml) {
    notes.push("Infrastructure-as-code deployment defined in render.yaml.");
  }
  if (manifests.hasPomXml) {
    notes.push("Java Maven build configuration (pom.xml) present.");
  }
  return notes;
}

function computeFeaturedScore(
  repo: DiscoveredRepoBundle["repo"],
  readme: string | null,
  liveDemoUrl: string | null,
  techStack: string[]
): number {
  let score = 0;
  if (!repo.fork) score += 20;
  if (readme && readme.length > 400) score += 30;
  else if (readme) score += 10;
  if (repo.description) score += 10;
  if (liveDemoUrl) score += 15;
  score += Math.min(20, techStack.length * 3);

  // Boost recent 2026 engineering work
  const pushedYear = new Date(repo.pushed_at).getUTCFullYear();
  if (pushedYear >= 2026) score += 15;

  // Prefer signature showcase repositories when readme/code exists
  const showcaseNames = new Set([
    "Whatsapp-Connector",
    "tripflow-ai",
    "AutoMOMGeneratorForCRM",
    "PDF-Reader-Function",
    "Sales-order-to-purchase-order-conversion-extention",
    "OnlineFoodOrderingSystem",
    "apnacolorbeta",
  ]);
  if (showcaseNames.has(repo.name)) score += 25;

  return score;
}

export async function transformRepoToProject(
  bundle: DiscoveredRepoBundle
): Promise<DiscoveredProject> {
  const { repo, readmeMarkdown, languages } = bundle;
  const techStack = deriveTechStack(bundle);
  const category = deriveCategory(bundle);
  const liveDemoUrl = extractLiveDemoUrl(repo.homepage, readmeMarkdown);
  const screenshots = extractScreenshots(
    readmeMarkdown,
    repo.full_name,
    repo.default_branch
  );
  const presentation = buildPresentation(bundle, techStack);
  const featuredScore = computeFeaturedScore(repo, readmeMarkdown, liveDemoUrl, techStack);

  const readmeHtml = readmeMarkdown
    ? await renderMarkdownToSafeHtml(readmeMarkdown, {
        baseRawUrl: `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}`,
      })
    : null;

  const readmeExcerpt = readmeMarkdown
    ? stripMarkdownNoise(readmeMarkdown).slice(0, 220)
    : null;

  const tags = Array.from(new Set([...repo.topics, ...techStack])).slice(0, 8);

  return {
    slug: slugify(repo.name),
    name: repo.name,
    displayName: humanizeRepoName(repo.name),
    description: repo.description ?? presentation.overview?.slice(0, 150) ?? null,
    category,
    tags,
    languages,
    primaryLanguage: repo.language,
    githubUrl: repo.html_url,
    liveDemoUrl,
    screenshots,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    isFork: repo.fork,
    hasReadme: Boolean(readmeMarkdown),
    readmeExcerpt,
    readmeHtml,
    presentation,
    updatedAt: repo.updated_at,
    pushedAt: repo.pushed_at,
    createdAt: repo.created_at,
    featured: featuredScore >= 65,
    featuredScore,
  };
}
