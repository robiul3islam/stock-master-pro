import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { competitorId } = await req.json();
  const competitor = await prisma.competitor.findUnique({ where: { id: competitorId } });
  if (!competitor) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Simulate a fresh public-page check: small realistic increment.
  const delta = Math.round(1 + Math.random() * 15);
  const newAssetCount = competitor.assetCount + delta;

  const [updated] = await Promise.all([
    prisma.competitor.update({
      where: { id: competitorId },
      data: { assetCount: newAssetCount, lastCheckedAt: new Date() },
    }),
    prisma.competitorSnapshot.create({
      data: { competitorId, assetCount: newAssetCount, newUploads: delta },
    }),
  ]);

  return NextResponse.json(updated);
}
