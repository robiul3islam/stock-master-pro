import type { TrendCard, SevenDayTrendRow, ThirtyDayTrendRow, KeywordScoreRow } from "@/types";
import { buildKeywordScoreRow } from "./keyword-scoring";

/**
 * Mock trend-intelligence architecture.
 * Each function here stands in for a real integration point:
 *  - fetchAdobeStockTrends()
 *  - fetchShutterstockTrends()
 *  - fetchFreepikTrendingTags()
 *  - fetchVecteezyTrendingSearches()
 *  - fetchGoogleTrends()
 * Swap the body of each with a real fetch() call to the provider's API
 * once credentials are available; the return shape is designed to stay stable.
 */

function seeded(seedStr: string) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = (h << 5) - h + seedStr.charCodeAt(i);
    h |= 0;
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (Math.abs(h) % 10000) / 10000;
  };
}

export const HOT_NICHES: { keyword: string; category: string }[] = [
  { keyword: "AI Background", category: "AI & Tech" },
  { keyword: "Ramadan Kareem Vector", category: "Islamic" },
  { keyword: "Eid Mubarak Background", category: "Islamic" },
  { keyword: "Football Tournament Poster", category: "Sports" },
  { keyword: "Black Friday Sale Badge", category: "Shopping" },
  { keyword: "New Year 2027 Design", category: "Shopping" },
  { keyword: "Watercolor Floral Border", category: "Nature" },
  { keyword: "Business Presentation Background", category: "Business" },
];

export const SEASONAL_GROUPS: Record<string, string[]> = {
  Islamic: ["Ramadan", "Eid al-Fitr", "Eid al-Adha", "Islamic Pattern", "Mosque Silhouette"],
  Shopping: ["Black Friday", "Cyber Monday", "Christmas Sale", "New Year Sale"],
  Sports: ["Football Tournament", "Cricket Championship", "Olympic Games"],
  "AI & Tech": ["AI Background", "Neural Network", "Data Visualization", "Futuristic Technology"],
};

export const TREND_SOURCES = [
  "Adobe Stock Trends",
  "Shutterstock Trends",
  "Freepik Trending Tags",
  "Vecteezy Trending Searches",
  "Google Trends",
] as const;

export function fetchAdobeStockTrends() {
  return buildTrendCards("adobe");
}
export function fetchShutterstockTrends() {
  return buildTrendCards("shutterstock");
}
export function fetchFreepikTrendingTags() {
  return buildTrendCards("freepik");
}
export function fetchVecteezyTrendingSearches() {
  return buildTrendCards("vecteezy");
}
export function fetchGoogleTrends() {
  return buildTrendCards("google");
}

function buildTrendCards(source: string): TrendCard[] {
  return HOT_NICHES.map(({ keyword, category }) => {
    const rand = seeded(source + keyword);
    const searchGrowth = Math.round(20 + rand() * 180);
    const competitionRoll = rand();
    const competitionLevel = competitionRoll < 0.33 ? "Low" : competitionRoll < 0.7 ? "Medium" : "High";
    const opportunityScore = Math.round(
      Math.max(10, Math.min(99, searchGrowth * 0.4 + (competitionLevel === "Low" ? 40 : competitionLevel === "Medium" ? 20 : 5)))
    );
    const trendLevel = searchGrowth > 150 ? "Peak" : searchGrowth > 100 ? "Hot" : searchGrowth > 50 ? "Rising" : "Stable";
    return { keyword, category, trendLevel, searchGrowth, competitionLevel, opportunityScore };
  });
}

export function getHotNicheCards(): TrendCard[] {
  // Aggregate across all mock sources (average) to mimic a blended intelligence feed.
  const allSources = [
    fetchAdobeStockTrends(),
    fetchShutterstockTrends(),
    fetchFreepikTrendingTags(),
    fetchVecteezyTrendingSearches(),
    fetchGoogleTrends(),
  ];
  return HOT_NICHES.map(({ keyword, category }, idx) => {
    const rows = allSources.map((s) => s[idx]);
    const avgGrowth = Math.round(rows.reduce((a, b) => a + b.searchGrowth, 0) / rows.length);
    const avgOpportunity = Math.round(rows.reduce((a, b) => a + b.opportunityScore, 0) / rows.length);
    const levels = rows.map((r) => r.competitionLevel);
    const competitionLevel = mostCommon(levels);
    const trendLevel = avgGrowth > 150 ? "Peak" : avgGrowth > 100 ? "Hot" : avgGrowth > 50 ? "Rising" : "Stable";
    return { keyword, category, trendLevel, searchGrowth: avgGrowth, competitionLevel, opportunityScore: avgOpportunity };
  });
}

