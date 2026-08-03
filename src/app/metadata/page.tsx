"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { MARKETPLACES } from "@/types";
import type { MetadataResult } from "@/types";
import { downloadCsvClientSide } from "@/lib/csv";
import { Sparkles, Copy, Download, Save, AlertTriangle } from "lucide-react";

export default function MetadataGeneratorPage() {
  const [form, setForm] = useState({
    topic: "Ramadan Kareem Vector Background",
    style: "Islamic Pattern",
    marketplace: "ADOBE_STOCK",
    keywordCount: 49,
    language: "English",
    commercialUse: true,
  });
  const [result, setResult] = useState<MetadataResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function generate(save = false) {
    setLoading(true);
    setSaved(false);
    const res = await fetch("/api/metadata", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, save }),
    });
    const data = await res.json();
    setResult(data);
    setLoading(false);
    if (save) setSaved(true);
  }

  function copyAll() {
    if (!result) return;
    const text = `Title: ${result.title}\n\nDescription: ${result.description}\n\nKeywords: ${result.keywords.join(", ")}`;
    navigator.clipboard.writeText(text);
  }

  function exportCsv() {
    if (!result) return;
    const csv = `title,keywords,description,category\n"${result.title.replace(/"/g, '""')}","${result.keywords.join(", ")}","${result.description.replace(/"/g, '""')}","${result.adobeCategory}"`;
    downloadCsvClientSide("\uFEFF" + csv, "metadata-export.csv");
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
      <Card className="h-fit space-y-4">
        <CardHeader>
          <CardTitle>Auto Metadata Generator</CardTitle>
        </CardHeader>

        <div>
          <label className="mb-1 block text-body-sm text-on-surface-variant">Topic</label>
          <Input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-body-sm text-on-surface-variant">Style</label>
          <Input value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })} placeholder="Flat, 3D, Watercolor…" />
        </div>
        <div>
          <label className="mb-1 block text-body-sm text-on-surface-variant">Marketplace</label>
          <Select value={form.marketplace} onChange={(e) => setForm({ ...form, marketplace: e.target.value })}>
            {MARKETPLACES.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-body-sm text-on-surface-variant">Number of Keywords ({form.keywordCount})</label>
          <input
            type="range"
            min={10}
            max={49}
            value={form.keywordCount}
            onChange={(e) => setForm({ ...form, keywordCount: Number(e.target.value) })}
            className="w-full accent-primary"
          />
        </div>
        <div>
          <label className="mb-1 block text-body-sm text-on-surface-variant">Language</label>
          <Select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
            <option>English</option>
            <option>Bangla</option>
            <option>Spanish</option>
            <option>French</option>
            <option>Arabic</option>
          </Select>
        </div>
        <div className="flex items-center justify-between">
          <label className="text-body-sm text-on-surface-variant">Commercial Use</label>
          <button
            onClick={() => setForm({ ...form, commercialUse: !form.commercialUse })}
            className={`h-6 w-11 rounded-full transition-colors ${form.commercialUse ? "bg-primary" : "bg-surface-container-high"}`}
          >
            <span
              className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white transition-transform ${form.commercialUse ? "translate-x-5" : "translate-x-0.5"}`}
            />
          </button>
        </div>

        <Button className="w-full" onClick={() => generate(false)} disabled={loading || !form.topic}>
          <Sparkles className="h-4 w-4" />
          {loading ? "Generating…" : "Generate Metadata"}
        </Button>
      </Card>

      <Card className="space-y-5">
        <CardHeader>
          <CardTitle>Output</CardTitle>
          {result && (
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={copyAll}>
                <Copy className="h-3.5 w-3.5" /> Copy All
              </Button>
              <Button size="sm" variant="ghost" onClick={exportCsv}>
                <Download className="h-3.5 w-3.5" /> Export CSV
              </Button>
              <Button size="sm" variant="secondary" onClick={() => generate(true)}>
                <Save className="h-3.5 w-3.5" /> {saved ? "Saved ✓" : "Save to Portfolio"}
              </Button>
            </div>
          )}
        </CardHeader>

        {!result ? (
          <p className="text-body-sm text-on-surface-variant">
            Fill out the form and click Generate Metadata to produce an SEO title, description, and up to 49
            ranked commercial keywords.
          </p>
        ) : (
          <div className="space-y-5">
            <div>
              <p className="mb-1 text-body-sm text-on-surface-variant">SEO Title ({result.title.length} chars)</p>
              <p className="rounded-lg border border-outline-variant bg-surface-container-low p-3 text-body-lg text-on-surface">
                {result.title}
              </p>
            </div>
            <div>
              <p className="mb-1 text-body-sm text-on-surface-variant">Professional Description</p>
              <p className="rounded-lg border border-outline-variant bg-surface-container-low p-3 text-body-md text-on-surface">
                {result.description}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg border border-outline-variant p-3 text-center">
                <p className="font-data text-headline-sm text-primary">{result.keywords.length}</p>
                <p className="text-body-sm text-on-surface-variant">Keywords</p>
              </div>
              <div className="rounded-lg border border-outline-variant p-3 text-center">
                <p className="font-data text-headline-sm text-secondary">{result.keywordScore}</p>
                <p className="text-body-sm text-on-surface-variant">Keyword Score</p>
              </div>
              <div className="rounded-lg border border-outline-variant p-3 text-center">
                <p className="truncate text-body-sm text-on-surface">{result.adobeCategory}</p>
                <p className="text-body-sm text-on-surface-variant">Adobe Category</p>
              </div>
              <div className="rounded-lg border border-outline-variant p-3 text-center">
                <p className="truncate text-body-sm text-on-surface">{result.shutterstockCategories.join(", ")}</p>
                <p className="text-body-sm text-on-surface-variant">Shutterstock Categories</p>
              </div>
            </div>

            {result.duplicateKeywords.length > 0 && (
              <div className="flex items-start gap-2 rounded-lg border border-tertiary/30 bg-tertiary/10 p-3 text-body-sm text-tertiary">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Duplicate keywords detected: {result.duplicateKeywords.join(", ")}</span>
              </div>
            )}

            <div>
              <p className="mb-2 text-body-sm text-on-surface-variant">Keywords (ordered by importance)</p>
              <div className="flex flex-wrap gap-1.5">
                {result.keywords.map((k, i) => (
                  <Badge key={k + i} variant={i < 10 ? "default" : "outline"}>
                    {i + 1}. {k}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
