import { PrismaClient } from "@prisma/client";
import { subDays, subMonths } from "date-fns";

const prisma = new PrismaClient();

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function randInt(min: number, max: number) {
  return Math.floor(rand(min, max + 1));
}
function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

const MARKETPLACES = ["ADOBE_STOCK", "SHUTTERSTOCK", "FREEPIK", "VECTEEZY", "PNGTREE", "CREATIVE_FABRICA"] as const;
const STATUSES = ["APPROVED", "APPROVED", "APPROVED", "PENDING", "REJECTED"] as const;

const CATEGORY_SEEDS = [
  { name: "Backgrounds", color: "#6366f1" },
  { name: "Islamic", color: "#10b981" },
  { name: "Sports", color: "#d97721" },
  { name: "Floral", color: "#4edea3" },
  { name: "Business", color: "#8083ff" },
  { name: "Technology", color: "#ffb783" },
  { name: "Social Media", color: "#c0c1ff" },
  { name: "Clipart", color: "#eb1000" },
];

const TITLE_BANK: Record<string, string[]> = {
  Islamic: [
    "Ramadan Kareem Vector Background",
    "Eid Mubarak Greeting Card Template",
    "Islamic Geometric Pattern Set",
    "Mosque Silhouette Sunset Illustration",
    "Arabic Calligraphy Ornament Frame",
  ],
  Technology: [
    "AI Neural Network Background",
    "Futuristic Technology Grid Wallpaper",
    "Data Visualization Dashboard Mockup",
    "Cybersecurity Digital Lock Concept",
    "Cloud Computing Isometric Illustration",
  ],
  Sports: [
    "Football Tournament Poster Template",
    "Cricket Championship Banner Design",
    "Olympic Games Flat Icon Set",
    "Gym Fitness Motivation Poster",
    "Sports Day Event Flyer Template",
  ],
  Floral: [
    "Watercolor Floral Border Frame",
    "Botanical Leaves Seamless Pattern",
    "Spring Flower Bouquet Illustration",
    "Wedding Floral Invitation Template",
    "Tropical Leaf Background Set",
  ],
  Business: [
    "Business Presentation Background Template",
    "Corporate Annual Report Cover",
    "Modern Resume CV Template",
    "Financial Growth Chart Infographic",
    "Startup Pitch Deck Slide Set",
  ],
  "Social Media": [
    "Social Media Post Template Bundle",
    "Instagram Story Highlight Icons",
    "Facebook Cover Banner Design",
    "YouTube Thumbnail Template Pack",
    "Sale Promotion Social Media Kit",
  ],
  Backgrounds: [
    "Abstract Gradient Mesh Background",
    "Colorful Geometric Shape Background",
    "Minimal Paper Texture Background",
    "Blue Wave Abstract Background",
    "Low Poly Triangle Pattern Background",
  ],
  Clipart: [
    "Cute Animal Clipart Bundle",
    "Hand Drawn Doodle Icon Set",
    "Christmas Ornament Clipart Pack",
    "Birthday Party Clipart Collection",
    "Food and Drink Clipart Set",
  ],
};

const KEYWORD_BANK = [
  "vector",
  "illustration",
  "background",
  "template",
  "premium",
  "editable",
  "modern",
  "banner",
  "abstract",
  "commercial",
  "design",
  "graphic",
  "digital",
  "creative",
  "print",
];

