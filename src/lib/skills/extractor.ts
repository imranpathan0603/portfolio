import type { DiscoveredRepoBundle } from "@/lib/github/discovery";
import type { DiscoveredSkill, SkillCategory, SkillEvidence } from "@/lib/types";
import { slugify } from "@/lib/content/markdown";

interface SkillRule {
  name: string;
  category: SkillCategory;
  minRepos?: number;
  match: (bundle: DiscoveredRepoBundle) => string | null;
}

const SKILL_RULES: SkillRule[] = [
  // Programming Languages
  {
    name: "Java",
    category: "Programming Languages",
    match: (b) =>
      b.languages.Java || b.repo.language === "Java"
        ? "Primary repository language (Java)"
        : null,
  },
  {
    name: "JavaScript",
    category: "Programming Languages",
    match: (b) =>
      (b.languages.JavaScript ?? 0) > 2000 || b.repo.language === "JavaScript"
        ? "JavaScript codebase"
        : null,
  },
  {
    name: "TypeScript",
    category: "Programming Languages",
    match: (b) =>
      b.languages.TypeScript || b.repo.language === "TypeScript"
        ? "TypeScript codebase"
        : null,
  },
  {
    name: "Python",
    category: "Programming Languages",
    match: (b) =>
      b.languages.Python || b.repo.language === "Python" || b.manifests.requirementsTxt
        ? "Python scripts & dependencies"
        : null,
  },
  {
    name: "HTML5 & CSS3",
    category: "Frontend Development",
    match: (b) =>
      (b.languages.HTML ?? 0) > 1000 && (b.languages.CSS ?? 0) > 500
        ? "HTML/CSS UI templates"
        : null,
  },

  // Backend Development
  {
    name: "Spring Boot",
    category: "Backend Development",
    match: (b) => {
      const text = `${b.repo.description ?? ""} ${b.readmeMarkdown ?? ""}`.toLowerCase();
      if (b.manifests.pomText?.includes("spring-boot") || text.includes("spring boot")) {
        return b.manifests.pomText?.includes("spring-boot")
          ? "spring-boot dependency in pom.xml"
          : "Documented Spring Boot backend";
      }
      return null;
    },
  },
  {
    name: "Spring Security & JWT",
    category: "Backend Development",
    match: (b) => {
      const text = `${b.readmeMarkdown ?? ""}`.toLowerCase();
      return text.includes("spring security") || text.includes("jwt")
        ? "JWT / Spring Security auth documented"
        : null;
    },
  },
  {
    name: "Hibernate / JPA",
    category: "Backend Development",
    match: (b) => {
      const text = `${b.readmeMarkdown ?? ""} ${b.manifests.pomText ?? ""}`.toLowerCase();
      return text.includes("hibernate") || text.includes("spring data jpa")
        ? "ORM persistence layer"
        : null;
    },
  },
  {
    name: "Node.js & Express",
    category: "Backend Development",
    match: (b) =>
      b.manifests.packageJsonDeps.includes("express") ||
      (b.readmeMarkdown ?? "").toLowerCase().includes("express")
        ? "Express.js server runtime"
        : null,
  },

  // Frontend Development
  {
    name: "Next.js",
    category: "Frontend Development",
    match: (b) =>
      b.manifests.packageJsonDeps.includes("next") ||
      (b.readmeMarkdown ?? "").toLowerCase().includes("next.js")
        ? "Next.js App Router framework"
        : null,
  },
  {
    name: "React",
    category: "Frontend Development",
    match: (b) =>
      b.manifests.packageJsonDeps.includes("react") ||
      (b.readmeMarkdown ?? "").toLowerCase().includes("react")
        ? "React UI components"
        : null,
  },
  {
    name: "Angular",
    category: "Frontend Development",
    match: (b) =>
      b.manifests.packageJsonDeps.includes("@angular/core") ||
      (b.readmeMarkdown ?? "").toLowerCase().includes("angular cli")
        ? "Angular framework"
        : null,
  },
  {
    name: "Tailwind CSS",
    category: "Frontend Development",
    match: (b) =>
      b.manifests.packageJsonDeps.some((d) => d.includes("tailwindcss")) ||
      (b.readmeMarkdown ?? "").toLowerCase().includes("tailwind")
        ? "Tailwind CSS utility styling"
        : null,
  },

  // Zoho & Business Automation
  {
    name: "Zoho CRM & Embedded SDK",
    category: "Zoho & Business Automation",
    match: (b) => {
      const text = `${b.repo.name} ${b.repo.description ?? ""} ${b.readmeMarkdown ?? ""}`.toLowerCase();
      if (b.manifests.hasZohoManifest || text.includes("zoho crm")) {
        return b.manifests.hasZohoManifest
          ? "plugin-manifest.json & CRM widget"
          : "Zoho CRM embedded widget";
      }
      return null;
    },
  },
  {
    name: "Zoho Books Extensions",
    category: "Zoho & Business Automation",
    match: (b) => {
      const text = `${b.repo.name} ${b.repo.description ?? ""} ${b.readmeMarkdown ?? ""}`.toLowerCase();
      return text.includes("zoho books") || text.includes("sales_order") || text.includes("sales-order")
        ? "Zoho Books widget & order automation"
        : null;
    },
  },
  {
    name: "Zoho Catalyst & Creator",
    category: "Zoho & Business Automation",
    match: (b) =>
      b.manifests.hasCatalystJson ||
      (b.readmeMarkdown ?? "").toLowerCase().includes("zoho catalyst")
        ? "catalyst.json & async job functions"
        : null,
  },

  // AI & Intelligent Systems
  {
    name: "Google Gemini API",
    category: "AI & Intelligent Systems",
    match: (b) => {
      const text = `${b.readmeMarkdown ?? ""} ${b.manifests.packageJsonDeps.join(" ")}`.toLowerCase();
      return text.includes("gemini") ? "Gemini AI integration" : null;
    },
  },
  {
    name: "Claude AI API",
    category: "AI & Intelligent Systems",
    match: (b) =>
      (b.readmeMarkdown ?? "").toLowerCase().includes("claude")
        ? "Claude AI integration"
        : null,
  },
  {
    name: "Model Context Protocol (MCP)",
    category: "AI & Intelligent Systems",
    match: (b) =>
      (b.readmeMarkdown ?? "").toLowerCase().includes("model context protocol") ||
      (b.readmeMarkdown ?? "").toLowerCase().includes("mcp_json")
        ? "MCP JSON-RPC 2.0 bridge"
        : null,
  },

  // Databases
  {
    name: "MySQL",
    category: "Databases",
    match: (b) =>
      (b.readmeMarkdown ?? "").toLowerCase().includes("mysql")
        ? "MySQL relational schema"
        : null,
  },
  {
    name: "PostgreSQL / Supabase",
    category: "Databases",
    match: (b) => {
      const text = `${b.repo.description ?? ""} ${b.readmeMarkdown ?? ""}`.toLowerCase();
      return text.includes("supabase") || text.includes("postgresql")
        ? "PostgreSQL / Supabase backend"
        : null;
    },
  },

  // API & Integrations
  {
    name: "REST APIs & Webhooks",
    category: "API & Integrations",
    match: (b) => {
      const text = `${b.readmeMarkdown ?? ""}`.toLowerCase();
      return text.includes("rest api") ||
        text.includes("webhook") ||
        text.includes("endpoint") ||
        b.manifests.hasZohoManifest
        ? "RESTful endpoints & service integration"
        : null;
    },
  },
  {
    name: "Baileys Multi-Device WebSockets",
    category: "API & Integrations",
    match: (b) =>
      (b.readmeMarkdown ?? "").toLowerCase().includes("baileys")
        ? "Real-time WhatsApp WebSocket bridge"
        : null,
  },
  {
    name: "PDF & Document Engineering",
    category: "API & Integrations",
    match: (b) => {
      const text = `${b.repo.name} ${b.repo.description ?? ""} ${b.readmeMarkdown ?? ""}`.toLowerCase();
      return text.includes("pdf") || text.includes("workdrive")
        ? "Automated PDF generation / parsing"
        : null;
    },
  },

  // DevOps & Tools
  {
    name: "Docker & Render",
    category: "DevOps & Tools",
    match: (b) =>
      b.manifests.hasDockerfile || b.manifests.hasRenderYaml
        ? b.manifests.hasDockerfile
          ? "Dockerfile container setup"
          : "render.yaml deployment manifest"
        : null,
  },
  {
    name: "Git & GitHub Workflows",
    category: "DevOps & Tools",
    match: (b) => (!b.repo.fork ? "Version-controlled repository" : null),
    minRepos: 3,
  },

  // Testing & Quality / Architecture
  {
    name: "Input Validation & Quantity Guards",
    category: "Testing & Quality",
    match: (b) => {
      const text = `${b.readmeMarkdown ?? ""}`.toLowerCase();
      return text.includes("validate") || text.includes("validation")
        ? "Business rule validation documented"
        : null;
    },
  },
  {
    name: "Async Job & Modular Architecture",
    category: "Architecture & Design",
    match: (b) => {
      const text = `${b.readmeMarkdown ?? ""}`.toLowerCase();
      return text.includes("architecture") || b.manifests.hasCatalystJson
        ? "Documented multi-module / async architecture"
        : null;
    },
  },
];

