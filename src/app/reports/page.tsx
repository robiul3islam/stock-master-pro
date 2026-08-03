"use client";

import { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { CHART_COLORS } from "@/lib/chart-colors";
import { downloadCsvClientSide } from "@/lib/csv";
import { formatCurrency, formatDate } from "@/lib/utils";
import { FileBarChart, Download, Printer } from "lucide-react";

export default function ReportsPage() {
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    fetch("/api/reports").then((r) => r.json()).then(setReport);
  }, []);

  function exportSection(name: string, headers: string[], rows: (string | number)[][]) {
    const lines = [headers.join(","), ...rows.map((r) => r.join(","))];
    downloadCsvClientSide("\uFEFF" + lines.join("\r\n"), `${name}.csv`);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-headline-lg font-geist text-on-surface">Reports</h1>
          <p className="text-body-md text-on-surface-variant">
            Exportable, PDF-ready performance summaries. Generated {report ? formatDate(report.generatedAt) : "…"}.
          </p>
        </div>
        <Button variant="ghost" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print / Save PDF
        </Button>
      </div>

      {!report ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle><span className="flex items-center gap-2"><FileBarChart className="h-4 w-4 text-primary" /> Monthly Performance Report</span></CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  exportSection(
                    "monthly-performance",
                    ["month", "earnings", "downloads"],
                    report.monthlyPerformance.map((m: any) => [m.month, m.earnings, m.downloads])
                  )
                }
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </Button>
            </CardHeader>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={report.monthlyPerformance}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="month" stroke={CHART_COLORS.axis} fontSize={11} />
                <YAxis stroke={CHART_COLORS.axis} fontSize={11} />
                <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                <Bar dataKey="earnings" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Keyword Report</CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  exportSection(
                    "top-keywords",
                    ["keyword", "searchVolume", "trendGrowth", "competition", "finalScore", "opportunity"],
                    report.topKeywords.map((k: any) => [k.keyword, k.searchVolume, k.trendGrowth, k.competition, k.finalScore, k.opportunity])
                  )
                }
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </Button>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-body-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-left text-on-surface-variant">
                    <th className="py-2 font-normal">Keyword</th>
                    <th className="py-2 font-normal">Final Score</th>
                    <th className="py-2 font-normal">Opportunity</th>
                  </tr>
                </thead>
                <tbody>
                  {report.topKeywords.map((k: any) => (
                    <tr key={k.keyword} className="border-b border-border-subtle/50">
                      <td className="py-2 text-on-surface">{k.keyword}</td>
                      <td className="py-2 font-data text-on-surface">{k.finalScore}</td>
                      <td className="py-2 text-on-surface-variant">{k.opportunity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Earning Category Report</CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  exportSection(
                    "top-earning-categories",
                    ["category", "earnings"],
                    report.topEarningCategories.map((c: any) => [c.category, c.earnings])
                  )
                }
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </Button>
            </CardHeader>
            <div className="space-y-2">
              {report.topEarningCategories.map((c: any) => (
                <div key={c.category} className="flex items-center justify-between text-body-sm">
                  <span className="text-on-surface">{c.category}</span>
                  <span className="font-data text-secondary">{formatCurrency(c.earnings)}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Competitor Comparison Report</CardTitle>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  exportSection(
                    "competitor-comparison",
                    ["name", "marketplace", "assetCount", "mainNiche"],
                    report.competitorComparison.map((c: any) => [c.name, c.marketplace, c.assetCount, c.mainNiche])
                  )
                }
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </Button>
            </CardHeader>
            {report.competitorComparison.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">No competitors tracked yet.</p>
            ) : (
              <div className="space-y-2">
                {report.competitorComparison.map((c: any) => (
                  <div key={c.name} className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface">{c.name}</span>
                    <span className="font-data text-on-surface-variant">{c.assetCount.toLocaleString()} assets</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
