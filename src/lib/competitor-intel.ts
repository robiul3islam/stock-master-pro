import type { Marketplace } from "@/types";

/**
 * NOTE ON DATA SOURCE
 * ---------------------------------------------------------------------
 * Live scraping of contributor pages is intentionally NOT implemented here
 * (marketplace ToS + reliability concerns). This module parses the public
 * URL structure to identify the marketplace + contributor ID, then returns
 * a deterministic, realistic mock profile so the UI/DB layer can be wired
 * up now. Swap `buildMockPublicProfile` for a real fetch/HTML-parse
 * pipeline (e.g. via a licensed data provider) when available.
 * Only PUBLICLY VISIBLE fields are modeled — downloads and earnings are
 * never available from public portfolio pages and are excluded by design.
 */

export interface ParsedContributorUrl {
  marketplace: Marketplace | null;
  contributorId: string;
  raw: string;
}

const URL_PATTERNS: { re: RegExp; marketplace: Marketplace }[] = [
  { re: /stock\.adobe\.com\/contributor\/(\d+)\/([\w-]+)/i, marketplace: "ADOBE_STOCK" },
  { re: /shutterstock\.com\/g\/([\w-]+)/i, marketplace: "SHUTTERSTOCK" },
  { re: /freepik\.com\/author\/([\w-]+)/i, marketplace: "FREEPIK" },
  { re: /vecteezy\.com\/members\/([\w-]+)/i, marketplace: "VECTEEZY" },
  { re: /pngtree\.com\/([\w-]+)_\d+/i, marketplace: "PNGTREE" },
  { re: /creativefabrica\.com\/designer\/([\w-]+)/i, marketplace: "CREATIVE_FABRICA" },
];

export function parseContributorUrl(url: string): ParsedContributorUrl {
  for (const { re, marketplace } of URL_PATTERNS) {
    const match = url.match(re);
    if (match) {
      return { marketplace, contributorId: match[1], raw: url };
    }
  }
  // fallback: try to pull a slug-looking segment
  const fallback = url.match(/([\w-]{3,})\/?$/);
  return { marketplace: null, contributorId: fallback ? fallback[1] : url, raw: url };
}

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

const NICHES = [
  "Islamic Backgrounds",
  "AI Technology",
  "Sports Posters",
  "Watercolor Floral",
  "Business Templates",
  "Social Media Kits",
];

const STYLES = ["Flat Vector", "3D Render", "Watercolor", "Minimal Line Art", "Geometric", "Photorealistic"];

const SAMPLE_TITLE_WORDS = [
  "Premium",
  "Abstract",
  "Modern",
  "Editable",
  "Background",
  "Vector",
  "Template",
  "Banner",
  "Business",
  "Collection",
  "Bundle",
  "Set",
];

export interface MockPublicProfile {
  contributorId: string;
  contributorName: string;
  marketplace: Marketplace | null;
  assetCount: number;
  coverUrl: string;
  mainNiche: string;
  designStyle: string;
  dominantCategories: string[];
  uploadFrequency: string;
  recentTitles: { id: string; title: string }[];
}

export function buildMockPublicProfile(url: string): MockPublicProfile {
  const parsed = parseContributorUrl(url);
  const rand = seeded(parsed.contributorId + (parsed.marketplace || ""));
  const assetCount = Math.round(200 + rand() * 4800);
  const niche = NICHES[Math.floor(rand() * NICHES.length)];
  const style = STYLES[Math.floor(rand() * STYLES.length)];
  const freqOptions = ["Daily", "3-5x per week", "Weekly", "Bi-weekly", "Monthly"];
  const recentTitles = Array.from({ length: 8 }, (_, i) => {
    const r2 = seeded(parsed.contributorId + i);
    const w1 = SAMPLE_TITLE_WORDS[Math.floor(r2() * SAMPLE_TITLE_WORDS.length)];
    const w2 = SAMPLE_TITLE_WORDS[Math.floor(r2() * SAMPLE_TITLE_WORDS.length)];
    return { id: `AST-${Math.floor(r2() * 900000 + 100000)}`, title: `${w1} ${niche.split(" ")[0]} ${w2} Design` };
  });

  return {
    contributorId: parsed.contributorId,
    contributorName: `Contributor ${parsed.contributorId}`,
    marketplace: parsed.marketplace,
    assetCount,
    coverUrl: `https://picsum.photos/seed/${parsed.contributorId}/400/300`,
    mainNiche: niche,
    designStyle: style,
    dominantCategories: NICHES.filter(() => rand() > 0.5).slice(0, 3),
    uploadFrequency: freqOptions[Math.floor(rand() * freqOptions.length)],
    recentTitles,
  };
}

export interface SeoPatternResult {
  commonWords: { word: string; count: number }[];
  mostRepeatedKeywords: string[];
  seasonalKeywordsFound: string[];
  categoryFocus: string;
  averageTitleLength: number;
}

const SEASONAL_TERMS = ["ramadan", "eid", "christmas", "black friday", "new year", "summer", "winter", "valentine"];
const COMMERCIAL_WORDS = ["premium", "abstract", "background", "vector", "editable", "modern", "banner", "template"];

export function analyzeSeoPatterns(titles: string[]): SeoPatternResult {
  const wordCounts = new Map<string, number>();
  let totalLength = 0;
  const seasonalFound = new Set<string>();

  titles.forEach((title) => {
    totalLength += title.length;
    const lower = title.toLowerCase();
    SEASONAL_TERMS.forEach((t) => {
      if (lower.includes(t)) seasonalFound.add(t);
    });
    lower
      .split(/\s+/)
      .map((w) => w.replace(/[^a-z0-9]/g, ""))
      .filter((w) => w.length > 2)
      .forEach((w) => wordCounts.set(w, (wordCounts.get(w) || 0) + 1));
  });

  const commonWords = COMMERCIAL_WORDS.map((w) => ({ word: w, count: wordCounts.get(w) || 0 })).sort(
    (a, b) => b.count - a.count
  );

  const mostRepeatedKeywords = [...wordCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w);

  return {
    commonWords,
    mostRepeatedKeywords,
    seasonalKeywordsFound: [...seasonalFound],
    categoryFocus: NICHES[0],
    averageTitleLength: titles.length ? Math.round(totalLength / titles.length) : 0,
  };
}