export function deriveSkillsFromRepositories(
  bundles: DiscoveredRepoBundle[]
): {
  skills: DiscoveredSkill[];
  skillsByCategory: Record<SkillCategory, DiscoveredSkill[]>;
} {
  const skills: DiscoveredSkill[] = [];

  for (const rule of SKILL_RULES) {
    const evidence: SkillEvidence[] = [];
    const signals = new Set<string>();

    for (const bundle of bundles) {
      const reason = rule.match(bundle);
      if (reason) {
        evidence.push({
          repoName: bundle.repo.name,
          repoSlug: slugify(bundle.repo.name),
          reason,
        });
        signals.add(reason);
      }
    }

    const threshold = rule.minRepos ?? 1;
    if (evidence.length >= threshold) {
      skills.push({
        name: rule.name,
        category: rule.category,
        repoCount: evidence.length,
        evidence: evidence.slice(0, 6),
        signals: Array.from(signals).slice(0, 3),
      });
    }
  }

  skills.sort((a, b) => b.repoCount - a.repoCount || a.name.localeCompare(b.name));

  const skillsByCategory: Record<SkillCategory, DiscoveredSkill[]> = {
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
  };

  for (const skill of skills) {
    skillsByCategory[skill.category].push(skill);
  }

  return { skills, skillsByCategory };
}
