import { NextResponse } from "next/server";
import { getKeywordRankingTable } from "@/lib/mock-trends";

export async function GET() {
  return NextResponse.json(getKeywordRankingTable());
}
