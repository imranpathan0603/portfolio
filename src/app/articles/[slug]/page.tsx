import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, ExternalLink } from "lucide-react";
import { RetroFooter } from "@/components/retro/RetroFooter";
import { RetroNavbar } from "@/components/retro/RetroNavbar";
import { Win95Window } from "@/components/retro/Win95Window";
import { getPortfolioData } from "@/lib/portfolio/service";

export const revalidate = 300;

export async function generateStaticParams() {
  const data = await getPortfolioData();
  return data.articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPortfolioData();
  const article = data.articles.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  return {
    title: article.title,
    description: article.description,
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPortfolioData();
  const article = data.articles.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <RetroNavbar
        githubUrl={data.profile.githubUrl}
        resumeUrl={data.profile.resumeUrl}
      />

      <main id="main-content" className="flex-1 bg-[#f4ead5] py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/articles"
              className="retro-btn bg-[#fdf7ea] text-[#12112b] px-3.5 py-2 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Articles
            </Link>
            {article.sourceUrl ? (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="retro-btn bg-[#3ec9b8] text-[#12112b] px-3.5 py-2 text-xs"
              >
                Source on GitHub <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : null}
          </div>

          <Win95Window
            title={`${article.contentType} // ${article.category}`}
            accent={
              article.contentType === "Problem Solving"
                ? "orange"
                : article.contentType === "Test Case"
                  ? "teal"
                  : "purple"
            }
          >
            <article className="space-y-6">
              <header className="space-y-3 border-b-2 border-[#12112b] pb-5">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#4d3f72]">
                  <span className="bg-[#f5b942] text-[#12112b] border border-[#12112b] px-2 py-0.5 font-bold">
                    {article.contentType}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Published {article.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {article.readingTimeMinutes} min read
                  </span>
                </div>

                <h1
                  className="text-2xl sm:text-4xl text-[#12112b] leading-tight"
                  style={{ fontFamily: "var(--font-pixel)" }}
                >
                  {article.title}
                </h1>

                <p className="text-base text-[#2c2748] leading-relaxed">
                  {article.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-xs bg-[#f4ead5] border border-[#12112b] px-2 py-0.5"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </header>

              {article.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full h-auto border-2 border-[#12112b]"
                />
              ) : null}

              <div
                className="prose-retro"
                dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
              />
            </article>
          </Win95Window>
        </div>
      </main>

      <RetroFooter profile={data.profile} syncStatus={data.syncStatus} />
    </div>
  );
}
