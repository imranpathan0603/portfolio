import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RetroFooter } from "@/components/retro/RetroFooter";
import { RetroNavbar } from "@/components/retro/RetroNavbar";
import { SkillsSection } from "@/components/portfolio/SkillsSection";
import { getPortfolioData } from "@/lib/portfolio/service";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Evidence-Based Skills",
  description:
    "Technical skills derived automatically from Imran Pathan's GitHub repositories, manifests, and documentation.",
};

export default async function SkillsPage() {
  const data = await getPortfolioData();

  return (
    <div className="min-h-screen flex flex-col">
      <RetroNavbar
        githubUrl={data.profile.githubUrl}
        resumeUrl={data.profile.resumeUrl}
      />

      <main id="main-content" className="flex-1 bg-[#f4ead5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <Link
            href="/"
            className="font-mono text-xs font-bold text-[#25857f] hover:text-[#d86210] inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>

        <SkillsSection
          skillsByCategory={data.skillsByCategory}
          totalSkillsCount={data.skills.length}
          compact={false}
        />
      </main>

      <RetroFooter profile={data.profile} syncStatus={data.syncStatus} />
    </div>
  );
}
