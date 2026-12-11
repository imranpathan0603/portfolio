import type { ReactNode } from "react";

interface Win95WindowProps {
  title: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  headerRight?: ReactNode;
  accent?: "purple" | "teal" | "orange";
}

const ACCENT_BG = {
  purple: "bg-[#4d3f72] text-[#f4ead5]",
  teal: "bg-[#25857f] text-[#fdf7ea]",
  orange: "bg-[#d86210] text-[#fdf7ea]",
};

export function Win95Window({
  title,
  children,
  className = "",
  bodyClassName = "p-5",
  headerRight,
  accent = "purple",
}: Win95WindowProps) {
  return (
    <div className={`retro-window flex flex-col ${className}`}>
      <div
        className={`flex items-center justify-between gap-3 px-3 py-2 border-b-2 border-[#12112b] font-mono text-xs font-bold uppercase tracking-wider ${ACCENT_BG[accent]}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-block w-2.5 h-2.5 bg-[#f47a20] border border-[#12112b] shrink-0" />
          <span className="truncate">{title}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {headerRight}
          <span
            aria-hidden="true"
            className="retro-bevel-btn w-4 h-4 inline-flex items-center justify-center text-[10px] leading-none font-bold"
          >
            _
          </span>
          <span
            aria-hidden="true"
            className="retro-bevel-btn w-4 h-4 inline-flex items-center justify-center text-[10px] leading-none font-bold"
          >
            □
          </span>
          <span
            aria-hidden="true"
            className="retro-bevel-btn w-4 h-4 inline-flex items-center justify-center text-[10px] leading-none font-bold"
          >
            ×
          </span>
        </div>
      </div>
      <div className={`flex-1 ${bodyClassName}`}>{children}</div>
    </div>
  );
}
