import type { MetadataResult, Marketplace } from "@/types";

const COMMERCIAL_MODIFIERS = [
  "premium",
  "professional",
  "modern",
  "minimal",
  "elegant",
  "creative",
  "abstract",
  "editable",
  "vector",
  "template",
  "background",
  "banner",
  "poster",
  "flyer",
  "high resolution",
  "commercial use",
  "corporate",
  "clean",
  "trendy",
  "stylish",
  "gradient",
  "geometric",
  "illustration",
  "concept",
  "design",
  "digital",
  "print ready",
  "business",
  "marketing",
  "advertisement",
  "social media",
  "presentation",
  "brochure",
  "web design",
  "app design",
  "ui design",
  "vector art",
  "graphic resource",
  "royalty free",
  "stock asset",
];

const STYLE_WORDS: Record<string, string[]> = {
  flat: ["flat design", "flat illustration", "minimalist flat", "flat vector"],
  "3d": ["3d render", "3d illustration", "realistic 3d", "cinema 4d style"],
  watercolor: ["watercolor painting", "hand painted", "watercolor texture", "artistic brush"],
  minimal: ["minimalist", "simple clean", "negative space", "less is more"],
  geometric: ["geometric shapes", "polygon pattern", "abstract geometry", "low poly"],
  gradient: ["gradient mesh", "duotone", "colorful gradient", "smooth blend"],
  luxury: ["gold foil", "luxury pattern", "premium ornament", "elegant frame"],
  corporate: ["corporate identity", "business branding", "professional layout", "clean grid"],
  islamic: ["islamic pattern", "arabic calligraphy", "ramadan ornament", "mosque silhouette"],
  ai: ["ai generated look", "futuristic ai", "neural network art", "digital tech pattern"],
};

function seededRandom(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h << 5) - h + seed.charCodeAt(i);
    h |= 0;
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (Math.abs(h) % 1000) / 1000;
  };
}

