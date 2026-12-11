import Link from "next/link";
import { ArrowRight, BookOpen, FlaskConical, Lightbulb } from "lucide-react";
import { Win95Window } from "@/components/retro/Win95Window";
import type { ContentArticle } from "@/lib/types";

interface ContentSectionsProps {
  articles: ContentArticle[];
  contentRepoSlug: string | null;
}

function ArticleCard({ article }: { article: ContentArticle }) {
  return (
    <Win95Window
      title={`${article.contentType} // ${article.publishedAt}`}
      accent={
        article.contentType === "Problem Solving" ||
        article.contentType === "Case Study"
          ? "orange"
          : article.contentType === "Test Case"
            ? "teal"
            : "purple"
      }
    >
      <div className="flex flex-col justify-between h-full gap-4">
        <div className="space-y-2">
          <Link href={`/articles/${article.slug}`} className="block group">
            <h3 className="font-mono text-base font-bold text-[#12112b] group-hover:text-[#d86210] leading-snug">
              {article.title}
            </h3>
          </Link>
          <p className="text-sm text-[#2c2748] leading-relaxed">
            {article.description}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#12112b]/15">
          <div className="flex flex-wrap gap-1.5">
            {article.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="font-mono text-[10px] bg-[#f4ead5] border border-[#12112b] px-1.5 py-0.5"
              >
                #{tag}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-[#4d3f72]">
              {article.readingTimeMinutes} min read
            </span>
            <Link
              href={`/articles/${article.slug}`}
              className="font-bold text-[#25857f] hover:text-[#d86210] inline-flex items-center gap-1"
            >
              Read Full <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </Win95Window>
  );
}

export function ContentSections({
  articles,
  contentRepoSlug,
}: ContentSectionsProps) {
  const problemSolving = articles.filter(
    (a) => a.contentType === "Problem Solving" || a.contentType === "Case Study"
  );
  const blogsAndGuides = articles.filter(
    (a) => a.contentType === "Blog" || a.contentType === "Technical Guide"
  );
  const testCases = articles.filter((a) => a.contentType === "Test Case");

  return (
    <>
      {/* Section 5: Problem Solving */}
      <section
        id="problem-solving"
        className="bg-retro-grid text-[#f4ead5] py-14 border-b-4 border-[#12112b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#f47a20] flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                04 // PROBLEM SOLVING &amp; ENGINEERING CHALLENGES
              </p>
              <h2
                className="text-3xl sm:text-4xl mt-1 text-[#f4ead5]"
                style={{ fontFamily: "var(--font-pixel)" }}
              >
                COMPLEX PROBLEMS → SIMPLE SYSTEMS
              </h2>
            </div>
            <Link
              href="/articles?type=Problem+Solving"
              className="retro-btn bg-[#f47a20] text-[#12112b] px-4 py-2.5 text-xs w-fit"
            >
              All Problem Solving <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {problemSolving.length === 0 ? (
            <div className="border-2 border-[#3ec9b8] bg-[#161536] p-6 font-mono text-sm">
              No published Problem Solving articles found yet. Push a Markdown
              file with `contentType: &quot;Problem Solving&quot;` to your content
              repository.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[#12112b]">
              {problemSolving.slice(0, 4).map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 6 & 7: Technical Blogs + Test Cases */}
      <section
        id="articles"
        className="bg-[#f4ead5] text-[#12112b] py-14 border-b-4 border-[#12112b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Technical Blogs */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#25857f] flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  05 // TECHNICAL BLOGS &amp; GUIDES
                </p>
                <h2
                  className="text-3xl sm:text-4xl mt-1"
                  style={{ fontFamily: "var(--font-pixel)" }}
                >
                  NOTES &amp; ARCHITECTURE
                </h2>
              </div>
              <Link
                href="/articles"
                className="retro-btn bg-[#12112b] text-[#3ec9b8] px-4 py-2.5 text-xs w-fit"
              >
                All Knowledge Base <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {blogsAndGuides.length === 0 ? (
              <Win95Window title="BLOGS.LOG">
                <p className="font-mono text-sm">
                  No published blog posts yet.
                </p>
              </Win95Window>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {blogsAndGuides.slice(0, 4).map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            )}
          </div>

          {/* Test Cases & Engineering Practices */}
          <div id="test-cases" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#d86210] flex items-center gap-2">
                  <FlaskConical className="w-4 h-4" />
                  06 // TEST CASES &amp; QUALITY ENGINEERING
                </p>
                <h2
                  className="text-3xl sm:text-4xl mt-1"
                  style={{ fontFamily: "var(--font-pixel)" }}
                >
                  VERIFICATION &amp; EDGE CASES
                </h2>
              </div>
              <Link
                href="/articles?type=Test+Case"
                className="retro-btn bg-[#3ec9b8] text-[#12112b] px-4 py-2.5 text-xs w-fit"
              >
                View Test Cases <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {testCases.length === 0 ? (
              <Win95Window title="TESTS.LOG">
                <p className="font-mono text-sm">
                  No published test case documents yet.
                </p>
              </Win95Window>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {testCases.slice(0, 4).map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            )}

            <div className="border-2 border-[#12112b] bg-[#fdf7ea] p-4 font-mono text-xs text-[#4d3f72] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                Content Repository Mode:{" "}
                {contentRepoSlug ? (
                  <a
                    href={`https://github.com/${contentRepoSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#25857f] underline underline-offset-4 hover:text-[#d86210]"
                  >
                    GitHub ({contentRepoSlug}) ↗
                  </a>
                ) : (
                  <strong>Local Starter Markdown (/content)</strong>
                )}
              </span>
              <span>Drafts (`status: draft`) are strictly filtered out.</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