async function main() {
  console.log("Seeding database…");

  await prisma.metadataTemplate.deleteMany();
  await prisma.competitorSnapshot.deleteMany();
  await prisma.competitor.deleteMany();
  await prisma.downloadRecord.deleteMany();
  await prisma.earningsRecord.deleteMany();
  await prisma.trendRecord.deleteMany();
  await prisma.keyword.deleteMany();
  await prisma.portfolioFile.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: { name: "Rafiul Abu", email: "abu@stockmasterpro.app" },
  });

  const categories = await Promise.all(
    CATEGORY_SEEDS.map((c) => prisma.category.create({ data: { name: c.name, slug: c.name.toLowerCase().replace(/\s+/g, "-"), color: c.color } }))
  );

  // --- 100 portfolio files ---
  const files = [];
  for (let i = 0; i < 100; i++) {
    const category = pick(categories);
    const titlePool = TITLE_BANK[category.name] || TITLE_BANK.Backgrounds;
    const baseTitle = pick(titlePool);
    const title = `${baseTitle} ${i + 1}`;
    const marketplace = pick([...MARKETPLACES]);
    const status = pick([...STATUSES]);
    const uploadDate = subDays(new Date(), randInt(0, 360));
    const downloadCount = status === "APPROVED" ? randInt(0, 4000) : randInt(0, 20);
    const earnings = status === "APPROVED" ? Math.round(downloadCount * rand(0.02, 0.18) * 100) / 100 : 0;
    const keywordSample = Array.from({ length: randInt(15, 30) }, () => pick(KEYWORD_BANK));
    const uniqueKeywords = [...new Set(keywordSample)];

    const file = await prisma.portfolioFile.create({
      data: {
        userId: user.id,
        filename: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.eps`,
        title,
        marketplace: marketplace as any,
        categoryId: category.id,
        status: status as any,
        coverUrl: `https://picsum.photos/seed/smp-${i}/400/300`,
        epsUrl: `https://cdn.stockmasterpro.app/assets/${i}.eps`,
        jpgUrl: `https://cdn.stockmasterpro.app/assets/${i}.jpg`,
        pngUrl: `https://cdn.stockmasterpro.app/assets/${i}.png`,
        keywordsText: uniqueKeywords.join(", "),
        keywordCount: uniqueKeywords.length,
        downloadCount,
        earnings,
        uploadDate,
        lastDownloadDate: downloadCount > 0 ? subDays(new Date(), randInt(0, 30)) : null,
      },
    });
    files.push(file);
  }

  // --- 12 months of earnings records ---
  for (let m = 11; m >= 0; m--) {
    const recordsThisMonth = randInt(15, 40);
    for (let r = 0; r < recordsThisMonth; r++) {
      const file = pick(files.filter((f) => f.status === "APPROVED"));
      if (!file) continue;
      const date = subDays(subMonths(new Date(), m), randInt(0, 27));
      await prisma.earningsRecord.create({
        data: {
          userId: user.id,
          fileId: file.id,
          marketplace: file.marketplace,
          amount: Math.round(rand(0.2, 12) * 100) / 100,
          date,
        },
      });
    }
  }

  // --- download records (last 60 days) for approved files ---
  const approvedFiles = files.filter((f) => f.status === "APPROVED");
  for (let d = 0; d < 60; d++) {
    const date = subDays(new Date(), d);
    const recordsToday = randInt(5, 25);
    for (let r = 0; r < recordsToday; r++) {
      const file = pick(approvedFiles);
      if (!file) continue;
      await prisma.downloadRecord.create({
        data: {
          fileId: file.id,
          marketplace: file.marketplace,
          date,
          count: randInt(1, 4),
        },
      });
    }
  }

  // --- 30 trending keywords ---
  const trendKeywords = [
    "ai background",
    "ramadan kareem vector",
    "eid mubarak background",
    "football tournament poster",
    "black friday sale badge",
    "new year 2027 design",
    "watercolor floral border",
    "business presentation background",
    "islamic pattern",
    "neural network illustration",
    "data visualization dashboard",
    "cricket championship banner",
    "olympic games icon set",
    "christmas sale template",
    "cyber monday banner",
    "wedding invitation card",
    "resume cv template",
    "social media post template",
    "gradient mesh background",
    "3d product mockup",
    "line art icon set",
    "hand drawn doodle pattern",
    "luxury gold frame",
    "flat design infographic",
    "typography quote poster",
    "nature landscape background",
    "food menu template",
    "real estate flyer template",
    "fitness gym poster",
    "travel destination banner",
  ];

  for (const term of trendKeywords) {
    const searchVolume = randInt(20, 100);
    const trendGrowth = randInt(-10, 100);
    const competition = randInt(10, 90);
    const commercialIntent = randInt(30, 100);
    const finalScore = Math.round((searchVolume * 0.6 + trendGrowth * 0.3 - competition * 0.1) * 100) / 100;
    const opportunity = finalScore >= 55 && competition < 60 ? "HIGH" : finalScore >= 30 ? "MEDIUM" : "SATURATED";

    await prisma.keyword.create({
      data: { term, searchVolume, trendGrowth, competition, commercialIntent, finalScore, opportunity: opportunity as any },
    });

    await prisma.trendRecord.create({
      data: {
        keyword: term,
        source: pick(["Adobe Stock Trends", "Shutterstock Trends", "Freepik Trending Tags", "Vecteezy Trending Searches", "Google Trends"]),
        category: pick(["Islamic", "Shopping", "Sports", "AI & Tech", "Business", "Nature"]),
        searchGrowth7d: rand(-10, 150),
        searchGrowth30d: rand(-10, 200),
        uploadGrowth: rand(-5, 90),
        buyerDemand: rand(20, 100),
        competition: rand(10, 90),
        opportunityScore: rand(10, 99),
      },
    });
  }

  // --- 10 competitor portfolios ---
  const competitorNames = [
    "PixelCraft Studio",
    "Nusrat Designs",
    "Vector Vibes Co",
    "Creative Bloom",
    "Arif Graphics",
    "Modernist Assets",
    "Islamic Art House",
    "SportsGraphics Pro",
    "AI Visuals Lab",
    "FloralWorks",
  ];
  const niches = ["Islamic Backgrounds", "AI Technology", "Sports Posters", "Watercolor Floral", "Business Templates", "Social Media Kits"];

  for (let i = 0; i < 10; i++) {
    const assetCount = randInt(300, 5000);
    const competitor = await prisma.competitor.create({
      data: {
        userId: user.id,
        contributorId: `CTR-${100000 + i}`,
        name: competitorNames[i],
        marketplace: pick([...MARKETPLACES]) as any,
        profileUrl: `https://stock.adobe.com/contributor/${100000 + i}/${competitorNames[i].toLowerCase().replace(/\s+/g, "-")}`,
        coverUrl: `https://picsum.photos/seed/comp-${i}/300/300`,
        mainNiche: pick(niches),
        designStyle: pick(["Flat Vector", "3D Render", "Watercolor", "Minimal Line Art", "Geometric"]),
        assetCount,
        watchlisted: i < 4,
      },
    });

    // historical snapshots (last 4 weeks)
    let running = Math.max(50, assetCount - randInt(20, 150));
    for (let w = 4; w >= 0; w--) {
      const newUploads = randInt(1, 25);
      running += w === 0 ? assetCount - running : newUploads;
      await prisma.competitorSnapshot.create({
        data: {
          competitorId: competitor.id,
          assetCount: running,
          newUploads,
          checkedAt: subDays(new Date(), w * 7),
        },
      });
    }
  }

  console.log("Seed complete:", {
    user: user.email,
    categories: categories.length,
    files: files.length,
    keywords: trendKeywords.length,
    competitors: 10,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
