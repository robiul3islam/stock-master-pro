import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { format, subDays, subMonths } from "date-fns";

export async function GET() {
  const [earningsRecords, categories, files] = await Promise.all([
    prisma.earningsRecord.findMany({ orderBy: { date: "asc" } }),
    prisma.category.findMany({ include: { _count: { select: { files: true } } } }),
    prisma.portfolioFile.findMany({ select: { marketplace: true, earnings: true, downloadCount: true } }),
  ]);

  // Daily earnings — last 30 days
  const dailyMap = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    dailyMap.set(format(subDays(new Date(), i), "MMM d"), 0);
  }
  earningsRecords.forEach((r: (typeof earningsRecords)[number]) => {
    const key = format(r.date, "MMM d");
    if (dailyMap.has(key)) dailyMap.set(key, (dailyMap.get(key) || 0) + r.amount);
  });
  const daily = [...dailyMap.entries()].map(([date, earnings]) => ({ date, earnings: Math.round(earnings * 100) / 100 }));

  // Weekly comparison — last 8 weeks
  const weeklyMap = new Map<string, number>();
  for (let i = 7; i >= 0; i--) {
    weeklyMap.set(`Wk -${i}`, 0);
  }
  const now = new Date();
  earningsRecords.forEach((r: (typeof earningsRecords)[number]) => {
    const diffDays = Math.floor((now.getTime() - r.date.getTime()) / (1000 * 60 * 60 * 24));
    const weekIndex = Math.floor(diffDays / 7);
    if (weekIndex >= 0 && weekIndex <= 7) {
      const key = `Wk -${weekIndex}`;
      weeklyMap.set(key, (weeklyMap.get(key) || 0) + r.amount);
    }
  });
  const weekly = [...weeklyMap.entries()].reverse().map(([week, earnings]) => ({
    week,
    earnings: Math.round(earnings * 100) / 100,
  }));

  // Monthly comparison — last 12 months
  const monthlyMap = new Map<string, number>();
  for (let i = 11; i >= 0; i--) {
    monthlyMap.set(format(subMonths(new Date(), i), "MMM yy"), 0);
  }
  earningsRecords.forEach((r: (typeof earningsRecords)[number]) => {
    const key = format(r.date, "MMM yy");
    if (monthlyMap.has(key)) monthlyMap.set(key, (monthlyMap.get(key) || 0) + r.amount);
  });
  const monthly = [...monthlyMap.entries()].map(([month, earnings]) => ({
    month,
    earnings: Math.round(earnings * 100) / 100,
  }));

  // Marketplace comparison
  const marketplaceMap = new Map<string, { earnings: number; downloads: number }>();
  files.forEach((f: (typeof files)[number]) => {
    const cur = marketplaceMap.get(f.marketplace) || { earnings: 0, downloads: 0 };
    cur.earnings += f.earnings;
    cur.downloads += f.downloadCount;
    marketplaceMap.set(f.marketplace, cur);
  });
  const marketplace = [...marketplaceMap.entries()].map(([name, v]) => ({
    name,
    earnings: Math.round(v.earnings * 100) / 100,
    downloads: v.downloads,
  }));

  // Category distribution
  const categoryDistribution = categories.map((c: (typeof categories)[number]) => ({ name: c.name, value: c._count.files, color: c.color }));

  return NextResponse.json({ daily, weekly, monthly, marketplace, categoryDistribution });
}
