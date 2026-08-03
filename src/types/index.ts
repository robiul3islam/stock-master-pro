export type Marketplace =
  | "ADOBE_STOCK"
  | "SHUTTERSTOCK"
  | "FREEPIK"
  | "VECTEEZY"
  | "PNGTREE"
  | "CREATIVE_FABRICA";

export const MARKETPLACES: { value: Marketplace; label: string; color: string }[] = [
  { value: "ADOBE_STOCK", label: "Adobe Stock", color: "#ff0000" },
  { value: "SHUTTERSTOCK", label: "Shutterstock", color: "#ee2b26" },
  { value: "FREEPIK", label: "Freepik", color: "#02b1fe" },
  { value: "VECTEEZY", label: "Vecteezy", color: "#fbbf24" },
  { value: "PNGTREE", label: "PNGTree", color: "#3cd278" },
  { value: "CREATIVE_FABRICA", label: "Creative Fabrica", color: "#a855f7" },
];

export type ApprovalStatus = "APPROVED" | "PENDING" | "REJECTED";

export type Opportunity = "HIGH" | "MEDIUM" | "SATURATED";

export interface PortfolioFileDTO {
  id: string;
  filename: string;
  title: string;
  marketplace: Marketplace;
  categoryId: string | null;
  categoryName?: string;
  status: ApprovalStatus;
  coverUrl: string;
  epsUrl?: string | null;
  jpgUrl?: string | null;
  pngUrl?: string | null;
  keywordsText: string;
  keywordCount: number;
  downloadCount: number;
  earnings: number;
  uploadDate: string;
  lastDownloadDate: string | null;
}

export interface DashboardStats {
  totalFiles: number;
  approvedFiles: number;
  pendingFiles: number;
  rejectedFiles: number;
  approvalRate: number;
  totalCategories: number;
  activeKeywords: number;
  lastUploadDate: string | null;
  lifetimeEarnings: number;
  yearEarnings: number;
  monthEarnings: number;
  weekEarnings: number;
  todayEarnings: number;
  totalDownloads: number;
  downloadsToday: number;
  downloadsWeek: number;
  downloadsMonth: number;
  mostDownloadedFile: PortfolioFileDTO | null;
  leastDownloadedFile: PortfolioFileDTO | null;
}

export interface KeywordScoreRow {
  keyword: string;
  searchVolume: number;
  trendGrowth: number;
  competition: number;
  commercialIntent: number;
  finalScore: number;
  opportunity: Opportunity;
}

export interface TrendCard {
  keyword: string;
  category: string;
  trendLevel: "Rising" | "Hot" | "Peak" | "Stable";
  searchGrowth: number;
  competitionLevel: "Low" | "Medium" | "High";
  opportunityScore: number;
}

export interface SevenDayTrendRow {
  keyword: string;
  sevenDayGrowth: number;
  competition: number;
  opportunity: Opportunity;
  series: number[];
}

export interface ThirtyDayTrendRow {
  keyword: string;
  searchGrowth: number;
  uploadGrowth: number;
  buyerDemand: number;
  competitionChange: number;
}

export interface CompetitorDTO {
  id: string;
  contributorId: string;
  name: string;
  marketplace: Marketplace;
  profileUrl: string;
  coverUrl: string | null;
  mainNiche: string | null;
  designStyle: string | null;
  assetCount: number;
  watchlisted: boolean;
  lastCheckedAt: string;
  newThisWeek: number;
  growth: number;
  trend: { date: string; assets: number }[];
}

export interface MetadataResult {
  title: string;
  description: string;
  keywords: string[];
  duplicateKeywords: string[];
  adobeCategory: string;
  shutterstockCategories: string[];
  keywordScore: number;
}
