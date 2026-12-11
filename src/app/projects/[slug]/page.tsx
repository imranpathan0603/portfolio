import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  FolderGit2,
  GitFork,
  Star,
} from "lucide-react";
import { RetroFooter } from "@/components/retro/RetroFooter";
import { RetroNavbar } from "@/components/retro/RetroNavbar";
import { Win95Window } from "@/components/retro/Win95Window";
import { getPortfolioData } from "@/lib/portfolio/service";

export const revalidate = 300;

export async function generateStaticParams() {
  const data = await getPortfolioData();
  return data.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPortfolioData();
  const project = data.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return {
    title: project.displayName,
    description:
      project.presentation.overview ??
      project.description ??
      `${project.displayName} — GitHub repository case study.`,
    openGraph: {
      title: `${project.displayName} | Imran Pathan`,
      description:
        project.presentation.overview ??
        project.description ??
        `Engineering details for ${project.name}`,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPortfolioData();
  const project = data.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const totalBytes = Object.values(project.languages).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <RetroNavbar
        githubUrl={data.profile.githubUrl}
        resumeUrl={data.profile.resumeUrl}
      />

      <main id="main-content" className="flex-1 bg-[#f4ead5] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/projects"
              className="retro-btn bg-[#fdf7ea] text-[#12112b] px-3.5 py-2 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Projects
            </Link>
            <div className="flex flex-wrap gap-3">
              {project.liveDemoUrl ? (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="retro-btn bg-[#3ec9b8] text-[#12112b] px-4 py-2 text-xs"
                >
                  Live Demo <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : null}
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="retro-btn bg-[#f47a20] text-[#12112b] px-4 py-2 text-xs"
              >
                <FolderGit2 className="w-4 h-4" /> View Repository ↗
              </a>
            </div>
          </div>

          {/* Hero Header Window */}
          <Win95Window title={`PROJECT // ${project.name}`}>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="bg-[#f5b942] border border-[#12112b] px-2 py-0.5 font-bold">
                  {project.category}
                </span>
                {project.primaryLanguage ? (
                  <span className="bg-[#12112b] text-[#3ec9b8] px-2 py-0.5">
                    {project.primaryLanguage}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1 text-[#4d3f72]">
                  <Calendar className="w-3.5 h-3.5" />
                  Updated {project.pushedAt.slice(0, 10)}
                </span>
                <span className="inline-flex items-center gap-1 text-[#4d3f72]">
                  <Star className="w-3.5 h-3.5" /> {project.stars}
                </span>
                <span className="inline-flex items-center gap-1 text-[#4d3f72]">
                  <GitFork className="w-3.5 h-3.5" /> {project.forks}
                </span>
              </div>

              <h1
                className="text-3xl sm:text-4xl text-[#12112b]"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                {project.displayName}
              </h1>

              <p className="text-base text-[#2c2748] leading-relaxed">
                {project.presentation.overview ??
                  project.description ??
                  "Detailed overview not yet documented in this repository's README."}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {project.presentation.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-xs bg-[#f4ead5] border-2 border-[#12112b] px-2.5 py-1 font-semibold"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </Win95Window>

          {/* Problem / Solution / Highlights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Win95Window title="01 // PROBLEM STATEMENT" accent="orange">
              <p className="text-sm sm:text-base leading-relaxed text-[#1c1a3d]">
                {project.presentation.problemStatement ??
                  "Not explicitly specified in repository README. Refer to the repository overview and source files for full context."}
              </p>
            </Win95Window>

            <Win95Window title="02 // SOLUTION & WORKFLOW" accent="teal">
              <p className="text-sm sm:text-base leading-relaxed text-[#1c1a3d]">
                {project.presentation.solution ??
                  project.presentation.overview ??
                  "Not explicitly specified in repository README."}
              </p>
            </Win95Window>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Win95Window title="03 // KEY FEATURES">
              {project.presentation.keyFeatures.length > 0 ? (
                <ul className="space-y-2 text-sm text-[#1c1a3d]">
                  {project.presentation.keyFeatures.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="text-[#d86210] font-bold">▸</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-mono text-xs text-[#4d3f72]">
                  No structured feature list documented in README.
                </p>
              )}
            </Win95Window>

            <Win95Window title="04 // TECHNICAL HIGHLIGHTS & CHALLENGES">
              <div className="space-y-4">
                {project.presentation.technicalHighlights.length > 0 ? (
                  <ul className="space-y-2 text-sm text-[#1c1a3d]">
                    {project.presentation.technicalHighlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#25857f] font-bold">◆</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-mono text-xs text-[#4d3f72]">
                    No additional architecture notes documented in README.
                  </p>
                )}

                {project.presentation.challengesAndSolutions.length > 0 ? (
                  <div className="pt-3 border-t border-[#12112b]/20">
                    <h3 className="font-mono text-xs font-bold uppercase text-[#d86210] mb-2">
                      Challenges &amp; Learnings
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[#1c1a3d]">
                      {project.presentation.challengesAndSolutions.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </Win95Window>
          </div>

          {/* Language Distribution */}
          {totalBytes > 0 ? (
            <Win95Window title="05 // REPOSITORY LANGUAGE EVIDENCE">
              <div className="flex flex-wrap gap-3 font-mono text-xs">
                {Object.entries(project.languages).map(([lang, bytes]) => {
                  const pct = ((bytes / totalBytes) * 100).toFixed(1);
                  return (
                    <span
                      key={lang}
                      className="border-2 border-[#12112b] bg-[#ffffff] px-3 py-1.5"
                    >
                      <strong>{lang}</strong>: {pct}%
                    </span>
                  );
                })}
              </div>
            </Win95Window>
          ) : null}

          {/* Screenshots */}
          {project.screenshots.length > 0 ? (
            <Win95Window title="06 // PROJECT SCREENSHOTS">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.screenshots.map((src, idx) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src}
                    src={src}
                    alt={`${project.displayName} preview ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-auto border-2 border-[#12112b]"
                  />
                ))}
              </div>
            </Win95Window>
          ) : null}

          {/* Full Rendered README */}
          {project.readmeHtml ? (
            <Win95Window title="README.MD // SOURCE DOCUMENTATION">
              <div
                className="prose-retro"
                dangerouslySetInnerHTML={{ __html: project.readmeHtml }}
              />
            </Win95Window>
          ) : (
            <Win95Window title="README.MD // UNAVAILABLE">
              <p className="font-mono text-sm text-[#4d3f72]">
                This repository currently does not contain a README.md file. Add
                a README.md on GitHub and it will automatically populate here.
              </p>
            </Win95Window>
          )}
        </div>
      </main>

      <RetroFooter profile={data.profile} syncStatus={data.syncStatus} />
    </div>
  );
}