function mostCommon<T>(arr: T[]): T {
  const counts = new Map<T, number>();
  arr.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

const EXTRA_KEYWORDS = [
  "abstract background",
  "modern banner template",
  "editable vector pattern",
  "minimal poster design",
  "gradient mesh background",
  "corporate presentation slide",
  "social media post template",
  "islamic geometric pattern",
  "watercolor floral frame",
  "neural network illustration",
  "3d product mockup",
  "line art icon set",
  "hand drawn doodle pattern",
  "luxury gold frame",
  "flat design infographic",
  "typography quote poster",
  "nature landscape background",
  "food menu template",
  "wedding invitation card",
  "real estate flyer template",
  "fitness gym poster",
  "travel destination banner",
  "kids birthday invitation",
  "coffee shop logo",
  "medical health icon set",
  "cryptocurrency background",
  "space galaxy wallpaper",
  "vintage retro pattern",
  "school education poster",
  "resume cv template",
];

export function getSevenDayTrendTable(): SevenDayTrendRow[] {
  const keywords = [...HOT_NICHES.map((h) => h.keyword), ...EXTRA_KEYWORDS.slice(0, 12)];
  return keywords.map((keyword) => {
    const rand = seeded("7d" + keyword);
    let base = 40 + rand() * 40;
    const series = Array.from({ length: 7 }, () => {
      base += (rand() - 0.35) * 12;
      base = Math.max(5, Math.min(100, base));
      return Math.round(base);
    });
    const sevenDayGrowth = Math.round(((series[6] - series[0]) / Math.max(series[0], 1)) * 100);
    const competition = Math.round(rand() * 100);
    const row = buildKeywordScoreRow(keyword, series[6], sevenDayGrowth, competition, Math.round(50 + rand() * 50));
    return {
      keyword,
      sevenDayGrowth,
      competition,
      opportunity: row.opportunity,
      series,
    };
  });
}

export function getThirtyDayTrendTable(): ThirtyDayTrendRow[] {
  const keywords = [...HOT_NICHES.map((h) => h.keyword), ...EXTRA_KEYWORDS.slice(0, 16)];
  return keywords.map((keyword) => {
    const rand = seeded("30d" + keyword);
    return {
      keyword,
      searchGrowth: Math.round(-10 + rand() * 120),
      uploadGrowth: Math.round(-5 + rand() * 90),
      buyerDemand: Math.round(20 + rand() * 80),
      competitionChange: Math.round(-20 + rand() * 40),
    };
  });
}

export function getLowCompetitionKeywords(): (KeywordScoreRow & { stars: number })[] {
  const keywords = [...EXTRA_KEYWORDS, ...HOT_NICHES.map((h) => h.keyword)];
  return keywords
    .map((keyword) => {
      const rand = seeded("lowcomp" + keyword);
      const searchVolume = Math.round(30 + rand() * 70);
      const trendGrowth = Math.round(rand() * 100);
      const competition = Math.round(rand() * 60); // biased low
      const commercialIntent = Math.round(40 + rand() * 60);
      const row = buildKeywordScoreRow(keyword, searchVolume, trendGrowth, competition, commercialIntent);
      const stars = Math.max(1, Math.min(5, Math.round(5 - competition / 25 + trendGrowth / 100)));
      return { ...row, stars };
    })
    .filter((r) => r.competition < 45)
    .sort((a, b) => b.finalScore - a.finalScore);
}

export function getKeywordRankingTable(): KeywordScoreRow[] {
  const keywords = [...HOT_NICHES.map((h) => h.keyword), ...EXTRA_KEYWORDS];
  return keywords
    .map((keyword) => {
      const rand = seeded("rank" + keyword);
      const searchVolume = Math.round(rand() * 100);
      const trendGrowth = Math.round(rand() * 100);
      const competition = Math.round(rand() * 100);
      const commercialIntent = Math.round(rand() * 100);
      return buildKeywordScoreRow(keyword, searchVolume, trendGrowth, competition, commercialIntent);
    })
    .sort((a, b) => b.finalScore - a.finalScore);
}
