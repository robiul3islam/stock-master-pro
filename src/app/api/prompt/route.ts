import { NextRequest, NextResponse } from "next/server";
import { generateAiPrompt } from "@/lib/metadata-generator";

export async function POST(req: NextRequest) {
  const { topic } = await req.json();
  if (!topic) return NextResponse.json({ error: "topic is required" }, { status: 400 });
  return NextResponse.json(generateAiPrompt(topic));
}
