"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency, formatCompactNumber, formatDate } from "@/lib/utils";
import { MARKETPLACES } from "@/types";
import type { PortfolioFileDTO, ApprovalStatus } from "@/types";
import { FolderOpen } from "lucide-react";

const STATUS_VARIANT: Record<ApprovalStatus, "success" | "warning" | "error"> = {
  APPROVED: "success",
  PENDING: "warning",
  REJECTED: "error",
};

interface Category {
  id: string;
  name: string;
  color: string;
  _count: { files: number };
}

export default function PortfolioPage() {
  const [files, setFiles] = useState<PortfolioFileDTO[] | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [marketplace, setMarketplace] = useState("");

  const load = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (marketplace) params.set("marketplace", marketplace);
    fetch(`/api/portfolio?${params.toString()}`).then((r) => r.json()).then(setFiles);
  };

  useEffect(() => {
    load();
    fetch("/api/categories").then((r) => r.json()).then(setCategories);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, marketplace]);

  const totalFiles = categories?.reduce((sum, c) => sum + c._count.files, 0) || 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg font-geist text-on-surface">Portfolio</h1>
        <p className="text-body-md text-on-surface-variant">Every asset across every connected marketplace.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Tracker</CardTitle>
        </CardHeader>
        {categories ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
                <span className="w-32 shrink-0 truncate text-body-sm text-on-surface">{c.name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container-high">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(c._count.files / totalFiles) * 100}%`, background: c.color }}
                  />
                </div>
                <span className="w-10 text-right font-data text-body-sm text-on-surface-variant">
                  {c._count.files}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <Skeleton className="h-32" />
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>File Manager</CardTitle>
        </CardHeader>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <Input placeholder="Search title or filename…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-44">
            <option value="">All Status</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
          </Select>
          <Select value={marketplace} onChange={(e) => setMarketplace(e.target.value)} className="sm:w-56">
            <option value="">All Marketplaces</option>
            {MARKETPLACES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>
        </div>

        {!files ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : files.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No files found"
            description="Try adjusting your filters, or upload new assets from Upload Manager."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-body-sm">
              <thead>
                <tr className="border-b border-border-subtle text-left text-on-surface-variant">
                  <th className="py-2 pr-3 font-normal">Preview</th>
                  <th className="py-2 pr-3 font-normal">Filename</th>
                  <th className="py-2 pr-3 font-normal">Marketplace</th>
                  <th className="py-2 pr-3 font-normal">Downloads</th>
                  <th className="py-2 pr-3 font-normal">Earnings</th>
                  <th className="py-2 pr-3 font-normal">Status</th>
                  <th className="py-2 pr-3 font-normal">Uploaded</th>
                </tr>
              </thead>
              <tbody>
                {files.map((f) => (
                  <tr key={f.id} className="border-b border-border-subtle/60 hover:bg-surface-container-high/40">
                    <td className="py-2 pr-3">
                      <img src={f.coverUrl} alt={f.title} className="h-10 w-14 rounded-md object-cover" />
                    </td>
                    <td className="max-w-[220px] py-2 pr-3">
                      <p className="truncate text-on-surface">{f.title}</p>
                      <p className="truncate text-body-sm text-on-surface-variant">{f.filename}</p>
                    </td>
                    <td className="py-2 pr-3 text-on-surface-variant">
                      {MARKETPLACES.find((m) => m.value === f.marketplace)?.label}
                    </td>
                    <td className="py-2 pr-3 font-data text-on-surface">{formatCompactNumber(f.downloadCount)}</td>
                    <td className="py-2 pr-3 font-data text-secondary">{formatCurrency(f.earnings)}</td>
                    <td className="py-2 pr-3">
                      <Badge variant={STATUS_VARIANT[f.status]}>{f.status}</Badge>
                    </td>
                    <td className="py-2 pr-3 text-on-surface-variant">{formatDate(f.uploadDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
