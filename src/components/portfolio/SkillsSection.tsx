import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Win95Window } from "@/components/retro/Win95Window";
import type { DiscoveredSkill, SkillCategory } from "@/lib/types";

interface SkillsSectionProps {
  skillsByCategory: Record<SkillCategory, DiscoveredSkill[]>;
  totalSkillsCount: number;
  compact?: boolean;
}

export function SkillsSection({
  skillsByCategory,
  totalSkillsCount,
  compact = false,
}: SkillsSectionProps) {
  const categories = (Object.entries(skillsByCategory) as [
    SkillCategory,
    DiscoveredSkill[],
  ][]).filter(([, list]) => list.length > 0);

  const visibleCategories = compact ? categories.slice(0, 6) : categories;

  return (
    <section
      id="skills"
      className="bg-[#f4ead5] text-[#12112b] py-14 border-b-4 border-[#12112b]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#25857f]">
              02 // AUTO-DISCOVERED FROM GITHUB EVIDENCE
            </p>
            <h2
              className="text-3xl sm:text-4xl mt-1"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              TECHNICAL SKILLS ({totalSkillsCount})
            </h2>
            <p className="text-sm text-[#3b3254] mt-1 max-w-2xl">
              Derived directly from repository languages, dependency manifests, and
              documented integrations—zero fabricated proficiency percentages.
            </p>
          </div>
          {compact ? (
            <Link
              href="/skills"
              className="retro-btn bg-[#12112b] text-[#3ec9b8] px-4 py-2.5 text-xs w-fit"
            >
              Full Skills Matrix
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : null}
        </div>

        {visibleCategories.length === 0 ? (
          <Win95Window title="SKILLS.LOG">
            <p className="font-mono text-sm">
              No repository skill signals available yet. Verify GitHub sync status.
            </p>
          </Win95Window>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleCategories.map(([category, skills]) => (
              <Win95Window key={category} title={category}>
                <div className="space-y-3">
                  {skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="border-2 border-[#12112b] bg-[#ffffff] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-[#12112b]">
                          {skill.name}
                        </span>
                        <span className="font-mono text-[11px] font-bold bg-[#3ec9b8] text-[#12112b] border border-[#12112b] px-2 py-0.5 shrink-0">
                          {skill.repoCount}{" "}
                          {skill.repoCount === 1 ? "repo" : "repos"}
                        </span>
                      </div>
                      <p className="text-xs text-[#4d3f72]">
                        {skill.signals.join(" • ")}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {skill.evidence.slice(0, 3).map((ev) => (
                          <Link
                            key={`${skill.name}-${ev.repoSlug}`}
                            href={`/projects/${ev.repoSlug}`}
                            className="font-mono text-[10px] bg-[#f4ead5] hover:bg-[#f47a20] border border-[#12112b] px-1.5 py-0.5 transition-colors"
                          >
                            {ev.repoName}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Win95Window>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
