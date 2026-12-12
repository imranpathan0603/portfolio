import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import type { ContentArticle, ContentType } from "@/lib/types";

type SanitizeSchema = NonNullable<Parameters<typeof rehypeSanitize>[0]>;

const SANITIZE_SCHEMA: SanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [...(defaultSchema.attributes?.code ?? []), "className"],
    span: [...(defaultSchema.attributes?.span ?? []), "className"],
    pre: [...(defaultSchema.attributes?.pre ?? []), "className"],
    a: [...(defaultSchema.attributes?.a ?? []), "target", "rel"],
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      "width",
      "height",
      "loading",
    ],
  },
};

export async function renderMarkdownToSafeHtml(
  markdown: string,
  options?: { baseRawUrl?: string }
): Promise<string> {
  if (!markdown.trim()) return "";

  let normalized = markdown;
  if (options?.baseRawUrl) {
    const base = options.baseRawUrl.replace(/\/$/, "");
    normalized = normalized.replace(
      /!\[([^\]]*)\]\((?!https?:\/\/|data:|#)([^)]+)\)/g,
      (_match, alt, relPath) => {
        const cleanRel = String(relPath).replace(/^\.?\//, "");
        return `![${alt}](${base}/${cleanRel})`;
      }
    );
  }

  const file = await remark()
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: false })
    .use(rehypeHighlight, { detect: true, ignoreMissing: true })
    .use(rehypeSanitize, SANITIZE_SCHEMA)
    .use(rehypeStringify)
    .process(normalized);

  return String(file);
}

const VALID_CONTENT_TYPES: Record<string, ContentType> = {
  blog: "Blog",
  "test case": "Test Case",
  "test-case": "Test Case",
  testcase: "Test Case",
  "problem solving": "Problem Solving",
  "problem-solving": "Problem Solving",
  "technical guide": "Technical Guide",
  "technical-guide": "Technical Guide",
  guide: "Technical Guide",
  "case study": "Case Study",
  "case-study": "Case Study",
};

export function normalizeContentType(raw?: unknown): ContentType {
  if (typeof raw !== "string") return "Blog";
  const key = raw.trim().toLowerCase();
  return VALID_CONTENT_TYPES[key] ?? "Blog";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function estimateReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export async function parseContentMarkdown(
  rawMarkdown: string,
  meta: {
    sourcePath: string;
    source: "github" | "local-starter";
    sourceUrl: string | null;
  }
): Promise<ContentArticle | null> {
  const parsed = matter(rawMarkdown);
  const data = parsed.data as Record<string, unknown>;

  if (
    !parsed.content.trim() &&
    !(typeof data.title === "string" && data.title.trim())
  ) {
    return null;
  }

  const rawStatus =
    typeof data.status === "string" ? data.status.trim().toLowerCase() : "published";
  if (rawStatus === "draft") {
    return null;
  }

  const filenameFallback =
    meta.sourcePath
      .split("/")
      .pop()
      ?.replace(/\.mdx?$/i, "") ?? "untitled";

  const title =
    typeof data.title === "string" && data.title.trim()
      ? data.title.trim()
      : filenameFallback.replace(/[-_]+/g, " ");

  const slug =
    typeof data.slug === "string" && data.slug.trim()
      ? slugify(data.slug)
      : slugify(filenameFallback);

  const description =
    typeof data.description === "string" && data.description.trim()
      ? data.description.trim()
      : parsed.content
          .replace(/^#+\s.*$/gm, "")
          .replace(/[`*_>\[\]]/g, "")
          .trim()
          .slice(0, 180);

  const tags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const publishedAt =
    typeof data.publishedAt === "string"
      ? data.publishedAt
      : typeof data.published_at === "string"
        ? data.published_at
        : typeof data.date === "string"
          ? data.date
          : new Date().toISOString().slice(0, 10);

  const updatedAt =
    typeof data.updatedAt === "string"
      ? data.updatedAt
      : typeof data.updated_at === "string"
        ? data.updated_at
        : publishedAt;

  const contentType = normalizeContentType(
    data.contentType ?? data.content_type ?? data.type
  );
  const category =
    typeof data.category === "string" && data.category.trim()
      ? data.category.trim()
      : contentType;

  const coverImage =
    typeof data.coverImage === "string" && data.coverImage.trim()
      ? data.coverImage.trim()
      : typeof data.cover_image === "string" && data.cover_image.trim()
        ? data.cover_image.trim()
        : null;

  const bodyHtml = await renderMarkdownToSafeHtml(parsed.content);

  return {
    slug,
    title,
    description,
    category,
    tags,
    publishedAt,
    updatedAt,
    coverImage,
    contentType,
    status: "published",
    readingTimeMinutes: estimateReadingTime(parsed.content),
    source: meta.source,
    sourcePath: meta.sourcePath,
    sourceUrl: meta.sourceUrl,
    bodyMarkdown: parsed.content,
    bodyHtml,
  };
}
