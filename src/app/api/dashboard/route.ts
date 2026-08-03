import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { startOfDay, startOfWeek, startOfMonth, startOfYear } from "date-fns";
import type { DashboardStats, PortfolioFileDTO } from "@/types";

function toDTO(f: any): PortfolioFileDTO {
  return {
    id: f.id,
    filename: f.filename,
    title: f.title,
    marketplace: f.marketplace,
    categoryId: f.categoryId,
    categoryName: f.category?.name,
    status: f.status,
    coverUrl: f.coverUrl,
    epsUrl: f.epsUrl,
    jpgUrl: f.jpgUrl,
    pngUrl: f.pngUrl,
    keywordsText: f.keywordsText,
    keywordCount: f.keywordCount,
    downloadCount: f.downloadCount,
    earnings: f.earnings,
    uploadDate: f.uploadDate.toISOString(),
    lastDownloadDate: f.lastDownloadDate ? f.lastDownloadDate.toISOString() : null,
  };
}

export async function GET() {
  const now = new Date();
  const todayStart = startOfDay(now);
  const weekStart = startOfWeek(now);
  const monthStart = startOfMonth(now);
  const yearStart = startOfYear(now);

  const [
    totalFiles,
    approvedFiles,
    pendingFiles,
    rejectedFiles,
    totalCategories,
    activeKeywords,
    lastFile,
    allFiles,
    earningsAgg,
    yearEarningsAgg,
    monthEarningsAgg,
    weekEarningsAgg,
    todayEarningsAgg,
    totalDownloadsAgg,
    downloadsToday,
    downloadsWeek,
    downloadsMonth,
  ] = await Promise.all([
    prisma.portfolioFile.count(),
    prisma.portfolioFile.count({ where: { status: "APPROVED" } }),
    prisma.portfolioFile.count({ where: { status: "PENDING" } }),
    prisma.portfolioFile.count({ where: { status: "REJECTED" } }),
    prisma.category.count(),
    prisma.keyword.count(),
    prisma.portfolioFile.findFirst({ orderBy: { uploadDate: "desc" } }),
    prisma.portfolioFile.findMany({ include: { category: true }, orderBy: { downloadCount: "desc" } }),
    prisma.earningsRecord.aggregate({ _sum: { amount: true } }),
    prisma.earningsRecord.aggregate({ _sum: { amount: true }, where: { date: { gte: yearStart } } }),
    prisma.earningsRecord.aggregate({ _sum: { amount: true }, where: { date: { gte: monthStart } } }),
    prisma.earningsRecord.aggregate({ _sum: { amount: true }, where: { date: { gte: weekStart } } }),
    prisma.earningsRecord.aggregate({ _sum: { amount: true }, where: { date: { gte: todayStart } } }),
    prisma.downloadRecord.aggregate({ _sum: { count: true } }),
    prisma.downloadRecord.aggregate({ _sum: { count: true }, where: { date: { gte: todayStart } } }),
    prisma.downloadRecord.aggregate({ _sum: { count: true }, where: { date: { gte: weekStart } } }),
    prisma.downloadRecord.aggregate({ _sum: { count: true }, where: { date: { gte: monthStart } } }),
  ]);

  const stats: DashboardStats = {
    totalFiles,
    approvedFiles,
    pendingFiles,
    rejectedFiles,
    approvalRate: totalFiles ? Math.round((approvedFiles / totalFiles) * 1000) / 10 : 0,
    totalCategories,
    activeKeywords,
    lastUploadDate: lastFile ? lastFile.uploadDate.toISOString() : null,
    lifetimeEarnings: earningsAgg._sum.amount || 0,
    yearEarnings: yearEarningsAgg._sum.amount || 0,
    monthEarnings: monthEarningsAgg._sum.amount || 0,
    weekEarnings: weekEarningsAgg._sum.amount || 0,
    todayEarnings: todayEarningsAgg._sum.amount || 0,
    totalDownloads: totalDownloadsAgg._sum.count || 0,
    downloadsToday: downloadsToday._sum.count || 0,
    downloadsWeek: downloadsWeek._sum.count || 0,
    downloadsMonth: downloadsMonth._sum.count || 0,
    mostDownloadedFile: allFiles.length ? toDTO(allFiles[0]) : null,
    leastDownloadedFile: allFiles.length ? toDTO(allFiles[allFiles.length - 1]) : null,
  };

  return NextResponse.json(stats);
}
