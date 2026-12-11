import { Award, Compass, GraduationCap, Wrench } from "lucide-react";
import { Win95Window } from "@/components/retro/Win95Window";
import type { PortfolioProfile } from "@/lib/types";

interface AboutSectionProps {
  profile: PortfolioProfile;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="bg-[#f4ead5] text-[#12112b] py-14 border-b-4 border-[#12112b]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#d86210]">
              01 // ABOUT &amp; MINDSET
            </p>
            <h2
              className="text-3xl sm:text-4xl mt-1"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              HOW I ENGINEER SOLUTIONS
            </h2>
          </div>
          <span className="font-mono text-xs bg-[#12112b] text-[#f4ead5] px-3 py-1.5 w-fit">
            LOCATION: {profile.location}
          </span>
        </div>

        {/* 4 Win95 Pillar Cards matching reference row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Win95Window title="UNDERSTAND">
            <div className="space-y-3">
              <Compass className="w-9 h-9 text-[#d86210]" />
              <h3 className="font-mono text-sm font-bold uppercase">
                Business Context First
              </h3>
              <p className="text-sm leading-relaxed text-[#2c2748]">
                I map out the real workflow—like preventing PO over-ordering or
                automating sales PDFs—before choosing tools or schemas.
              </p>
            </div>
          </Win95Window>

          <Win95Window title="DEVELOP">
            <div className="space-y-3">
              <Wrench className="w-9 h-9 text-[#25857f]" />
              <h3 className="font-mono text-sm font-bold uppercase">
                Full Stack &amp; Zoho
              </h3>
              <p className="text-sm leading-relaxed text-[#2c2748]">
                Java/Spring Boot, Node.js/TypeScript, React/Next.js/Angular, and
                deep Zoho CRM, Books &amp; Catalyst custom extensions.
              </p>
            </div>
          </Win95Window>

          <Win95Window title="EDUCATION">
            <div className="space-y-3">
              <GraduationCap className="w-9 h-9 text-[#4d3f72]" />
              <h3 className="font-mono text-sm font-bold uppercase">
                CS Foundation
              </h3>
              {profile.education.map((edu) => (
                <div key={edu.degree} className="text-sm text-[#2c2748] space-y-1">
                  <p className="font-bold">{edu.degree}</p>
                  <p>{edu.institution}</p>
                  <p className="font-mono text-xs text-[#25857f] font-bold">
                    {edu.period} • {edu.score}
                  </p>
                </div>
              ))}
            </div>
          </Win95Window>

          <Win95Window title="CERTIFIED">
            <div className="space-y-3">
              <Award className="w-9 h-9 text-[#d86210]" />
              <h3 className="font-mono text-sm font-bold uppercase">
                Credentials
              </h3>
              <ul className="space-y-1.5 text-sm text-[#2c2748]">
                {profile.certifications.map((cert) => (
                  <li key={cert} className="flex items-start gap-2">
                    <span className="text-[#d86210] font-bold">▪</span>
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Win95Window>
        </div>

        {/* Detailed Authentic Bio + Engineering Principles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Win95Window
            title="PROFILE.TXT // BACKGROUND"
            className="lg:col-span-7"
            accent="teal"
          >
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              {profile.avatarUrl ? (
                <div className="shrink-0 w-full sm:w-44 bg-[#ffffff] border-2 border-[#12112b] shadow-[4px_4px_0_#12112b] p-2 space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.name} — ${profile.roleTitle}`}
                    className="w-full aspect-square object-cover border border-[#12112b]"
                  />
                  <div className="font-mono text-[10px] leading-tight text-center">
                    <div className="font-bold text-[#12112b] uppercase">
                      {profile.roleTitle}
                    </div>
                    <a
                      href={profile.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#d86210] hover:underline"
                    >
                      {profile.instagramHandle} ↗
                    </a>
                  </div>
                </div>
              ) : null}

              <div className="space-y-3 text-sm sm:text-base leading-relaxed text-[#1c1a3d]">
                {profile.aboutParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
                <div className="mt-4 pt-3 border-t-2 border-dashed border-[#12112b]/30 font-mono text-xs text-[#4d3f72]">
                  <strong>LinkedIn Sync Note:</strong> {profile.linkedinStatus.syncNote}
                </div>
              </div>
            </div>
          </Win95Window>

          <Win95Window
            title="PRINCIPLES.SYS"
            className="lg:col-span-5"
            accent="orange"
          >
            <ul className="space-y-2.5 text-sm text-[#1c1a3d]">
              {profile.engineeringPrinciples.map((principle, idx) => (
                <li
                  key={principle}
                  className="flex items-start gap-2.5 border-b border-[#12112b]/15 pb-2 last:border-b-0"
                >
                  <span className="font-mono text-xs font-bold bg-[#12112b] text-[#3ec9b8] px-1.5 py-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{principle}</span>
                </li>
              ))}
            </ul>
          </Win95Window>
        </div>
      </div>
    </section>
  );
}
