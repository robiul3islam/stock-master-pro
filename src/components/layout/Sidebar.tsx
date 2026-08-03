"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FolderKanban,
  UploadCloud,
  Sparkles,
  FileSpreadsheet,
  TrendingUp,
  Radar,
  Users,
  FileBarChart,
  Settings,
  Layers3,
} from "lucide-react";
import { useState } from "react";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/portfolio", label: "Portfolio", icon: FolderKanban },
  { href: "/upload", label: "Upload Manager", icon: UploadCloud },
  { href: "/metadata", label: "Metadata Generator", icon: Sparkles },
  { href: "/csv-export", label: "CSV Export", icon: FileSpreadsheet },
  { href: "/trends", label: "Trend Finder", icon: TrendingUp },
  { href: "/public-tracker", label: "Public Tracker", icon: Radar },
  { href: "/competitors", label: "Competitors", icon: Users },
  { href: "/reports", label: "Reports", icon: FileBarChart },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border-subtle bg-surface-container-low transition-all duration-200 md:flex",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div className="flex h-16 items-center gap-2 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
          <Layers3 className="h-5 w-5" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-body-md font-geist font-semibold text-on-surface">Stock Master</p>
            <p className="truncate text-body-sm text-on-surface-variant">PRO 2026</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 rounded-md px-3 py-2.5 text-body-sm font-geist transition-colors",
                active
                  ? "bg-primary/15 text-primary"
                  : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
              )}
              title={collapsed ? label : undefined}
            >
              <Icon className={cn("h-4.5 w-4.5 shrink-0", active && "text-primary")} />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        className="m-2 rounded-md border border-outline-variant py-2 text-body-sm text-on-surface-variant hover:bg-surface-container-high"
      >
        {collapsed ? "»" : "« Collapse"}
      </button>
    </aside>
  );
}
