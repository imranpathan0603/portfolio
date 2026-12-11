"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import type { DiscoveredProject, ProjectCategory } from "@/lib/types";

interface ProjectsFilterClientProps {
  projects: DiscoveredProject[];
  categories: { name: ProjectCategory; count: number }[];
}

export function ProjectsFilterClient({
  projects,
  categories,
}: ProjectsFilterClientProps) {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") || "ALL";
  const [selectedCategory, setSelectedCategory] = useState<string>(urlCategory);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setSelectedCategory(urlCategory);
  }, [urlCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      const catMatch =
        selectedCategory === "ALL" || project.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const hay = `${project.name} ${project.displayName} ${project.description ?? ""} ${project.presentation.techStack.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [projects, selectedCategory, query]);

  return (
    <div className="space-y-6">
      <div className="bg-[#fdf7ea] border-2 border-[#12112b] shadow-[4px_4px_0_#12112b] p-4 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#4d3f72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by repository name, tech stack, or problem domain..."
            aria-label="Filter repositories"
            className="w-full pl-9 pr-4 py-2.5 bg-[#ffffff] border-2 border-[#12112b] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#f47a20]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            className={`font-mono text-xs px-3 py-1.5 border-2 border-[#12112b] cursor-pointer ${
              selectedCategory === "ALL"
                ? "bg-[#f47a20] text-[#12112b] font-bold"
                : "bg-[#f4ead5] text-[#12112b] hover:bg-[#3ec9b8]"
            }`}
          >
            All ({projects.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`font-mono text-xs px-3 py-1.5 border-2 border-[#12112b] cursor-pointer ${
                selectedCategory === cat.name
                  ? "bg-[#f47a20] text-[#12112b] font-bold"
                  : "bg-[#f4ead5] text-[#12112b] hover:bg-[#3ec9b8]"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="retro-window p-8 text-center font-mono text-sm">
          No repositories match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
