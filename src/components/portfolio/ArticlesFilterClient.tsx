"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Win95Window } from "@/components/retro/Win95Window";
import type { ContentArticle } from "@/lib/types";

interface ArticlesFilterClientProps {
  articles: ContentArticle[];
}

const CONTENT_TYPES = [
  "ALL",
  "Problem Solving",
  "Blog",
  "Test Case",
  "Technical Guide",
  "Case Study",
];

export function ArticlesFilterClient({ articles }: ArticlesFilterClientProps) {
  const searchParams = useSearchParams();
  const urlType = searchParams.get("type") || "ALL";
  const [selectedType, setSelectedType] = useState(urlType);

  useEffect(() => {
    setSelectedType(urlType);
  }, [urlType]);

  const filtered = useMemo(() => {
    if (selectedType === "ALL") return articles;
    return articles.filter((a) => a.contentType === selectedType);
  }, [articles, selectedType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 bg-[#fdf7ea] border-2 border-[#12112b] shadow-[4px_4px_0_#12112b] p-4">
        {CONTENT_TYPES.map((type) => {
          const count =
            type === "ALL"
              ? articles.length
              : articles.filter((a) => a.contentType === type).length;
          return (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`font-mono text-xs px-3 py-1.5 border-2 border-[#12112b] cursor-pointer ${
                selectedType === type
                  ? "bg-[#3ec9b8] text-[#12112b] font-bold"
                  : "bg-[#f4ead5] text-[#12112b] hover:bg-[#f47a20]"
              }`}
            >
              {type} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <Win95Window title="ARTICLES.LOG">
          <p className="font-mono text-sm">
            No published Markdown entries in this category yet.
          </p>
        </Win95Window>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((article) => (
            <Win95Window
              key={article.slug}
              title={`${article.contentType} // ${article.publishedAt}`}
              accent={
                article.contentType === "Problem Solving"
                  ? "orange"
                  : article.contentType === "Test Case"
                    ? "teal"
                    : "purple"
              }
            >
              <div className="space-y-3">
                <Link href={`/articles/${article.slug}`} className="block group">
                  <h2 className="font-mono text-lg font-bold group-hover:text-[#d86210]">
                    {article.title}
                  </h2>
                </Link>
                <p className="text-sm text-[#2c2748]">{article.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[10px] bg-[#f4ead5] border border-[#12112b] px-1.5 py-0.5"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="pt-2 flex items-center justify-between font-mono text-xs border-t border-[#12112b]/15">
                  <span>{article.readingTimeMinutes} min read</span>
                  <Link
                    href={`/articles/${article.slug}`}
                    className="font-bold text-[#25857f] hover:text-[#d86210] inline-flex items-center gap-1"
                  >
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </Win95Window>
          ))}
        </div>
      )}
    </div>
  );
}
