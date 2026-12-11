import { RetroFooter } from "@/components/retro/RetroFooter";
import { RetroNavbar } from "@/components/retro/RetroNavbar";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { ContentSections } from "@/components/portfolio/ContentSections";
import { FeaturedProjectsSection } from "@/components/portfolio/FeaturedProjectsSection";
import { HelloBanner } from "@/components/portfolio/HelloBanner";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { SkillsSection } from "@/components/portfolio/SkillsSection";
import { getPortfolioData } from "@/lib/portfolio/service";

export const revalidate = 300;

export default async function HomePage() {
  const data = await getPortfolioData();
  const primaryTechs = data.skills.slice(0, 6).map((s) => s.name);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.profile.name,
    jobTitle: data.profile.roleTitle,
    description: data.profile.shortIntro,
    url: process.env.PORTFOLIO_SITE_URL || "http://localhost:3000",
    sameAs: [
      data.profile.githubUrl,
      data.profile.linkedinUrl,
      data.profile.instagramUrl,
      data.profile.leetcodeUrl,
    ],
  };

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <RetroNavbar
        githubUrl={data.profile.githubUrl}
        resumeUrl={data.profile.resumeUrl}
      />

      {data.syncStatus.warnings.length > 0 ? (
        <div
          role="status"
          className="bg-[#f5b942] text-[#12112b] border-b-2 border-[#12112b] px-4 py-2 text-center font-mono text-xs font-bold"
        >
          SYNC NOTICE: {data.syncStatus.warnings[0]}
        </div>
      ) : null}

      <main id="main-content" className="flex-1">
        <HeroSection
          profile={data.profile}
          projectsCount={data.projects.length}
          latestRepoName={data.projects[0]?.name}
          primaryTechs={
            primaryTechs.length > 0
              ? primaryTechs
              : ["Java", "Spring Boot", "Node.js", "Zoho CRM", "Next.js", "AI / MCP"]
          }
        />

        <HelloBanner
          projectsCount={data.projects.length}
          skillsCount={data.skills.length}
          articlesCount={data.articles.length}
        />

        <AboutSection profile={data.profile} />

        <SkillsSection
          skillsByCategory={data.skillsByCategory}
          totalSkillsCount={data.skills.length}
          compact
        />

        <FeaturedProjectsSection
          featuredProjects={data.featuredProjects}
          allProjectsCount={data.projects.length}
          categories={data.categories}
          syncStatus={data.syncStatus}
        />

        <ContentSections
          articles={data.articles}
          contentRepoSlug={data.syncStatus.contentRepoSlug}
        />
      </main>

      <RetroFooter profile={data.profile} syncStatus={data.syncStatus} />
    </div>
  );
}
