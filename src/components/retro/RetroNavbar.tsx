"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { PixelPlanetIcon } from "@/components/retro/RetroIllustrations";

interface RetroNavbarProps {
  githubUrl: string;
  resumeUrl: string;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
  { href: "/articles", label: "Articles" },
  { href: "/#contact", label: "Contact" },
];

export function RetroNavbar({ githubUrl, resumeUrl }: RetroNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#3ec9b8]/50 bg-[#13122b]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3ec9b8]"
        >
          <PixelPlanetIcon className="w-9 h-9 transition-transform group-hover:scale-105" />
          <div className="leading-tight font-mono">
            <div className="text-[#f4ead5] font-bold tracking-widest text-sm">
              IMRAN.DEV
            </div>
            <div className="text-[#3ec9b8] text-[10px] tracking-[0.2em]">
              PORTFOLIO v1.0
            </div>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                  ? false
                  : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-mono text-xs uppercase tracking-widest py-1 border-b-2 transition-colors ${
                  active
                    ? "text-[#f47a20] border-[#f47a20] font-bold"
                    : "text-[#f4ead5]/90 border-transparent hover:text-[#3ec9b8] hover:border-[#3ec9b8]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="retro-btn-light bg-[#13122b] text-[#3ec9b8] px-3.5 py-1.5 text-xs hover:bg-[#3ec9b8] hover:text-[#13122b]"
          >
            Resume ↗
          </a>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="retro-btn bg-[#f47a20] text-[#13122b] px-3.5 py-1.5 text-xs hover:bg-[#ff9442]"
          >
            GitHub ↗
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className="md:hidden retro-btn-light bg-[#1c1a3d] text-[#f4ead5] p-2"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open ? (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t-2 border-[#3ec9b8]/40 bg-[#13122b] px-4 py-4 space-y-2"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block font-mono text-sm uppercase tracking-wider text-[#f4ead5] hover:text-[#f47a20] py-2 border-b border-[#2c295c]"
            >
              &gt; {item.label}
            </Link>
          ))}
          <div className="flex gap-3 pt-2">
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn-light bg-[#13122b] text-[#3ec9b8] px-3 py-2 text-xs flex-1"
            >
              Resume ↗
            </a>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn bg-[#f47a20] text-[#13122b] px-3 py-2 text-xs flex-1"
            >
              GitHub ↗
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
