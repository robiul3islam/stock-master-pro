import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseImportCsv, CsvFormat } from "@/lib/csv";

export async function POST(req: NextRequest) {
  const { format, csvText } = (await req.json()) as { format: CsvFormat; csvText: string };
  const rows = parseImportCsv(csvText, format);

  const user = await prisma.user.findFirst();
  if (!user) return NextResponse.json({ error: "No seed user found." }, { status: 500 });

  let created = 0;
  for (const row of rows) {
    if (!row.filename) continue;
    const keywordCount = row.keywords.split(",").map((k) => k.trim()).filter(Boolean).length;
    await prisma.portfolioFile.create({
      data: {
        userId: user.id,
        filename: row.filename,
        title: row.title || row.filename,
        marketplace:
          format === "adobe"
            ? "ADOBE_STOCK"
            : format === "freepik"
            ? "FREEPIK"
            : format === "vecteezy"
            ? "VECTEEZY"
            : "SHUTTERSTOCK",
        coverUrl: `https://picsum.photos/seed/${encodeURIComponent(row.filename)}/400/300`,
        keywordsText: row.keywords,
        keywordCount,
        status: "PENDING",
      },
    });
    created++;
  }

  return NextResponse.json({ imported: created });
}
