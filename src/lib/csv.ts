import Papa from "papaparse";
import type { PortfolioFileDTO } from "@/types";

/** Escape + wrap a CSV field per RFC4180 rules. */
function escapeField(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCsv(headers: string[], rows: (string | number)[][]): string {
  const lines = [headers.map(escapeField).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeField).join(","));
  }
  return lines.join("\r\n");
}

/** UTF-8 BOM so Excel opens exports with correct encoding. */
const BOM = "\uFEFF";

export type CsvFormat = "adobe" | "freepik" | "vecteezy" | "shutterstock";

const CATEGORY_FALLBACK = "Business";

export function buildExportCsv(format: CsvFormat, files: PortfolioFileDTO[]): string {
  const keywordsOf = (f: PortfolioFileDTO) =>
    f.keywordsText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean)
      .join(", ");

  switch (format) {
    case "adobe": {
      const headers = ["filename", "title", "keywords", "category", "release"];
      const rows = files.map((f) => [
        f.filename,
        f.title,
        keywordsOf(f),
        f.categoryName || CATEGORY_FALLBACK,
        "",
      ]);
      return BOM + buildCsv(headers, rows);
    }
    case "freepik": {
      const headers = ["filename", "title", "description", "tags", "category"];
      const rows = files.map((f) => [
        f.filename,
        f.title,
        `Professional ${f.title.toLowerCase()} design, high resolution, commercial license ready.`,
        keywordsOf(f),
        f.categoryName || CATEGORY_FALLBACK,
      ]);
      return BOM + buildCsv(headers, rows);
    }
    case "vecteezy": {
      const headers = ["filename", "title", "description", "keywords"];
      const rows = files.map((f) => [
        f.filename,
        f.title,
        `${f.title} - premium editable vector asset for commercial use.`,
        keywordsOf(f),
      ]);
      return BOM + buildCsv(headers, rows);
    }
    case "shutterstock": {
      const headers = ["filename", "description", "keywords", "categories"];
      const rows = files.map((f) => [
        f.filename,
        f.title,
        keywordsOf(f),
        f.categoryName || CATEGORY_FALLBACK,
      ]);
      return BOM + buildCsv(headers, rows);
    }
    default:
      throw new Error(`Unknown CSV format: ${format}`);
  }
}

export interface ParsedCsvRow {
  filename: string;
  title: string;
  description?: string;
  keywords: string;
  category?: string;
}

export function parseImportCsv(fileText: string, format: CsvFormat): ParsedCsvRow[] {
  const clean = fileText.replace(/^\uFEFF/, "");
  const parsed = Papa.parse<Record<string, string>>(clean, {
    header: true,
    skipEmptyLines: true,
  });

  return parsed.data.map((row) => {
    switch (format) {
      case "adobe":
        return {
          filename: row.filename || "",
          title: row.title || "",
          keywords: row.keywords || "",
          category: row.category || "",
        };
      case "freepik":
        return {
          filename: row.filename || "",
          title: row.title || "",
          description: row.description || "",
          keywords: row.tags || "",
          category: row.category || "",
        };
      case "vecteezy":
        return {
          filename: row.filename || "",
          title: row.title || "",
          description: row.description || "",
          keywords: row.keywords || "",
        };
      case "shutterstock":
        return {
          filename: row.filename || "",
          title: row.description || "",
          keywords: row.keywords || "",
          category: row.categories || "",
        };
      default:
        throw new Error(`Unknown CSV format: ${format}`);
    }
  });
}

export function downloadCsvClientSide(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const CSV_FORMAT_LABELS: Record<CsvFormat, string> = {
  adobe: "Adobe Stock",
  freepik: "Freepik",
  vecteezy: "Vecteezy",
  shutterstock: "Shutterstock",
};
