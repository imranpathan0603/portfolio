import Link from "next/link";
import { ArrowUpRight, ExternalLink, Terminal } from "lucide-react";
import type { DiscoveredProject } from "@/lib/types";

interface ProjectCardProps {
  project: DiscoveredProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const screenshot = project.screenshots[0] ?? null;

  return (
    <article className="bg-[#ffffff] border-2 border-[#12112b] shadow-[4px_4px_0_#12112b] flex flex-col overflow-hidden group">
      {/* Retro Preview Thumbnail */}
      <Link
        href={`/projects/${project.slug}`}
        className="block relative h-40 bg-[#13122b] border-b-2 border-[#12112b] overflow-hidden"
      >
        {screenshot ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={screenshot}
            alt={`${project.displayName} screenshot`}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-retro-grid p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#3ec9b8]">
              <span>&gt; {project.name}</span>
              <span>{project.primaryLanguage ?? "CODE"}</span>
            </div>
            <div
              className="text-lg text-[#f47a20] leading-tight line-clamp-2"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              {project.displayName}
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#f4ead5]/80">
              <Terminal className="w-3.5 h-3.5 text-[#3ec9b8]" />
              <span>{project.category}</span>
            </div>
          </div>
        )}
        <span className="absolute top-2 left-2 font-mono text-[10px] font-bold uppercase bg-[#f5b942] text-[#12112b] border border-[#12112b] px-2 py-0.5">
          {project.category}
        </span>
      </Link>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <Link href={`/projects/${project.slug}`} className="block">
            <h3 className="font-mono text-base font-bold text-[#12112b] group-hover:text-[#d86210] transition-colors">
              {project.displayName}
            </h3>
          </Link>
          <p className="text-sm text-[#2c2748] line-clamp-3 leading-relaxed">
            {project.presentation.overview ??
              project.description ??
              "Repository documentation available on GitHub."}
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap gap-1.5">
            {project.presentation.techStack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="font-mono text-[10px] bg-[#f4ead5] border border-[#12112b] px-1.5 py-0.5 text-[#12112b]"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#12112b]/20 font-mono text-xs">
            <Link
              href={`/projects/${project.slug}`}
              className="font-bold text-[#25857f] hover:text-[#d86210] inline-flex items-center gap-1"
            >
              Case Study <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <div className="flex items-center gap-3">
              {project.liveDemoUrl ? (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#d86210] hover:underline inline-flex items-center gap-1 font-bold"
                >
                  Live <ExternalLink className="w-3 h-3" />
                </a>
              ) : null}
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#12112b] hover:underline"
              >
                Repo ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
