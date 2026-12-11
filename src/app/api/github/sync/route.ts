import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getPortfolioConfig } from "@/config/portfolio";
import { getPortfolioData } from "@/lib/portfolio/service";

function verifySignature(
  payload: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) {
    return false;
  }
  const expected =
    "sha256=" +
    crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");

  const sigBuf = Buffer.from(signatureHeader);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function GET() {
  const data = await getPortfolioData();
  return NextResponse.json({
    ok: true,
    syncStatus: data.syncStatus,
    projectsCount: data.projects.length,
    articlesCount: data.articles.length,
    skillsCount: data.skills.length,
  });
}

export async function POST(req: NextRequest) {
  const cfg = getPortfolioConfig();
  const rawBody = await req.text();

  if (cfg.webhookSecret) {
    const signature = req.headers.get("x-hub-signature-256");
    if (!verifySignature(rawBody, signature, cfg.webhookSecret)) {
      return NextResponse.json(
        { ok: false, error: "Invalid GitHub webhook signature" },
        { status: 401 }
      );
    }
  }

  const event = req.headers.get("x-github-event") ?? "manual";
  const refreshed = await getPortfolioData({ forceRefresh: true });

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/articles");
  revalidatePath("/skills");

  return NextResponse.json({
    ok: true,
    event,
    syncStatus: refreshed.syncStatus,
    projectsCount: refreshed.projects.length,
    articlesCount: refreshed.articles.length,
    skillsCount: refreshed.skills.length,
  });
}
