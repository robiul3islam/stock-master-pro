# Stock Master Pro 2026

An all-in-one contributor intelligence platform for Adobe Stock, Shutterstock, Freepik, Vecteezy, PNGTree, and
Creative Fabrica contributors. Combines three systems in one dashboard:

1. **Advanced Stock Portfolio Tracker** — dashboard widgets, earnings analytics, download analytics, file manager,
   category tracker, CSV import/export engine, auto metadata generator, keyword ranking score.
2. **High-Demand Stock Trend Finder** — hot niches, 7-day / 30-day trend tables, seasonal opportunity detector,
   low competition finder, AI prompt generator.
3. **Public Portfolio Intelligence Tracker** — public-URL profile lookup, competitor watchlist, upload-frequency
   tracking, SEO pattern analyzer.

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Recharts**, and
**Prisma + SQLite**, following the color/type/spacing tokens from your `DESIGN.md`.

---

## 1. Prerequisites

- Node.js **20+** (Node 22 recommended)
- npm 10+
- A normal internet connection (Prisma downloads a small query-engine binary on first install — this only fails
  in network-locked sandboxes, not on a normal dev machine or CI runner)

## 2. Setup

```bash
cd stock-master-pro
npm install              # installs deps + runs `prisma generate` automatically
npx prisma db push       # creates dev.db (SQLite) from prisma/schema.prisma
npm run db:seed          # loads realistic sample data (100 files, 12mo earnings, 30 keywords, 10 competitors)
npm run dev               # http://localhost:3000
```

If `npm install` reports a Prisma engine download error, re-run it once your network/proxy allows
`binaries.prisma.sh`, or run `npx prisma generate` again manually — this is a one-time download.

## 3. Production build

```bash
npm run build
npm run start
```

## 4. Useful scripts

| Script              | Purpose                                      |
|----------------------|-----------------------------------------------|
| `npm run dev`         | Local dev server with hot reload             |
| `npm run build`       | Production build                             |
| `npm run start`       | Run the production build                     |
| `npm run db:push`     | Push Prisma schema to SQLite (no migrations)  |
| `npm run db:seed`     | Reset + reseed sample data                    |
| `npm run db:studio`   | Open Prisma Studio (visual DB browser)        |
| `npm run lint`        | ESLint                                       |

---

## Project structure

```
stock-master-pro/
├── prisma/
│   ├── schema.prisma        # User, PortfolioFile, EarningsRecord, DownloadRecord,
│   │                         # Category, Keyword, TrendRecord, Competitor,
│   │                         # CompetitorSnapshot, MetadataTemplate
│   └── seed.ts               # sample data generator
├── src/
│   ├── app/
│   │   ├── page.tsx                     # Dashboard
│   │   ├── portfolio/page.tsx           # File manager + category tracker
│   │   ├── upload/page.tsx              # Upload Manager
│   │   ├── metadata/page.tsx            # Auto Metadata Generator
│   │   ├── csv-export/page.tsx          # CSV import/export engine
│   │   ├── trends/page.tsx              # Trend Finder (hot niches, 7d/30d, seasonal,
│   │   │                                #   low-competition finder, keyword scoring, AI prompts)
│   │   ├── public-tracker/page.tsx      # Public Portfolio Intelligence lookup
│   │   ├── competitors/page.tsx         # Watchlist + growth charts
│   │   ├── reports/page.tsx             # Exportable reports
│   │   ├── settings/page.tsx
│   │   └── api/                         # Route handlers (see below)
│   ├── components/
│   │   ├── layout/     (Sidebar, Topbar, ThemeProvider)
│   │   ├── ui/          (Card, Button, Badge, Input, Select, Skeleton, EmptyState)
│   │   └── dashboard/   (StatCard)
│   ├── lib/
│   │   ├── prisma.ts             # Prisma client singleton
│   │   ├── csv.ts                # Adobe/Freepik/Vecteezy/Shutterstock CSV engine (BOM, escaping)
│   │   ├── metadata-generator.ts # SEO title/description/49-keyword generator + AI prompt builder
│   │   ├── keyword-scoring.ts    # Final Score formula + opportunity classification
│   │   ├── mock-trends.ts        # Mock trend-source architecture (swap for real APIs later)
│   │   ├── competitor-intel.ts   # Public-URL parsing + mock profile + SEO pattern analyzer
│   │   └── utils.ts, chart-colors.ts
│   └── types/index.ts
└── tailwind.config.ts, src/app/globals.css   # DESIGN.md tokens as CSS variables
```

