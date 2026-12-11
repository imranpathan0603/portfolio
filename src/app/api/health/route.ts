import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/portfolio/service";

export async function GET() {
  const data = await getPortfolioData();
  return NextResponse.json({
    status: "ok",
    syncMode: data.syncStatus.mode,
    contentSource: data.syncStatus.contentSource,
    projectsDiscovered: data.projects.length,
    articlesPublished: data.articles.length,
    skillsDerived: data.skills.length,
    lastSyncedAt: data.syncStatus.lastSyncedAt,
  });
}
