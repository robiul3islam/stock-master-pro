"use client";

import { useEffect, useState } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { CHART_COLORS } from "@/lib/chart-colors";
import { formatDate } from "@/lib/utils";
import type { CompetitorDTO } from "@/types";
import { Users, Star, RefreshCw, Trash2 } from "lucide-react";

export default function CompetitorsPage() {
  const [competitors, setCompetitors] = useState<CompetitorDTO[] | null>(null);
  const [checking, setChecking] = useState<string | null>(null);

  const load = () => fetch("/api/competitors").then((r) => r.json()).then(setCompetitors);

  useEffect(() => {
    load();
  }, []);

  async function checkNow(id: string) {
    setChecking(id);
    await fetch("/api/competitors/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ competitorId: id }),
    });
    await load();
    setChecking(null);
  }

  async function toggleWatch(id: string, watchlisted: boolean) {
    await fetch(`/api/competitors/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ watchlisted: !watchlisted }),
    });
    load();
  }

  async function remove(id: string) {
    await fetch(`/api/competitors/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg font-geist text-on-surface">Competitors</h1>
        <p className="text-body-md text-on-surface-variant">
          Track upload cadence and portfolio growth for watchlisted contributors.
        </p>
      </div>

      {!competitors ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : competitors.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No competitors tracked yet"
          description="Analyze a profile on the Public Tracker page and add it to your watchlist."
        />
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Competitor Comparison</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-body-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-left text-on-surface-variant">
                    <th className="py-2 font-normal">Contributor</th>
                    <th className="py-2 font-normal">Visible Assets</th>
                    <th className="py-2 font-normal">Main Niche</th>
                    <th className="py-2 font-normal">New This Week</th>
                    <th className="py-2 font-normal">Growth</th>
                    <th className="py-2 font-normal">Last Checked</th>
                    <th className="py-2 font-normal" />
                  </tr>
                </thead>
                <tbody>
                  {competitors.map((c) => (
                    <tr key={c.id} className="border-b border-border-subtle/50">
                      <td className="py-2">
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleWatch(c.id, c.watchlisted)}>
                            <Star className={`h-4 w-4 ${c.watchlisted ? "fill-tertiary text-tertiary" : "text-outline-variant"}`} />
                          </button>
                          <img src={c.coverUrl || undefined} className="h-8 w-8 rounded-md object-cover" />
                          <span className="text-on-surface">{c.name}</span>
                        </div>
                      </td>
                      <td className="py-2 font-data text-on-surface-variant">{c.assetCount.toLocaleString()}</td>
                      <td className="py-2 text-on-surface-variant">{c.mainNiche}</td>
                      <td className="py-2 font-data text-secondary">+{c.newThisWeek}</td>
                      <td className="py-2">
                        <Badge variant={c.growth >= 0 ? "success" : "error"}>{c.growth >= 0 ? "+" : ""}{c.growth}%</Badge>
                      </td>
                      <td className="py-2 text-on-surface-variant">{formatDate(c.lastCheckedAt)}</td>
                      <td className="py-2">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="ghost" onClick={() => checkNow(c.id)} disabled={checking === c.id}>
                            <RefreshCw className={`h-3.5 w-3.5 ${checking === c.id ? "animate-spin" : ""}`} />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => remove(c.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-error" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {competitors.map((c) => (
              <Card key={c.id}>
                <CardHeader>
                  <CardTitle>{c.name} — Portfolio Trend</CardTitle>
                </CardHeader>
                {c.trend.length > 1 ? (
                  <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={c.trend.map((t) => ({ date: formatDate(t.date), assets: t.assets }))}>
                      <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                      <XAxis dataKey="date" stroke={CHART_COLORS.axis} fontSize={10} />
                      <YAxis stroke={CHART_COLORS.axis} fontSize={10} />
                      <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                      <Line type="monotone" dataKey="assets" stroke={CHART_COLORS.primary} strokeWidth={2} dot />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="py-8 text-center text-body-sm text-on-surface-variant">
                    Click refresh to record a new snapshot and start tracking growth.
                  </p>
                )}
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
