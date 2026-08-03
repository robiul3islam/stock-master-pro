import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { format, subMonths } from "date-fns";
import { getKeywordRankingTable } from "@/lib/mock-trends";

export async function GET() {
  const [files, earnings, competitors] = await Promise.all([
    prisma.portfolioFile.findMany({ include: { category: true } }),
    prisma.earningsRecord.findMany(),
    prisma.competitor.findMany(),
  ]);

  // Monthly performance report
  const monthlyMap = new Map<string, { earnings: number; downloads: number }>();
  for (let i = 11; i >= 0; i--) {
    monthlyMap.set(format(subMonths(new Date(), i), "MMM yyyy"), { earnings: 0, downloads: 0 });
  }
  earnings.forEach((e: (typeof earnings)[number]) => {
    const key = format(e.date, "MMM yyyy");
    if (monthlyMap.has(key)) monthlyMap.get(key)!.earnings += e.amount;
  });
  const monthlyPerformance = [...monthlyMap.entries()].map(([month, v]) => ({ month, ...v }));

  // Top keyword report
  const topKeywords = getKeywordRankingTable().slice(0, 15);

  // Top earning category report
  const categoryEarnings = new Map<string, number>();
  files.forEach((f: (typeof files)[number]) => {
    const name = f.category?.name || "Uncategorized";
    categoryEarnings.set(name, (categoryEarnings.get(name) || 0) + f.earnings);
  });
  const topEarningCategories = [...categoryEarnings.entries()]
    .map(([category, earnings]) => ({ category, earnings: Math.round(earnings * 100) / 100 }))
    .sort((a, b) => b.earnings - a.earnings);

  // Competitor comparison report
  const competitorComparison = competitors.map((c: (typeof competitors)[number]) => ({
    name: c.name,
    marketplace: c.marketplace,
    assetCount: c.assetCount,
    mainNiche: c.mainNiche,
  }));

  return NextResponse.json({
    monthlyPerformance,
    topKeywords,
    topEarningCategories,
    competitorComparison,
    generatedAt: new Date().toISOString(),
  });
}
