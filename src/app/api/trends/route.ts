import { NextResponse } from "next/server";
import {
  getHotNicheCards,
  getSevenDayTrendTable,
  getThirtyDayTrendTable,
  getLowCompetitionKeywords,
  SEASONAL_GROUPS,
  TREND_SOURCES,
} from "@/lib/mock-trends";

export async function GET() {
  return NextResponse.json({
    hotNiches: getHotNicheCards(),
    sevenDay: getSevenDayTrendTable(),
    thirtyDay: getThirtyDayTrendTable(),
    lowCompetition: getLowCompetitionKeywords(),
    seasonalGroups: SEASONAL_GROUPS,
    sources: TREND_SOURCES,
  });
}
