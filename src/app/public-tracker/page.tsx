"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Search, AlertCircle, Plus } from "lucide-react";

export default function PublicTrackerPage() {
  const [url, setUrl] = useState("https://stock.adobe.com/contributor/213402242/abu");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  async function lookup() {
    setLoading(true);
    setAdded(false);
    const res = await fetch("/api/public-tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    setResult(await res.json());
    setLoading(false);
  }

  async function addToWatchlist() {
    setAdding(true);
    await fetch("/api/competitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    setAdding(false);
    setAdded(true);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg font-geist text-on-surface">Public Portfolio Intelligence Tracker</h1>
        <p className="text-body-md text-on-surface-variant">
          Paste any public contributor profile URL to extract visible portfolio signals.
        </p>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://stock.adobe.com/contributor/…" />
          <Button onClick={lookup} disabled={loading || !url}>
            <Search className="h-4 w-4" /> {loading ? "Analyzing…" : "Analyze Profile"}
          </Button>
        </div>
        <div className="flex items-start gap-2 rounded-lg border border-tertiary/30 bg-tertiary/10 p-3 text-body-sm text-tertiary">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Downloads and earnings are NOT available from public contributor portfolios — only visible asset
            counts, titles, and upload cadence can be observed here.
          </span>
        </div>
      </Card>

      {result && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-1">
            <CardHeader>
              <CardTitle>Contributor Snapshot</CardTitle>
            </CardHeader>
            <div className="flex items-center gap-3">
              <img src={result.profile.coverUrl} className="h-16 w-16 rounded-lg object-cover" />
              <div>
                <p className="text-body-lg text-on-surface">{result.profile.contributorName}</p>
                <p className="text-body-sm text-on-surface-variant">ID: {result.profile.contributorId}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-body-sm">
              <Row label="Marketplace" value={result.profile.marketplace || "Unrecognized URL pattern"} />
              <Row label="Visible Asset Count" value={result.profile.assetCount.toLocaleString()} />
              <Row label="Upload Frequency" value={result.profile.uploadFrequency} />
              <Row label="Main Design Style" value={result.profile.designStyle} />
              <Row label="Dominant Categories" value={result.profile.dominantCategories.join(", ")} />
            </dl>
            <Button className="mt-4 w-full" variant="secondary" onClick={addToWatchlist} disabled={adding}>
              <Plus className="h-4 w-4" /> {added ? "Added ✓" : adding ? "Adding…" : "Add to Watchlist"}
            </Button>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Latest Uploaded Files (visible titles)</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {result.profile.recentTitles.map((t: any) => (
                <div key={t.id} className="rounded-lg border border-outline-variant p-2">
                  <div className="mb-1 aspect-video w-full rounded-md bg-surface-container-high" />
                  <p className="truncate text-body-sm text-on-surface">{t.title}</p>
                  <p className="text-body-sm text-on-surface-variant">{t.id}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="xl:col-span-3">
            <CardHeader>
              <CardTitle>SEO Pattern Analyzer</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="mb-2 text-body-sm text-on-surface-variant">Common Commercial Words</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.seo.commonWords.map((w: any) => (
                    <Badge key={w.word} variant={w.count > 0 ? "default" : "outline"}>
                      {w.word} {w.count > 0 ? `(${w.count})` : ""}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-body-sm text-on-surface-variant">Most Repeated Keywords</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.seo.mostRepeatedKeywords.map((w: string) => (
                    <Badge key={w} variant="outline">{w}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-body-sm text-on-surface-variant">Seasonal Keyword Usage</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.seo.seasonalKeywordsFound.length ? (
                    result.seo.seasonalKeywordsFound.map((w: string) => <Badge key={w} variant="success">{w}</Badge>)
                  ) : (
                    <span className="text-body-sm text-on-surface-variant">None detected in sample</span>
                  )}
                </div>
              </div>
              <div>
                <p className="mb-2 text-body-sm text-on-surface-variant">Title Length Average</p>
                <p className="font-data text-headline-sm text-on-surface">{result.seo.averageTitleLength} chars</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between border-b border-border-subtle/50 py-1.5">
      <span className="text-on-surface-variant">{label}</span>
      <span className="text-on-surface">{value}</span>
    </div>
  );
}
