import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildExportCsv, CsvFormat } from "@/lib/csv";

export async function POST(req: NextRequest) {
  const { format, fileIds } = (await req.json()) as { format: CsvFormat; fileIds?: string[] };

  const files = await prisma.portfolioFile.findMany({
    where: fileIds && fileIds.length ? { id: { in: fileIds } } : {},
    include: { category: true },
    orderBy: { uploadDate: "desc" },
  });

  const dto = files.map((f: (typeof files)[number]) => ({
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
  }));

  const csv = buildExportCsv(format, dto as any);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${format}-export.csv"`,
    },
  });
}
