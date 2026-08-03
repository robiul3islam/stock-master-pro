import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildMockPublicProfile } from "@/lib/competitor-intel";

export async function GET() {
  const competitors = await prisma.competitor.findMany({
    include: { snapshots: { orderBy: { checkedAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  const dto = competitors.map((c: (typeof competitors)[number]) => {
    const snapshots = c.snapshots;
    const lastWeekAgo = snapshots.filter(
      (s: (typeof snapshots)[number]) => s.checkedAt.getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000
    );
    const newThisWeek = lastWeekAgo.reduce((sum: number, s: (typeof snapshots)[number]) => sum + s.newUploads, 0);
    const first = snapshots[0]?.assetCount ?? c.assetCount;
    const growth = first ? Math.round(((c.assetCount - first) / first) * 1000) / 10 : 0;

    return {
      id: c.id,
      contributorId: c.contributorId,
      name: c.name,
      marketplace: c.marketplace,
      profileUrl: c.profileUrl,
      coverUrl: c.coverUrl,
      mainNiche: c.mainNiche,
      designStyle: c.designStyle,
      assetCount: c.assetCount,
      watchlisted: c.watchlisted,
      lastCheckedAt: c.lastCheckedAt.toISOString(),
      newThisWeek,
      growth,
      trend: snapshots.map((s: (typeof snapshots)[number]) => ({ date: s.checkedAt.toISOString(), assets: s.assetCount })),
    };
  });

  return NextResponse.json(dto);
}

export async function POST(req: NextRequest) {
  const { url } = await req.json();
  if (!url) return NextResponse.json({ error: "url is required" }, { status: 400 });

  const user = await prisma.user.findFirst();
  if (!user) return NextResponse.json({ error: "No seed user found." }, { status: 500 });

  const profile = buildMockPublicProfile(url);

  const competitor = await prisma.competitor.create({
    data: {
      userId: user.id,
      contributorId: profile.contributorId,
      name: profile.contributorName,
      marketplace: (profile.marketplace as any) || "ADOBE_STOCK",
      profileUrl: url,
      coverUrl: profile.coverUrl,
      mainNiche: profile.mainNiche,
      designStyle: profile.designStyle,
      assetCount: profile.assetCount,
      snapshots: { create: { assetCount: profile.assetCount, newUploads: 0 } },
    },
  });

  return NextResponse.json({ competitor, profile }, { status: 201 });
}
