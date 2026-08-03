import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateMetadata } from "@/lib/metadata-generator";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { topic, style, marketplace, keywordCount, language, commercialUse, save } = body;

  const result = generateMetadata({
    topic,
    style: style || "Modern",
    marketplace,
    keywordCount: Math.min(Math.max(Number(keywordCount) || 49, 1), 49),
    language: language || "English",
    commercialUse: commercialUse !== false,
  });

  if (save) {
    const user = await prisma.user.findFirst();
    if (user) {
      await prisma.metadataTemplate.create({
        data: {
          userId: user.id,
          topic,
          style,
          marketplace,
          language: language || "English",
          commercialUse: commercialUse !== false,
          title: result.title,
          description: result.description,
          keywordsText: result.keywords.join(", "),
          category: result.adobeCategory,
          keywordScore: result.keywordScore,
        },
      });
    }
  }

  return NextResponse.json(result);
}

export async function GET() {
  const user = await prisma.user.findFirst();
  if (!user) return NextResponse.json([]);
  const templates = await prisma.metadataTemplate.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json(templates);
}
