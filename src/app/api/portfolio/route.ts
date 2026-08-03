import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const marketplace = searchParams.get("marketplace");
  const categoryId = searchParams.get("categoryId");
  const search = searchParams.get("search");

  const files = await prisma.portfolioFile.findMany({
    where: {
      ...(status ? { status: status as any } : {}),
      ...(marketplace ? { marketplace: marketplace as any } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(search
        ? { OR: [{ title: { contains: search } }, { filename: { contains: search } }] }
        : {}),
    },
    include: { category: true },
    orderBy: { uploadDate: "desc" },
    take: 500,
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

  return NextResponse.json(dto);
}

const CreateSchema = z.object({
  filename: z.string().min(1),
  title: z.string().min(1),
  marketplace: z.string(),
  categoryId: z.string().optional().nullable(),
  status: z.enum(["APPROVED", "PENDING", "REJECTED"]).default("PENDING"),
  coverUrl: z.string().default("https://picsum.photos/seed/new/400/300"),
  epsUrl: z.string().optional(),
  jpgUrl: z.string().optional(),
  pngUrl: z.string().optional(),
  keywordsText: z.string().default(""),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const user = await prisma.user.findFirst();
  if (!user) return NextResponse.json({ error: "No seed user found. Run db:seed." }, { status: 500 });

  const data = parsed.data;
  const keywordCount = data.keywordsText.split(",").map((k) => k.trim()).filter(Boolean).length;

  const file = await prisma.portfolioFile.create({
    data: {
      userId: user.id,
      filename: data.filename,
      title: data.title,
      marketplace: data.marketplace as any,
      categoryId: data.categoryId || null,
      status: data.status,
      coverUrl: data.coverUrl,
      epsUrl: data.epsUrl,
      jpgUrl: data.jpgUrl,
      pngUrl: data.pngUrl,
      keywordsText: data.keywordsText,
      keywordCount,
    },
  });

  return NextResponse.json(file, { status: 201 });
}
