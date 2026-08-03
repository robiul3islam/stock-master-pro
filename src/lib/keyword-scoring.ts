import type { KeywordScoreRow, Opportunity } from "@/types";

/**
 * Final Score = (SearchVolume * 0.6) + (TrendGrowth * 0.3) - (Competition * 0.1)
 * Inputs are normalized 0-100 before applying weights.
 */
export function computeFinalScore(searchVolume: number, trendGrowth: number, competition: number) {
  return Number((searchVolume * 0.6 + trendGrowth * 0.3 - competition * 0.1).toFixed(2));
}

export function classifyOpportunity(finalScore: number, competition: number): Opportunity {
  if (finalScore >= 55 && competition < 60) return "HIGH";
  if (finalScore >= 30) return "MEDIUM";
  return "SATURATED";
}

export function buildKeywordScoreRow(
  keyword: string,
  searchVolume: number,
  trendGrowth: number,
  competition: number,
  commercialIntent: number
): KeywordScoreRow {
  const finalScore = computeFinalScore(searchVolume, trendGrowth, competition);
  return {
    keyword,
    searchVolume,
    trendGrowth,
    competition,
    commercialIntent,
    finalScore,
    opportunity: classifyOpportunity(finalScore, competition),
  };
}

export const OPPORTUNITY_COLORS: Record<Opportunity, string> = {
  HIGH: "var(--secondary)",
  MEDIUM: "var(--tertiary)",
  SATURATED: "var(--error)",
};