### API routes

| Route                          | Purpose                                    |
|--------------------------------|---------------------------------------------|
| `GET /api/dashboard`           | Portfolio + earnings + download stats       |
| `GET /api/dashboard/charts`    | Daily/weekly/monthly/marketplace chart data |
| `GET/POST /api/portfolio`      | List / create files                        |
| `PATCH/DELETE /api/portfolio/[id]` | Update / delete a file                 |
| `GET /api/categories`          | Category list with counts                   |
| `POST /api/csv/export`         | Generate a marketplace CSV                  |
| `POST /api/csv/import`         | Parse + bulk-import a CSV                   |
| `POST/GET /api/metadata`       | Generate (and optionally save) metadata     |
| `GET /api/keywords`            | Keyword ranking table                       |
| `GET /api/trends`              | Hot niches, 7d/30d tables, seasonal groups  |
| `POST /api/prompt`             | AI image-generation prompt builder          |
| `POST /api/public-tracker`     | Public profile lookup + SEO analysis        |
| `GET/POST /api/competitors`    | Watchlist list / add                        |
| `POST /api/competitors/check`  | Simulate a fresh public-page check          |
| `PATCH/DELETE /api/competitors/[id]` | Toggle watchlist / remove           |
| `GET /api/reports`             | Monthly performance, top keywords, top categories, competitor comparison |

---

## Design system

All colors, typography, radii, and spacing come directly from your `DESIGN.md` and are wired in as CSS custom
properties in `src/app/globals.css` (`:root`/`.dark` for the dark palette, `.light` for the light-mode override),
then exposed to Tailwind via `tailwind.config.ts`. Dark mode is the default; toggle from the topbar or Settings.

## Swapping mock data for real integrations

- **Trend Finder** (`src/lib/mock-trends.ts`): each `fetchXTrends()` function is a clearly marked seam — replace
  the body with a real fetch to Adobe Stock/Shutterstock/Freepik/Vecteezy/Google Trends APIs once you have
  credentials. The return shape is stable so the UI won't need to change.
- **Public Portfolio Tracker** (`src/lib/competitor-intel.ts`): `buildMockPublicProfile()` parses the contributor
  URL and returns a deterministic mock profile. Swap for a real scraping/licensed-data pipeline when ready —
  downloads/earnings are intentionally excluded since they're never publicly visible.
- **Auto Metadata Generator** (`src/lib/metadata-generator.ts`): currently a deterministic heuristic engine (no
  external API key required). To use a real LLM for generation, call it from `POST /api/metadata` instead of
  `generateMetadata()` — the response shape (`MetadataResult`) is already what the UI expects.

## Known gap vs. your existing ROBI Graphics app

Your uploaded `app.html` (ROBI Graphics) is a more advanced, **image-based** bulk metadata generator: it uploads
actual image/EPS files, calls a real AI vision provider (OpenAI/Gemini/etc. — user-supplied API key) to analyze
each image, batch-processes with parallel workers, and exports ZIP/CSV/recreation-prompts, plus generation
history and an EPS canvas preview. The Metadata Generator built here (`src/app/metadata/page.tsx`) is a
**topic/style-based** generator — you type a topic and it produces title/description/keywords algorithmically;
it does not analyze uploaded images.

Porting the real image-vision pipeline (file upload → AI provider call → batch queue → ZIP export → EPS preview)
is a meaningfully separate feature and wasn't in scope for this pass. If you want it, the cleanest next step is
a `POST /api/metadata/from-image` route that accepts an uploaded image, calls an AI vision API with a provider
key stored in Settings, and reuses the same `MetadataResult` shape — happy to build that next.

## Sample data

`npm run db:seed` loads:
- 1 user, 8 categories, **100 portfolio files** across 6 marketplaces with realistic status/downloads/earnings
- **12 months** of earnings records + 60 days of download records
- **30 trending keywords** (also seeded into `TrendRecord`)
- **10 competitor portfolios** with 5 weeks of growth snapshots each
