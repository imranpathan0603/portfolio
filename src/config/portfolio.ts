export interface PortfolioConfig {
  githubUsername: string;
  githubToken: string | undefined;
  contentRepo: string | undefined;
  contentBranch: string;
  contentPath: string;
  webhookSecret: string | undefined;
  cacheTtlSeconds: number;
  siteUrl: string;
  email: string;
  linkedinUrl: string;
  instagramUrl: string;
  leetcodeUrl: string;
  resumeUrl: string;
  excludedRepos: Set<string>;
}

export function getPortfolioConfig(): PortfolioConfig {
  return {
    githubUsername: process.env.GITHUB_USERNAME?.trim() || "imranpathan0603",
    githubToken: process.env.GITHUB_TOKEN?.trim() || undefined,
    contentRepo:
      process.env.GITHUB_CONTENT_REPO?.trim() ||
      "imranpathan0603/portfolio-content",
    contentBranch: process.env.GITHUB_CONTENT_BRANCH?.trim() || "main",
    contentPath: process.env.GITHUB_CONTENT_PATH?.trim() || "",
    webhookSecret: process.env.GITHUB_WEBHOOK_SECRET?.trim() || undefined,
    cacheTtlSeconds: Math.max(
      60,
      Number(process.env.PORTFOLIO_CACHE_TTL_SECONDS) || 300
    ),
    siteUrl: process.env.PORTFOLIO_SITE_URL?.trim() || "http://localhost:3000",
    email: process.env.PORTFOLIO_EMAIL?.trim() || "imranpathan0603@gmail.com",
    linkedinUrl:
      process.env.PORTFOLIO_LINKEDIN_URL?.trim() ||
      "https://www.linkedin.com/in/imran-pathan-8a5678249/",
    instagramUrl:
      process.env.PORTFOLIO_INSTAGRAM_URL?.trim() ||
      "https://www.instagram.com/its_immmu/",
    leetcodeUrl:
      process.env.PORTFOLIO_LEETCODE_URL?.trim() ||
      "https://leetcode.com/Imran_pathan07",
    resumeUrl:
      process.env.PORTFOLIO_RESUME_URL?.trim() ||
      "https://drive.google.com/file/d/1EjGCBtYMz8m_qc3SXLDl_IbMAVMYGkfY/view?usp=drive_link",
    // Exclude profile README, separate content CMS repo, and empty/unrelated forks
    excludedRepos: new Set([
      "imranpathan0603",
      "portfolio-content",
      "claw-code",
      "Project-Ideas",
      "scope-builder-widget",
    ]),
  };
}

/**
 * Grounded profile defaults extracted from Imran's GitHub Profile README
 * (`imranpathan0603/imranpathan0603`) and linked Resume PDF.
 * Live GitHub user fields (avatar, bio, repo count, followers, location)
 * override/augment these at runtime.
 */
export const GROUNDED_PROFILE_BASE = {
  name: "Imran Pathan",
  roleTitle: "Software Developer",
  tagline: "I don't just write code. I understand problems, design solutions, simplify complexity, and build practical systems.",
  shortIntro:
    "Software Developer & Zoho Ecosystem Specialist building Java/Spring Boot backends, Node.js integrations, Zoho CRM/Books automations, and AI-powered business workflows.",
  location: "Chinchwad, Pune, Maharashtra, India",
  education: [
    {
      degree: "Bachelor of Computer Science",
      institution: "Dr. Babasaheb Ambedkar Marathwada University",
      period: "2022 – 2025",
      score: "CGPA: 7.92",
    },
  ],
  certifications: [
    "AWS Certified Solutions Architect",
    "Full Stack Development (Java) – Seed Infotech (2024–2025)",
    "Maharashtra State Certificate in Information Technology (MSCIT)",
  ],
  engineeringPrinciples: [
    "Understand the business process before writing the first line of code",
    "Design clean REST APIs and modular service boundaries",
    "Automate repetitive manual workflows with reliable guardrails",
    "Prioritize data integrity, validation, and predictable error handling",
    "Keep systems maintainable for the next developer",
  ],
  aboutParagraphs: [
    "I am a Software Developer and Zoho Ecosystem Specialist based in Pune, India. My strongest work sits where software engineering meets real-world business automation—turning multi-step operational bottlenecks into reliable, maintainable systems.",
    "Across 2025–2026, my engineering journey progressed from core Java, Spring Boot, Angular, and React full-stack applications into production-grade Zoho CRM & Zoho Books extensions, asynchronous Zoho Catalyst Python jobs, WhatsApp WebSocket + MCP bridges, and LLM-powered document automation.",
    "Whether designing a Spring Boot JWT backend or reconciling partial Purchase Orders inside Zoho Books, I focus on clarity, edge-case validation, and systems that scale cleanly with the business.",
  ],
};
