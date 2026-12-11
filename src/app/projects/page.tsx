import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RetroFooter } from "@/components/retro/RetroFooter";
import { RetroNavbar } from "@/components/retro/RetroNavbar";
import { ProjectsFilterClient } from "@/components/portfolio/ProjectsFilterClient";
import { getPortfolioData } from "@/lib/portfolio/service";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Projects",
  description:
    "All public engineering projects automatically discovered from Imran Pathan's GitHub repositories.",
};

export default async function ProjectsPage() {
  const data = await getPortfolioData();

  return (
    <div className="min-h-screen flex flex-col">
      <RetroNavbar
        githubUrl={data.profile.githubUrl}
        resumeUrl={data.profile.resumeUrl}
      />

      <main id="main-content" className="flex-1 bg-[#f4ead5] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-4 border-[#12112b] pb-6">
            <div>
              <Link
                href="/"
                className="font-mono text-xs font-bold text-[#25857f] hover:text-[#d86210] inline-flex items-center gap-1 mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
              </Link>
              <h1
                className="text-3xl sm:text-5xl text-[#12112b]"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                ALL GITHUB PROJECTS ({data.projects.length})
              </h1>
              <p className="text-sm sm:text-base text-[#3b3254] mt-2 max-w-2xl">
                Automatically discovered, categorized, and parsed from public
                GitHub repositories and README documentation.
              </p>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="retro-window p-6 font-mono text-sm">
                Loading project filters...
              </div>
            }
          >
            <ProjectsFilterClient
              projects={data.projects}
              categories={data.categories}
            />
          </Suspense>
        </div>
      </main>

      <RetroFooter profile={data.profile} syncStatus={data.syncStatus} />
    </div>
  );
}
