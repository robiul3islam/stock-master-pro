import { NextRequest, NextResponse } from "next/server";
import { buildMockPublicProfile, analyzeSeoPatterns } from "@/lib/competitor-intel";

export async function POST(req: NextRequest) {
  const { url } = await req.json();
  if (!url) return NextResponse.json({ error: "url is required" }, { status: 400 });

  const profile = buildMockPublicProfile(url);
  const seo = analyzeSeoPatterns(profile.recentTitles.map((t) => t.title));

  return NextResponse.json({ profile, seo });
}
