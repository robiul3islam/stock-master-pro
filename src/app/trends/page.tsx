"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { CHART_COLORS } from "@/lib/chart-colors";
import { OPPORTUNITY_COLORS } from "@/lib/keyword-scoring";
import type { TrendCard, SevenDayTrendRow, ThirtyDayTrendRow, KeywordScoreRow } from "@/types";
import { Flame, Star, Wand2, Copy } from "lucide-react";

interface TrendsData {
  hotNiches: TrendCard[];
  sevenDay: SevenDayTrendRow[];
  thirtyDay: ThirtyDayTrendRow[];
  lowCompetition: (KeywordScoreRow & { stars: number })[];
  seasonalGroups: Record<string, string[]>;
  sources: string[];
}

const TREND_BADGE: Record<string, "default" | "success" | "warning" | "error"> = {
  Peak: "error",
  Hot: "warning",
  Rising: "success",
  Stable: "default",
};

export default function TrendFinderPage() {
  const [data, setData] = useState<TrendsData | null>(null);
  const [keywords, setKeywords] = useState<KeywordScoreRow[] | null>(null);
  const [topic, setTopic] = useState("Football Tournament Poster");
  const [prompts, setPrompts] = useState<Record<string, string> | null>(null);
  const [promptLoading, setPromptLoading] = useState(false);

  useEffect(() => {
    fetch("/api/trends").then((r) => r.json()).then(setData);
    fetch("/api/keywords").then((r) => r.json()).then(setKeywords);
  }, []);

  async function generatePrompt() {
    setPromptLoading(true);
    const res = await fetch("/api/prompt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic }),
    });
    setPrompts(await res.json());
    setPromptLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg font-geist text-on-surface">High-Demand Stock Trend Finder</h1>
        <p className="text-body-md text-on-surface-variant">
          Blended intelligence across {data?.sources.join(", ") || "Adobe Stock, Shutterstock, Freepik, Vecteezy, Google Trends"}.
        </p>
      </div>

      {/* Today's hot niches */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-headline-sm font-geist text-on-surface">
          <Flame className="h-4 w-4 text-tertiary" /> Today&apos;s Hot Niches
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data ? (
            data.hotNiches.map((n) => (
              <Card key={n.keyword} className="space-y-2">
                <div className="flex items-start justify-between">
                  <p className="text-body-md text-on-surface">{n.keyword}</p>
                  <Badge variant={TREND_BADGE[n.trendLevel]}>{n.trendLevel}</Badge>
                </div>
                <p className="text-body-sm text-on-surface-variant">{n.category}</p>
                <div className="flex items-center justify-between text-body-sm">
                  <span className="text-secondary">+{n.searchGrowth}% growth</span>
                  <span className="text-on-surface-variant">{n.competitionLevel} competition</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-container-high">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${n.opportunityScore}%` }} />
                </div>
                <p className="text-body-sm text-on-surface-variant">Opportunity score: {n.opportunityScore}</p>
              </Card>
            ))
          ) : (
            Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-36" />)
          )}
        </div>
      </div>

      {/* 7-day + 30-day */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>7-Day Trend Tracker</CardTitle>
          </CardHeader>
          {data ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={data.sevenDay[0]?.series.map((v, i) => ({ day: `D${i + 1}`, value: v }))}>
                  <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                  <XAxis dataKey="day" stroke={CHART_COLORS.axis} fontSize={11} />
                  <YAxis stroke={CHART_COLORS.axis} fontSize={11} />
                  <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="value" stroke={CHART_COLORS.primary} strokeWidth={2} dot />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-3 max-h-64 overflow-y-auto">
                <table className="w-full text-body-sm">
                  <thead>
                    <tr className="border-b border-border-subtle text-left text-on-surface-variant">
                      <th className="py-1.5 font-normal">Keyword</th>
                      <th className="py-1.5 font-normal">7d Growth</th>
                      <th className="py-1.5 font-normal">Competition</th>
                      <th className="py-1.5 font-normal">Opportunity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sevenDay.slice(0, 10).map((r) => (
                      <tr key={r.keyword} className="border-b border-border-subtle/50">
                        <td className="py-1.5 text-on-surface">{r.keyword}</td>
                        <td className={`py-1.5 font-data ${r.sevenDayGrowth >= 0 ? "text-secondary" : "text-error"}`}>
                          {r.sevenDayGrowth >= 0 ? "+" : ""}{r.sevenDayGrowth}%
                        </td>
                        <td className="py-1.5 font-data text-on-surface-variant">{r.competition}</td>
                        <td className="py-1.5">
                          <Badge style={{ color: OPPORTUNITY_COLORS[r.opportunity] }} variant="outline">
                            {r.opportunity}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>30-Day Trend Analyzer</CardTitle>
          </CardHeader>
          {data ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.thirtyDay.slice(0, 10)}>
                  <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                  <XAxis dataKey="keyword" stroke={CHART_COLORS.axis} fontSize={9} interval={0} angle={-25} textAnchor="end" height={60} />
                  <YAxis stroke={CHART_COLORS.axis} fontSize={11} />
                  <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                  <Bar dataKey="searchGrowth" fill={CHART_COLORS.secondary} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-3 max-h-64 overflow-y-auto">
                <table className="w-full text-body-sm">
                  <thead>
                    <tr className="border-b border-border-subtle text-left text-on-surface-variant">
                      <th className="py-1.5 font-normal">Keyword</th>
                      <th className="py-1.5 font-normal">Search</th>
                      <th className="py-1.5 font-normal">Upload</th>
                      <th className="py-1.5 font-normal">Demand</th>
                      <th className="py-1.5 font-normal">Comp. Δ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.thirtyDay.slice(0, 10).map((r) => (
                      <tr key={r.keyword} className="border-b border-border-subtle/50">
                        <td className="py-1.5 text-on-surface">{r.keyword}</td>
                        <td className="py-1.5 font-data text-on-surface-variant">{r.searchGrowth}%</td>
                        <td className="py-1.5 font-data text-on-surface-variant">{r.uploadGrowth}%</td>
                        <td className="py-1.5 font-data text-on-surface-variant">{r.buyerDemand}</td>
                        <td className={`py-1.5 font-data ${r.competitionChange <= 0 ? "text-secondary" : "text-error"}`}>
                          {r.competitionChange}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>
      </div>

      {/* Seasonal groups */}
      <Card>
        <CardHeader>
          <CardTitle>Seasonal Opportunity Detector</CardTitle>
        </CardHeader>
        {data ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Object.entries(data.seasonalGroups).map(([group, terms]) => (
              <div key={group} className="rounded-lg border border-outline-variant p-3">
                <p className="mb-2 text-body-md font-geist text-on-surface">{group}</p>
                <div className="flex flex-wrap gap-1.5">
                  {terms.map((t) => (
                    <Badge key={t} variant="outline">{t}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Skeleton className="h-40" />
        )}
      </Card>

      {/* Low competition finder */}
      <Card>
        <CardHeader>
          <CardTitle>Low Competition Finder</CardTitle>
        </CardHeader>
        {data ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-body-sm">
              <thead>
                <tr className="border-b border-border-subtle text-left text-on-surface-variant">
                  <th className="py-2 font-normal">Keyword</th>
                  <th className="py-2 font-normal">Demand</th>
                  <th className="py-2 font-normal">Competition</th>
                  <th className="py-2 font-normal">Opportunity</th>
                </tr>
              </thead>
              <tbody>
                {data.lowCompetition.slice(0, 15).map((r) => (
                  <tr key={r.keyword} className="border-b border-border-subtle/50">
                    <td className="py-2 text-on-surface">{r.keyword}</td>
                    <td className="py-2 font-data text-on-surface-variant">{r.searchVolume}</td>
                    <td className="py-2 font-data text-on-surface-variant">{r.competition}</td>
                    <td className="py-2">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${i < r.stars ? "fill-tertiary text-tertiary" : "text-outline-variant"}`}
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Skeleton className="h-64" />
        )}
      </Card>

      {/* Keyword ranking score */}
      <Card>
        <CardHeader>
          <CardTitle>Keyword Ranking Score</CardTitle>
        </CardHeader>
        <p className="mb-3 text-body-sm text-on-surface-variant">
          Final Score = (Search Volume × 0.6) + (Trend Growth × 0.3) − (Competition × 0.1)
        </p>
        {keywords ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-body-sm">
              <thead>
                <tr className="border-b border-border-subtle text-left text-on-surface-variant">
                  <th className="py-2 font-normal">Keyword</th>
                  <th className="py-2 font-normal">Search Volume</th>
                  <th className="py-2 font-normal">Trend Growth</th>
                  <th className="py-2 font-normal">Competition</th>
                  <th className="py-2 font-normal">Commercial Intent</th>
                  <th className="py-2 font-normal">Final Score</th>
                  <th className="py-2 font-normal">Opportunity</th>
                </tr>
              </thead>
              <tbody>
                {keywords.slice(0, 20).map((k) => (
                  <tr key={k.keyword} className="border-b border-border-subtle/50">
                    <td className="py-2 text-on-surface">{k.keyword}</td>
                    <td className="py-2 font-data text-on-surface-variant">{k.searchVolume}</td>
                    <td className="py-2 font-data text-on-surface-variant">{k.trendGrowth}</td>
                    <td className="py-2 font-data text-on-surface-variant">{k.competition}</td>
                    <td className="py-2 font-data text-on-surface-variant">{k.commercialIntent}</td>
                    <td className="py-2 font-data text-on-surface">{k.finalScore}</td>
                    <td className="py-2">
                      <Badge
                        variant={k.opportunity === "HIGH" ? "success" : k.opportunity === "MEDIUM" ? "warning" : "error"}
                      >
                        {k.opportunity === "HIGH" ? "High Opportunity" : k.opportunity === "MEDIUM" ? "Medium Opportunity" : "Saturated"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Skeleton className="h-64" />
        )}
      </Card>

      {/* Auto prompt generator */}
      <Card className="space-y-4">
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2"><Wand2 className="h-4 w-4 text-primary" /> Auto Prompt Generator</span>
          </CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Football Tournament Poster" />
          <Button onClick={generatePrompt} disabled={promptLoading || !topic}>
            {promptLoading ? "Generating…" : "Generate Prompts"}
          </Button>
        </div>
        {prompts && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {Object.entries(prompts).map(([platform, text]) => (
              <div key={platform} className="rounded-lg border border-outline-variant bg-surface-container-low p-3">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-body-sm font-geist capitalize text-primary">{platform}</p>
                  <button onClick={() => navigator.clipboard.writeText(text)} className="text-on-surface-variant hover:text-on-surface">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-body-sm text-on-surface-variant">{text}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
