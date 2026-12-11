"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import {
  PixelMascotCard,
  PixelPlanetIcon,
} from "@/components/retro/RetroIllustrations";
import type { PortfolioProfile, SyncStatus } from "@/lib/types";

interface RetroFooterProps {
  profile: PortfolioProfile;
  syncStatus: SyncStatus;
}

export function RetroFooter({ profile, syncStatus }: RetroFooterProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }

  return (
    <footer id="contact" className="bg-retro-grid text-[#f4ead5] border-t-4 border-[#f47a20]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Build something + email pill */}
          <div className="space-y-3">
            <h2
              className="text-lg text-[#f47a20] uppercase tracking-wider"
              style={{ fontFamily: "var(--font-pixel)" }}
            >
              Let&apos;s Build Something Real
            </h2>
            <p className="text-sm text-[#f4ead5]/85 leading-relaxed">
              Open to Full Stack Java/Node.js, Zoho Ecosystem Engineering, and AI
              Automation roles or consulting.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`mailto:${profile.email}`}
                className="retro-btn bg-[#fdf7ea] text-[#12112b] px-3 py-2 text-xs"
              >
                <Mail className="w-3.5 h-3.5" />
                {profile.email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="retro-btn-light bg-[#1c1a3d] text-[#3ec9b8] px-2.5 py-2 text-xs"
                title="Copy email address"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Column 2: Links + Planet */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#3ec9b8]">
              Find Me Online
            </h3>
            <div className="flex items-center gap-4">
              <ul className="space-y-1.5 font-mono text-xs">
                <li>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#f47a20] underline underline-offset-4"
                  >
                    • GITHUB ({profile.handle})
                  </a>
                </li>
                <li>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#f47a20] underline underline-offset-4"
                  >
                    • LINKEDIN
                  </a>
                </li>
                <li>
                  <a
                    href={profile.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#f47a20] underline underline-offset-4"
                  >
                    • INSTAGRAM ({profile.instagramHandle})
                  </a>
                </li>
                <li>
                  <a
                    href={profile.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#f47a20] underline underline-offset-4"
                  >
                    • LEETCODE
                  </a>
                </li>
                <li>
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#f47a20] underline underline-offset-4"
                  >
                    • RESUME PDF
                  </a>
                </li>
              </ul>
              <PixelPlanetIcon className="w-14 h-14 shrink-0 hidden sm:block" />
            </div>
          </div>

          {/* Column 3: GitHub CMS Sync Status */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#3ec9b8]">
              GitHub CMS Telemetry
            </h3>
            <div className="border-2 border-[#3ec9b8] bg-[#161536] p-3 font-mono text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[#f4ead5]/70">MODE:</span>
                <span className="text-[#3ec9b8] font-bold uppercase">
                  {syncStatus.mode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#f4ead5]/70">CONTENT:</span>
                <span className="text-[#f47a20] font-bold uppercase">
                  {syncStatus.contentSource === "github-content-repo"
                    ? "REMOTE REPO"
                    : "LOCAL STARTER"}
                </span>
              </div>
              <div className="text-[11px] text-[#f4ead5]/65 pt-1 border-t border-[#2c295c]">
                Synced: {new Date(syncStatus.lastSyncedAt).toUTCString().slice(0, 25)}
              </div>
            </div>
          </div>

          {/* Column 4: Pixel Mascot */}
          <div className="flex flex-col justify-center">
            <PixelMascotCard />
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#2c295c] flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-[#f4ead5]/70">
          <p>
            © {new Date().getFullYear()} {profile.name.toUpperCase()} •{" "}
            {profile.location.toUpperCase()}
          </p>
          <p>DRIVEN BY GITHUB API &amp; MARKDOWN • RETRO WEB DESIGN</p>
        </div>
      </div>
    </footer>
  );
}
