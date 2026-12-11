import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FolderGit2,
  Home,
  Mail,
  Terminal,
  User,
} from "lucide-react";
import { RetroComputerIllustration } from "@/components/retro/RetroIllustrations";
import type { PortfolioProfile } from "@/lib/types";

interface HeroSectionProps {
  profile: PortfolioProfile;
  projectsCount: number;
  latestRepoName?: string;
  primaryTechs: string[];
}

export function HeroSection({
  profile,
  projectsCount,
  latestRepoName,
  primaryTechs,
}: HeroSectionProps) {
  return (
    <section className="bg-retro-grid text-[#f4ead5] border-b-4 border-[#12112b] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 border-2 border-[#3ec9b8] bg-[#1c1a3d] px-3 py-1 font-mono text-xs text-[#3ec9b8]">
              <Terminal className="w-3.5 h-3.5" />
              <span>SOFTWARE DEVELOPER • FULL STACK • ZOHO &amp; AI</span>
            </div>

            <div>
              <h1
                className="text-5xl sm:text-6xl xl:text-7xl leading-[0.95] tracking-tight uppercase"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                <span className="block pixel-text-orange">IMRAN</span>
                <span className="block pixel-text-teal mt-1">PATHAN</span>
              </h1>
              <p className="mt-4 font-mono text-sm sm:text-base text-[#f5b942] font-semibold leading-snug">
                {profile.tagline}
              </p>
            </div>

            <p className="text-base sm:text-lg text-[#f4ead5]/90 leading-relaxed max-w-xl">
              {profile.shortIntro}
            </p>

            {/* Primary Tech Chips */}
            <div className="flex flex-wrap gap-2" aria-label="Primary technologies">
              {primaryTechs.slice(0, 6).map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-xs px-2.5 py-1 bg-[#1c1a3d] border border-[#f4ead5]/35 text-[#f4ead5]"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/projects"
                className="retro-btn bg-[#3ec9b8] text-[#12112b] px-5 py-3 text-xs sm:text-sm hover:bg-[#5ce0d0]"
              >
                Explore Projects
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#contact"
                className="retro-btn-light bg-[#13122b] text-[#f4ead5] px-5 py-3 text-xs sm:text-sm hover:border-[#f47a20] hover:text-[#f47a20]"
              >
                Contact Me
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[#3ec9b8] underline underline-offset-4 hover:text-[#f47a20] px-2 py-2"
              >
                GitHub ↗
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[#f4ead5]/90 underline underline-offset-4 hover:text-[#f47a20] px-2 py-2"
              >
                LinkedIn ↗
              </a>
              <a
                href={profile.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[#f4ead5]/90 underline underline-offset-4 hover:text-[#f47a20] px-2 py-2"
              >
                Instagram ↗
              </a>
            </div>
          </div>

          {/* Right Retro Monitor Illustration */}
          <div className="lg:col-span-5">
            <RetroComputerIllustration
              reposCount={projectsCount}
              latestRepo={latestRepoName}
            />
          </div>

          {/* Far-Right Desktop Icon Rail matching reference */}
          <aside
            aria-label="Quick section jump"
            className="hidden lg:flex lg:col-span-1 flex-col items-center gap-5 font-mono text-[10px] tracking-wider"
          >
            <Link
              href="/"
              className="flex flex-col items-center gap-1.5 text-[#f4ead5]/85 hover:text-[#f47a20] group"
            >
              <span className="w-10 h-10 bg-[#1c1a3d] border-2 border-[#f4ead5]/40 group-hover:border-[#f47a20] flex items-center justify-center shadow-[3px_3px_0_#090817]">
                <Home className="w-4 h-4 text-[#f5b942]" />
              </span>
              <span>HOME</span>
            </Link>
            <a
              href="#about"
              className="flex flex-col items-center gap-1.5 text-[#f4ead5]/85 hover:text-[#f47a20] group"
            >
              <span className="w-10 h-10 bg-[#1c1a3d] border-2 border-[#f4ead5]/40 group-hover:border-[#f47a20] flex items-center justify-center shadow-[3px_3px_0_#090817]">
                <User className="w-4 h-4 text-[#3ec9b8]" />
              </span>
              <span>ABOUT</span>
            </a>
            <Link
              href="/projects"
              className="flex flex-col items-center gap-1.5 text-[#f4ead5]/85 hover:text-[#f47a20] group"
            >
              <span className="w-10 h-10 bg-[#1c1a3d] border-2 border-[#f4ead5]/40 group-hover:border-[#f47a20] flex items-center justify-center shadow-[3px_3px_0_#090817]">
                <FolderGit2 className="w-4 h-4 text-[#f47a20]" />
              </span>
              <span>WORK</span>
            </Link>
            <Link
              href="/articles"
              className="flex flex-col items-center gap-1.5 text-[#f4ead5]/85 hover:text-[#f47a20] group"
            >
              <span className="w-10 h-10 bg-[#1c1a3d] border-2 border-[#f4ead5]/40 group-hover:border-[#f47a20] flex items-center justify-center shadow-[3px_3px_0_#090817]">
                <BookOpen className="w-4 h-4 text-[#3ec9b8]" />
              </span>
              <span>BLOGS</span>
            </Link>
            <a
              href="#contact"
              className="flex flex-col items-center gap-1.5 text-[#f4ead5]/85 hover:text-[#f47a20] group"
            >
              <span className="w-10 h-10 bg-[#1c1a3d] border-2 border-[#f4ead5]/40 group-hover:border-[#f47a20] flex items-center justify-center shadow-[3px_3px_0_#090817]">
                <Mail className="w-4 h-4 text-[#f5b942]" />
              </span>
              <span>MAIL</span>
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
