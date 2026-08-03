"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Moon, Sun } from "lucide-react";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-headline-lg font-geist text-on-surface">Settings</h1>
        <p className="text-body-md text-on-surface-variant">Profile, appearance, and data preferences.</p>
      </div>

      <Card className="space-y-4">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-body-sm text-on-surface-variant">Display Name</label>
            <Input defaultValue="Rafiul Abu" />
          </div>
          <div>
            <label className="mb-1 block text-body-sm text-on-surface-variant">Email</label>
            <Input defaultValue="abu@stockmasterpro.app" />
          </div>
        </div>
        <Button variant="secondary">Save Profile</Button>
      </Card>

      <Card className="space-y-4">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <div className="flex items-center justify-between">
          <p className="text-body-sm text-on-surface-variant">Theme</p>
          <div className="flex gap-2">
            <Button variant={mounted && theme === "dark" ? "primary" : "ghost"} size="sm" onClick={() => setTheme("dark")}>
              <Moon className="h-3.5 w-3.5" /> Dark
            </Button>
            <Button variant={mounted && theme === "light" ? "primary" : "ghost"} size="sm" onClick={() => setTheme("light")}>
              <Sun className="h-3.5 w-3.5" /> Light
            </Button>
          </div>
        </div>
      </Card>

      <Card className="space-y-4">
        <CardHeader>
          <CardTitle>Data & Storage</CardTitle>
        </CardHeader>
        <p className="text-body-sm text-on-surface-variant">
          Stock Master Pro stores portfolio, competitor, and trend data in a local SQLite database via Prisma.
          A browser localStorage fallback is used for lightweight UI state (theme, filters) so the app keeps
          working even if the API is briefly unreachable.
        </p>
      </Card>
    </div>
  );
}
