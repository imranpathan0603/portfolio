import { Cpu, Database, FolderCode, Workflow } from "lucide-react";
import { PixelSmileyIcon } from "@/components/retro/RetroIllustrations";

interface HelloBannerProps {
  projectsCount: number;
  skillsCount: number;
  articlesCount: number;
}

export function HelloBanner({
  projectsCount,
  skillsCount,
  articlesCount,
}: HelloBannerProps) {
  const badges = [
    {
      icon: Workflow,
      title: "ZOHO & ERP",
      sub: "CRM • BOOKS • CATALYST",
    },
    {
      icon: Database,
      title: "JAVA & NODE",
      sub: "SPRING BOOT • EXPRESS",
    },
    {
      icon: Cpu,
      title: "AI & MCP",
      sub: "GEMINI • CLAUDE • BOTS",
    },
    {
      icon: FolderCode,
      title: `${projectsCount} REPOS`,
      sub: `${skillsCount} SKILLS • ${articlesCount} DOCS`,
    },
  ];

  return (
    <section className="bg-[#f47a20] text-[#12112b] border-b-4 border-[#12112b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 max-w-xl">
            <PixelSmileyIcon className="w-12 h-12 shrink-0" />
            <div>
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                HELLO!
              </h2>
              <p className="text-sm sm:text-base font-medium leading-snug mt-0.5">
                I turn complex operational requirements into clean architectures,
                automated workflows, and production-ready web software.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            {badges.map(({ icon: Icon, title, sub }) => (
              <div
                key={title}
                className="bg-[#fdf7ea] border-2 border-[#12112b] shadow-[3px_3px_0_#12112b] px-3 py-2.5 flex flex-col items-center text-center"
              >
                <Icon className="w-5 h-5 text-[#4d3f72] mb-1" />
                <div className="font-mono text-xs font-bold">{title}</div>
                <div className="font-mono text-[10px] text-[#4d3f72] mt-0.5">
                  {sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
