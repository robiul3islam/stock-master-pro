"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import { CHART_COLORS, CATEGORY_PALETTE } from "@/lib/chart-colors";
import { formatCurrency, formatCompactNumber, formatDate } from "@/lib/utils";
import type { DashboardStats } from "@/types";
import {
  Files,
  CheckCircle2,
  Clock,
  XCircle,
  Percent,
  Layers,
  Tags,
  CalendarClock,
  Wallet,
  Download,
} from "lucide-react";

interface ChartData {
  daily: { date: string; earnings: number }[];
  weekly: { week: string; earnings: number }[];
  monthly: { month: string; earnings: number }[];
  marketplace: { name: string; earnings: number; downloads: number }[];
  categoryDistribution: { name: string; value: number; color: string }[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<ChartData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then(setStats);
    fetch("/api/dashboard/charts").then((r) => r.json()).then(setCharts);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg font-geist text-on-surface">Dashboard</h1>
        <p className="text-body-md text-on-surface-variant">
          Contributor analytics across all connected marketplaces.
        </p>
      </div>

      {/* Portfolio widgets */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats ? (
          <>
            <StatCard label="Total Uploaded Files" value={formatCompactNumber(stats.totalFiles)} icon={Files} />
            <StatCard label="Approved Files" value={formatCompactNumber(stats.approvedFiles)} icon={CheckCircle2} accent="secondary" />
            <StatCard label="Pending Review" value={formatCompactNumber(stats.pendingFiles)} icon={Clock} accent="tertiary" />
            <StatCard label="Rejected Files" value={formatCompactNumber(stats.rejectedFiles)} icon={XCircle} accent="error" />
            <StatCard label="Approval Rate" value={`${stats.approvalRate}%`} icon={Percent} accent="secondary" />
            <StatCard label="Total Categories" value={formatCompactNumber(stats.totalCategories)} icon={Layers} />
            <StatCard label="Active Keywords" value={formatCompactNumber(stats.activeKeywords)} icon={Tags} />
            <StatCard label="Last Upload" value={formatDate(stats.lastUploadDate)} icon={CalendarClock} />
          </>
        ) : (
          Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        )}
      </div>

      {/* Earnings analytics */}
      <div>
        <h2 className="mb-3 text-headline-sm font-geist text-on-surface">Earnings Analytics</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {stats ? (
            <>
              <StatCard label="Lifetime Earnings" value={formatCurrency(stats.lifetimeEarnings)} icon={Wallet} accent="secondary" />
              <StatCard label="This Year" value={formatCurrency(stats.yearEarnings)} icon={Wallet} />
              <StatCard label="This Month" value={formatCurrency(stats.monthEarnings)} icon={Wallet} />
              <StatCard label="This Week" value={formatCurrency(stats.weekEarnings)} icon={Wallet} />
              <StatCard label="Today" value={formatCurrency(stats.todayEarnings)} icon={Wallet} />
            </>
          ) : (
            Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          )}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Daily Earnings (30d)</CardTitle>
          </CardHeader>
          {charts ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={charts.daily}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="date" stroke={CHART_COLORS.axis} fontSize={11} interval={4} />
                <YAxis stroke={CHART_COLORS.axis} fontSize={11} />
                <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                <Line type="monotone" dataKey="earnings" stroke={CHART_COLORS.primary} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Comparison</CardTitle>
          </CardHeader>
          {charts ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.weekly}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="week" stroke={CHART_COLORS.axis} fontSize={11} />
                <YAxis stroke={CHART_COLORS.axis} fontSize={11} />
                <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                <Bar dataKey="earnings" fill={CHART_COLORS.secondary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Comparison</CardTitle>
          </CardHeader>
          {charts ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.monthly}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="month" stroke={CHART_COLORS.axis} fontSize={11} />
                <YAxis stroke={CHART_COLORS.axis} fontSize={11} />
                <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                <Bar dataKey="earnings" fill={CHART_COLORS.tertiary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Marketplace Comparison</CardTitle>
          </CardHeader>
          {charts ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.marketplace} layout="vertical">
                <CartesianGrid stroke={CHART_COLORS.grid} horizontal={false} />
                <XAxis type="number" stroke={CHART_COLORS.axis} fontSize={11} />
                <YAxis dataKey="name" type="category" stroke={CHART_COLORS.axis} fontSize={10} width={110} />
                <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                <Bar dataKey="earnings" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>
      </div>

      {/* Downloads + Category */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          {stats ? (
            <>
              <StatCard label="Total Downloads" value={formatCompactNumber(stats.totalDownloads)} icon={Download} />
              <StatCard label="Downloads Today" value={formatCompactNumber(stats.downloadsToday)} icon={Download} accent="secondary" />
              <StatCard label="Downloads This Week" value={formatCompactNumber(stats.downloadsWeek)} icon={Download} />
              <StatCard label="Downloads This Month" value={formatCompactNumber(stats.downloadsMonth)} icon={Download} />
            </>
          ) : (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          )}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Most / Least Downloaded</CardTitle>
            </CardHeader>
            {stats ? (
              <div className="grid grid-cols-2 gap-4 text-body-sm">
                <div className="flex items-center gap-3">
                  <img src={stats.mostDownloadedFile?.coverUrl} className="h-14 w-14 rounded-md object-cover" />
                  <div>
                    <p className="text-on-surface">{stats.mostDownloadedFile?.title}</p>
                    <p className="text-on-surface-variant">
                      {formatCompactNumber(stats.mostDownloadedFile?.downloadCount || 0)} downloads
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <img src={stats.leastDownloadedFile?.coverUrl} className="h-14 w-14 rounded-md object-cover" />
                  <div>
                    <p className="text-on-surface">{stats.leastDownloadedFile?.title}</p>
                    <p className="text-on-surface-variant">
                      {formatCompactNumber(stats.leastDownloadedFile?.downloadCount || 0)} downloads
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <Skeleton className="h-14" />
            )}
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          {charts ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={charts.categoryDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {charts.categoryDistribution.map((entry, i) => (
                    <Cell key={entry.name} fill={CATEGORY_PALETTE[i % CATEGORY_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#1b1b1b", border: "1px solid #464554", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>
      </div>
    </div>
  );
}
