"use client";

import { Bell, Search, Sun, Moon, ChevronDown, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { MARKETPLACES } from "@/types";

export function Topbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [marketplace, setMarketplace] = useState("ALL");
  const [range, setRange] = useState("30d");

  useEffect(() => setMounted(true), []);

  return (
    <header className="glass sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border-subtle px-4 md:px-6">
      <button className="md:hidden">
        <Menu className="h-5 w-5 text-on-surface" />
      </button>

      <div className="relative hidden max-w-sm flex-1 items-center md:flex">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-on-surface-variant" />
        <input
          placeholder="Search files, keywords, competitors…"
          className="h-10 w-full rounded-lg border border-outline-variant bg-surface-container-low pl-9 pr-3 text-body-sm text-on-surface placeholder:text-on-surface-variant/70 outline-none focus:border-primary"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden sm:block">
          <select
            value={marketplace}
            onChange={(e) => setMarketplace(e.target.value)}
            className="h-9 appearance-none rounded-lg border border-outline-variant bg-surface-container-low pl-3 pr-8 text-body-sm text-on-surface outline-none"
          >
            <option value="ALL">All Marketplaces</option>
            {MARKETPLACES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-on-surface-variant" />
        </div>

        <div className="relative hidden sm:block">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="h-9 appearance-none rounded-lg border border-outline-variant bg-surface-container-low pl-3 pr-8 text-body-sm text-on-surface outline-none"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="ytd">Year to date</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-on-surface-variant" />
        </div>

        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high"
        >
          {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high">
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-secondary" />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-body-sm font-geist font-semibold text-on-primary">
          RA
        </div>
      </div>
    </header>
  );
}
