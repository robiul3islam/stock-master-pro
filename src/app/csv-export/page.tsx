"use client";

import { useRef, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { downloadCsvClientSide, CSV_FORMAT_LABELS, CsvFormat } from "@/lib/csv";
import { FileDown, CheckCircle2 } from "lucide-react";

const FORMATS: { key: CsvFormat; headers: string; color: string }[] = [
  { key: "adobe", headers: "filename, title, keywords, category, release", color: "#ff0000" },
  { key: "freepik", headers: "filename, title, description, tags, category", color: "#02b1fe" },
  { key: "vecteezy", headers: "filename, title, description, keywords", color: "#fbbf24" },
  { key: "shutterstock", headers: "filename, description, keywords, categories", color: "#ee2b26" },
];

export default function CsvExportPage() {
  const [exporting, setExporting] = useState<CsvFormat | null>(null);
  const [importFormat, setImportFormat] = useState<CsvFormat>("adobe");
  const [importResult, setImportResult] = useState<number | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleExport(format: CsvFormat) {
    setExporting(format);
    const res = await fetch("/api/csv/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format }),
    });
    const csv = await res.text();
    downloadCsvClientSide(csv, `${format}-export.csv`);
    setExporting(null);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    const csvText = await file.text();
    const res = await fetch("/api/csv/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format: importFormat, csvText }),
    });
    const data = await res.json();
    setImportResult(data.imported);
    setImporting(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg font-geist text-on-surface">CSV Import / Export Engine</h1>
        <p className="text-body-md text-on-surface-variant">
          Marketplace-ready CSVs with UTF-8 BOM, correct quote escaping, and multi-row export.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {FORMATS.map((f) => (
          <Card key={f.key} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: f.color }} />
              <p className="text-body-lg font-geist text-on-surface">{CSV_FORMAT_LABELS[f.key]}</p>
            </div>
            <p className="font-data text-body-sm text-on-surface-variant">{f.headers}</p>
            <Button onClick={() => handleExport(f.key)} disabled={exporting === f.key} className="mt-auto">
              <FileDown className="h-4 w-4" />
              {exporting === f.key ? "Exporting…" : `Export ${CSV_FORMAT_LABELS[f.key]} CSV`}
            </Button>
          </Card>
        ))}
      </div>

      <Card className="space-y-4">
        <CardHeader>
          <CardTitle>Import Existing CSV</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select value={importFormat} onChange={(e) => setImportFormat(e.target.value as CsvFormat)} className="sm:w-56">
            {FORMATS.map((f) => (
              <option key={f.key} value={f.key}>{CSV_FORMAT_LABELS[f.key]} format</option>
            ))}
          </Select>
          <input ref={fileInputRef} type="file" accept=".csv" onChange={handleImport} className="text-body-sm text-on-surface-variant" />
          {importing && <span className="text-body-sm text-on-surface-variant">Importing…</span>}
          {importResult !== null && (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" /> Imported {importResult} rows
            </Badge>
          )}
        </div>
        <p className="text-body-sm text-on-surface-variant">
          Imported rows land in Portfolio as <Badge variant="warning">PENDING</Badge> for review.
        </p>
      </Card>
    </div>
  );
}
