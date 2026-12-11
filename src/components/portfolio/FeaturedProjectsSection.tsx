import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Win95Window } from "@/components/retro/Win95Window";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import type {
  DiscoveredProject,
  ProjectCategory,
  SyncStatus,
} from "@/lib/types";

interface FeaturedProjectsSectionProps {
  featuredProjects: DiscoveredProject[];
  allProjectsCount: number;
  categories: { name: ProjectCategory; count: number }[];
  syncStatus: SyncStatus;
}

export function FeaturedProjectsSection({
  featuredProjects,
  allProjectsCount,
  categories,
  syncStatus,
}: FeaturedProjectsSectionProps) {
  return (
    <section
      id="projects"
      className="bg-teal-retro py-14 border-b-4 border-[#12112b]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Main Win95 Featured Projects Window */}
          <div className="lg:col-span-9">
            <Win95Window
              title={`FEATURED PROJECTS (${featuredProjects.length} OF ${allProjectsCount})`}
              bodyClassName="p-5 sm:p-6 bg-[#fdf7ea]"
            >
              {featuredProjects.length === 0 ? (
                <div className="p-6 border-2 border-dashed border-[#12112b] font-mono text-sm">
                  No public repositories discovered yet. Check GitHub rate limit
                  or add `GITHUB_TOKEN` in `.env.local`.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {featuredProjects.map((project) => (
                    <ProjectCard key={project.slug} project={project} />
                  ))}
                </div>
              )}

              <div className="mt-6 pt-5 border-t-2 border-[#12112b]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="font-mono text-xs text-[#4d3f72]">
                  Projects are automatically discovered and parsed from GitHub
                  repositories &amp; README documentation.
                </p>
                <Link
                  href="/projects"
                  className="retro-btn bg-[#f47a20] text-[#12112b] px-4 py-2.5 text-xs shrink-0"
                >
                  View All {allProjectsCount} Projects
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </Win95Window>
          </div>

          {/* Right Retro Sidebar matching "COOL LINKS / JOIN THE WEBRING" */}
          <aside className="lg:col-span-3 space-y-5">
            <div className="bg-retro-grid border-2 border-[#12112b] shadow-[5px_5px_0_#12112b] p-5 text-[#f4ead5]">
              <h3 className="font-mono text-sm font-bold uppercase tracking-widest text-[#3ec9b8] border-b border-[#3ec9b8]/40 pb-2 mb-4">
                Project Categories
              </h3>
              <ul className="space-y-2.5 font-mono text-xs">
                {categories.map((cat) => (
                  <li key={cat.name}>
                    <Link
                      href={`/projects?category=${encodeURIComponent(cat.name)}`}
                      className="flex items-center justify-between gap-2 hover:text-[#f47a20] transition-colors"
                    >
                      <span className="truncate">✦ {cat.name}</span>
                      <span className="bg-[#1c1a3d] border border-[#3ec9b8]/50 px-1.5 py-0.5 text-[10px] shrink-0">
                        {cat.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-[#3ec9b8]/40 space-y-2 font-mono text-xs">
                <h4 className="text-[#f5b942] font-bold uppercase">
                  Knowledge Index
                </h4>
                <Link
                  href="/articles?type=Problem+Solving"
                  className="block hover:text-[#f47a20]"
                >
                  &gt; Problem Solving
                </Link>
                <Link
                  href="/articles?type=Test+Case"
                  className="block hover:text-[#f47a20]"
                >
                  &gt; Test Cases &amp; QA
                </Link>
                <Link
                  href="/articles?type=Blog"
                  className="block hover:text-[#f47a20]"
                >
                  &gt; Technical Blogs
                </Link>
                <Link href="/skills" className="block hover:text-[#f47a20]">
                  &gt; GitHub Skills Evidence
                </Link>
              </div>
            </div>

            <div className="bg-[#13122b] border-2 border-[#f47a20] shadow-[5px_5px_0_#12112b] p-4 text-[#f4ead5] font-mono text-xs space-y-2">
              <div className="flex items-center gap-2 text-[#f47a20] font-bold">
                <RefreshCw className="w-4 h-4" />
                <span>SYNC ENGINE</span>
              </div>
              <p className="text-[#f4ead5]/80 leading-relaxed">
                Mode: <strong className="text-[#3ec9b8]">{syncStatus.mode}</strong>
                <br />
                Webhook: <code className="text-[10px]">/api/github/sync</code>
              </p>
              <Link
                href="/projects"
                className="retro-btn bg-[#f5b942] text-[#12112b] w-full py-2 text-xs mt-2"
              >
                Browse Repository CMS
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
