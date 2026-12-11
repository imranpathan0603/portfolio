export type ProjectCategory =
  | "Zoho & Business Automation"
  | "AI & Intelligent Systems"
  | "Full Stack Applications"
  | "Backend & APIs"
  | "Developer Tools & Utilities";

export type ContentType =
  | "Blog"
  | "Test Case"
  | "Problem Solving"
  | "Technical Guide"
  | "Case Study";

export type SkillCategory =
  | "Programming Languages"
  | "Backend Development"
  | "Frontend Development"
  | "Databases"
  | "Zoho & Business Automation"
  | "API & Integrations"
  | "AI & Intelligent Systems"
  | "DevOps & Tools"
  | "Testing & Quality"
  | "Architecture & Design";

export interface GitHubRepoRaw {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  fork: boolean;
  archived: boolean;
  private: boolean;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  size: number;
}

export interface ProjectPresentation {
  overview: string | null;
  problemStatement: string | null;
  solution: string | null;
  keyFeatures: string[];
  techStack: string[];
  technicalHighlights: string[];
  challengesAndSolutions: string[];
}

export interface DiscoveredProject {
  slug: string;
  name: string;
  displayName: string;
  description: string | null;
  category: ProjectCategory;
  tags: string[];
  languages: Record<string, number>;
  primaryLanguage: string | null;
  githubUrl: string;
  liveDemoUrl: string | null;
  screenshots: string[];
  stars: number;
  forks: number;
  isFork: boolean;
  hasReadme: boolean;
  readmeExcerpt: string | null;
  readmeHtml: string | null;
  presentation: ProjectPresentation;
  updatedAt: string;
  pushedAt: string;
  createdAt: string;
  featured: boolean;
  featuredScore: number;
}

export interface ContentArticle {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  coverImage: string | null;
  contentType: ContentType;
  status: "published" | "draft";
  readingTimeMinutes: number;
  source: "github" | "local-starter";
  sourcePath: string;
  sourceUrl: string | null;
  bodyMarkdown: string;
  bodyHtml: string;
}

export interface SkillEvidence {
  repoName: string;
  repoSlug: string;
  reason: string;
}

export interface DiscoveredSkill {
  name: string;
  category: SkillCategory;
  repoCount: number;
  evidence: SkillEvidence[];
  signals: string[];
}

export interface PortfolioProfile {
  name: string;
  roleTitle: string;
  handle: string;
  tagline: string;
  shortIntro: string;
  location: string;
  email: string;
  phone?: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  leetcodeUrl: string;
  resumeUrl: string;
  avatarUrl: string | null;
  bio: string;
  publicReposCount: number;
  followersCount: number;
  education: {
    degree: string;
    institution: string;
    period: string;
    score: string;
  }[];
  certifications: string[];
  engineeringPrinciples: string[];
  aboutParagraphs: string[];
  linkedinStatus: {
    connectedUrl: string;
    syncNote: string;
  };
}

export interface SyncStatus {
  mode: "live-github" | "cached-github" | "snapshot-fallback";
  lastSyncedAt: string;
  githubRateRemaining: number | null;
  githubRateLimit: number | null;
  contentSource: "github-content-repo" | "local-starter-content";
  contentRepoSlug: string | null;
  warnings: string[];
}

export interface PortfolioData {
  profile: PortfolioProfile;
  projects: DiscoveredProject[];
  featuredProjects: DiscoveredProject[];
  categories: { name: ProjectCategory; count: number }[];
  articles: ContentArticle[];
  skills: DiscoveredSkill[];
  skillsByCategory: Record<SkillCategory, DiscoveredSkill[]>;
  syncStatus: SyncStatus;
}
