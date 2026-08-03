"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { MARKETPLACES } from "@/types";
import { UploadCloud, CheckCircle2 } from "lucide-react";

interface Category {
  id: string;
  name: string;
}

export default function UploadManagerPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    filename: "",
    title: "",
    marketplace: "ADOBE_STOCK",
    categoryId: "",
    status: "PENDING",
    keywordsText: "",
    coverSeed: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories);
  }, []);

  const coverUrl = `https://picsum.photos/seed/${encodeURIComponent(form.coverSeed || form.filename || "preview")}/400/300`;

  async function submit() {
    setSubmitting(true);
    setSuccess(false);
    await fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        categoryId: form.categoryId || null,
        coverUrl,
      }),
    });
    setSubmitting(false);
    setSuccess(true);
    setForm({ filename: "", title: "", marketplace: "ADOBE_STOCK", categoryId: "", status: "PENDING", keywordsText: "", coverSeed: "" });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-headline-lg font-geist text-on-surface">Upload Manager</h1>
        <p className="text-body-md text-on-surface-variant">
          Register a new file record with cover preview, EPS/JPG/PNG links, and metadata.
        </p>
      </div>

      <Card className="space-y-4">
        <CardHeader>
          <CardTitle>New File Record</CardTitle>
        </CardHeader>

        <div className="flex gap-4">
          <img src={coverUrl} className="h-24 w-32 shrink-0 rounded-lg object-cover" alt="cover preview" />
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-body-sm text-on-surface-variant">Filename</label>
              <Input value={form.filename} onChange={(e) => setForm({ ...form, filename: e.target.value })} placeholder="ramadan-vector-01.eps" />
            </div>
            <div>
              <label className="mb-1 block text-body-sm text-on-surface-variant">Title</label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ramadan Kareem Vector Background" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-body-sm text-on-surface-variant">Marketplace</label>
            <Select value={form.marketplace} onChange={(e) => setForm({ ...form, marketplace: e.target.value })}>
              {MARKETPLACES.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-body-sm text-on-surface-variant">Category</label>
            <Select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-body-sm text-on-surface-variant">Approval Status</label>
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </Select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-body-sm text-on-surface-variant">Keywords (comma separated)</label>
          <Input
            value={form.keywordsText}
            onChange={(e) => setForm({ ...form, keywordsText: e.target.value })}
            placeholder="ramadan, islamic, vector, background, eid"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button onClick={submit} disabled={submitting || !form.filename || !form.title}>
            <UploadCloud className="h-4 w-4" />
            {submitting ? "Saving…" : "Add to Portfolio"}
          </Button>
          {success && (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" /> Saved
            </Badge>
          )}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bulk Import</CardTitle>
        </CardHeader>
        <p className="text-body-sm text-on-surface-variant">
          For adding many files at once, use the CSV Import tool on the{" "}
          <a href="/csv-export" className="text-primary hover:underline">CSV Export page</a> — it accepts Adobe,
          Freepik, Vecteezy, and Shutterstock formatted CSVs.
        </p>
      </Card>
    </div>
  );
}