function toTitleCase(s: string) {
  return s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

const ADOBE_CATEGORY_MAP: { match: RegExp; category: string }[] = [
  { match: /ramadan|eid|islamic|mosque|arabic/i, category: "Backgrounds/Textures" },
  { match: /football|sport|cricket|olympic/i, category: "Sports & Recreation" },
  { match: /business|corporate|presentation|finance/i, category: "Business Concepts" },
  { match: /ai|technology|tech|neural|data/i, category: "Technology" },
  { match: /floral|flower|watercolor|botanical/i, category: "Nature" },
  { match: /social media|banner|template|marketing/i, category: "Graphic Resources" },
];

const SHUTTERSTOCK_CATEGORIES = [
  "Backgrounds/Textures",
  "Signs/Symbols",
  "Business/Finance",
  "Holidays",
  "Objects",
  "Abstract",
];

export interface MetadataGeneratorInput {
  topic: string;
  style: string;
  marketplace: Marketplace;
  keywordCount: number;
  language: string;
  commercialUse: boolean;
}

export function generateMetadata(input: MetadataGeneratorInput): MetadataResult {
  const { topic, style, keywordCount } = input;
  const rand = seededRandom(topic + style + input.marketplace);
  const cleanTopic = topic.trim();
  const topicWords = cleanTopic
    .split(/\s+/)
    .map((w) => w.toLowerCase())
    .filter(Boolean);

  const styleKey = Object.keys(STYLE_WORDS).find((k) =>
    style.toLowerCase().includes(k)
  );
  const styleBank = styleKey ? STYLE_WORDS[styleKey] : STYLE_WORDS["minimal"];

  // --- SEO TITLE (70-120 chars) ---
  const titleParts = [
    toTitleCase(cleanTopic),
    toTitleCase(style),
    "Vector Illustration for Commercial Design",
  ];
  let title = titleParts.filter(Boolean).join(" - ");
  if (title.length < 70) {
    title += " with Editable Elements and Premium Quality";
  }
  if (title.length > 120) {
    title = title.slice(0, 117).trim() + "...";
  }

  // --- DESCRIPTION (2-3 commercial sentences) ---
  const description = [
    `This ${style.toLowerCase()} ${cleanTopic.toLowerCase()} design delivers a professional, commercial-ready graphic asset suitable for marketing, branding, and digital publishing.`,
    `Crafted with high resolution and clean composition, it fits seamlessly into ${input.commercialUse ? "commercial and business" : "personal and editorial"} projects across print and web.`,
    `Fully editable and optimized for fast delivery, this asset saves creative teams hours of production time.`,
  ].join(" ");

  // --- KEYWORDS (up to 49, ordered by importance, unique) ---
  const seen = new Set<string>();
  const keywords: string[] = [];

  const pushKw = (kw: string) => {
    const norm = kw.trim().toLowerCase();
    if (!norm || seen.has(norm)) return;
    seen.add(norm);
    keywords.push(kw.trim());
  };

  topicWords.forEach(pushKw);
  pushKw(cleanTopic);
  styleBank.forEach(pushKw);
  pushKw(style);
  COMMERCIAL_MODIFIERS.forEach((mod) => {
    if (keywords.length >= keywordCount) return;
    pushKw(`${topicWords[0] || cleanTopic} ${mod}`);
  });
  COMMERCIAL_MODIFIERS.forEach((mod) => pushKw(mod));

  // pad with combinations if still short
  let i = 0;
  while (keywords.length < keywordCount && i < 200) {
    const a = topicWords[i % Math.max(topicWords.length, 1)] || cleanTopic;
    const b = COMMERCIAL_MODIFIERS[(i * 7) % COMMERCIAL_MODIFIERS.length];
    pushKw(`${b} ${a}`);
    i++;
  }

  const finalKeywords = keywords.slice(0, keywordCount);

  // duplicate detection re-check against raw (case-insensitive dupes across whole generation attempt)
  const dupCheck = new Map<string, number>();
  finalKeywords.forEach((k) => {
    const norm = k.toLowerCase();
    dupCheck.set(norm, (dupCheck.get(norm) || 0) + 1);
  });
  const duplicateKeywords = [...dupCheck.entries()]
    .filter(([, count]) => count > 1)
    .map(([k]) => k);

  // --- Category mapping ---
  const adobeMatch = ADOBE_CATEGORY_MAP.find((m) => m.match.test(cleanTopic));
  const adobeCategory = adobeMatch ? adobeMatch.category : "Graphic Resources";
  const shutterstockCategories = [
    SHUTTERSTOCK_CATEGORIES[Math.floor(rand() * SHUTTERSTOCK_CATEGORIES.length)],
    SHUTTERSTOCK_CATEGORIES[Math.floor(rand() * SHUTTERSTOCK_CATEGORIES.length)],
  ].filter((v, idx, arr) => arr.indexOf(v) === idx);

  // --- Keyword score (0-100 heuristic) ---
  const lengthScore = Math.min(finalKeywords.length / 49, 1) * 40;
  const uniquenessScore = (1 - duplicateKeywords.length / Math.max(finalKeywords.length, 1)) * 40;
  const relevanceScore = Math.min(topicWords.length * 5, 20);
  const keywordScore = Math.round(lengthScore + uniquenessScore + relevanceScore);

  return {
    title,
    description,
    keywords: finalKeywords,
    duplicateKeywords,
    adobeCategory,
    shutterstockCategories,
    keywordScore,
  };
}

export function generateAiPrompt(topic: string): {
  adobe: string;
  midjourney: string;
  firefly: string;
  dalle: string;
  freepik: string;
} {
  const base = `${topic}, centered composition, professional studio lighting, balanced color palette, ultra-detailed, sharp focus, 8K quality, clean commercial stock-ready composition, no watermark, no logo, no text, negative space for text overlay, high resolution, print and web ready`;
  return {
    adobe: `${base}, Adobe Stock compliant, editorial and commercial license ready`,
    midjourney: `${base} --ar 16:9 --v 6 --style raw --quality 2`,
    firefly: `${base}, Adobe Firefly generative style, safe for commercial licensing`,
    dalle: `${base}, DALL-E 3 rendering, photorealistic detail, consistent lighting`,
    freepik: `${base}, Freepik AI style, vector-friendly composition, flat commercial illustration option`,
  };
}
