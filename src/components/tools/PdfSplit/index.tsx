"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  Download,
  FileText,
  RotateCcw,
  Scissors,
  Upload,
} from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/client-utils";
import { cardClass, dropZoneClass, inputClass, labelClass, primaryButton, secondaryButton } from "../ui";

function parseRange(value: string, pageCount: number): number[] {
  const pages: number[] = [];
  const seen = new Set<number>();

  for (const chunk of value.split(",")) {
    const part = chunk.trim();
    if (!part) continue;

    const match = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (match) {
      const start = Number(match[1]);
      const end = Number(match[2]);
      if (start > end) throw new Error(`Page range "${part}" is backwards.`);
      if (start < 1 || end > pageCount) {
        throw new Error(`Page range "${part}" is outside 1–${pageCount}.`);
      }
      for (let page = start; page <= end; page += 1) {
        if (!seen.has(page)) {
          seen.add(page);
          pages.push(page);
        }
      }
      continue;
    }

    if (!/^\d+$/.test(part)) {
      throw new Error(`"${part}" is not a page number or range.`);
    }
    const page = Number(part);
    if (page < 1 || page > pageCount) {
      throw new Error(`Page ${page} is outside 1–${pageCount}.`);
    }
    if (!seen.has(page)) {
      seen.add(page);
      pages.push(page);
    }
  }

  if (pages.length === 0) throw new Error("Enter at least one page to keep.");
  return pages;
}

export default function PdfSplit() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [range, setRange] = useState("1");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; url: string; name: string; pages: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    if (result) URL.revokeObjectURL(result.url);
    setFile(null);
    setPageCount(0);
    setRange("1");
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onFile = async (next: File) => {
    if (!(next.type === "application/pdf" || next.name.toLowerCase().endsWith(".pdf"))) {
      setError("Please choose a PDF file.");
      return;
    }
    setError(null);
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
    setBusy(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const source = await PDFDocument.load(await next.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const count = source.getPageCount();
      setFile(next);
      setPageCount(count);
      setRange(count > 1 ? `1-${count}` : "1");
    } catch (err) {
      setFile(null);
      setPageCount(0);
      setError(
        err instanceof Error
          ? `Could not read that PDF: ${err.message}`
          : "Could not read that PDF. It may be encrypted or corrupted."
      );
    } finally {
      setBusy(false);
    }
  };

  const clearResult = () => {
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
  };

  const split = async () => {
    if (!file) return;
    setError(null);
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
    setBusy(true);
    try {
      const pages = parseRange(range, pageCount);
      const { PDFDocument } = await import("pdf-lib");
      const source = await PDFDocument.load(await file.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const output = await PDFDocument.create();
      const copied = await output.copyPages(
        source,
        pages.map((page) => page - 1)
      );
      copied.forEach((page) => output.addPage(page));
      const saved = await output.save();
      const blob = new Blob([new Uint8Array(saved)], { type: "application/pdf" });
      const base = file.name.replace(/\.pdf$/i, "") || "document";
      setResult({
        blob,
        url: URL.createObjectURL(blob),
        name: `${base}-pages-${pages[0]}-${pages[pages.length - 1]}.pdf`,
        pages: pages.length,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not split that PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {!file ? (
        <div
          onClick={() => inputRef.current?.click()}
          className={dropZoneClass}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const next = event.dataTransfer.files?.[0];
            if (next) void onFile(next);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              const next = event.target.files?.[0];
              if (next) void onFile(next);
            }}
            className="hidden"
          />
          <Upload size={30} className="text-accent" />
          <div>
            <p className="text-base font-semibold text-ink">Choose a PDF to split</p>
            <p className="mt-1 text-sm text-ink-muted">Click to browse</p>
          </div>
        </div>
      ) : (
        <div className={cardClass}>
          <div className="mb-5 flex items-center gap-3">
            <FileText size={22} className="text-accent" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-ink-faint">
                {pageCount} page{pageCount === 1 ? "" : "s"} · {formatBytes(file.size)}
              </p>
            </div>
          </div>

          <label className={labelClass} htmlFor="pdf-range">
            Pages to keep
          </label>
          <input
            id="pdf-range"
            type="text"
            value={range}
            onChange={(event) => {
              setRange(event.target.value);
              clearResult();
            }}
            placeholder={`e.g. 1-3,5 (1–${pageCount})`}
            className={inputClass}
          />
          <p className="mt-2 text-xs text-ink-faint">
            Use commas for separate pages and a hyphen for ranges.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {result ? (
          <>
            <button
              onClick={() => downloadBlob(result.blob, result.name)}
              className={primaryButton}
            >
              <Download size={17} /> Download {result.pages} page{result.pages === 1 ? "" : "s"}
            </button>
            <button onClick={reset} className={secondaryButton}>
              <RotateCcw size={17} /> Split another
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => void split()}
              disabled={busy || !file}
              className={primaryButton}
            >
              {busy ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Working…
                </>
              ) : (
                <>
                  <Scissors size={17} /> Split PDF
                </>
              )}
            </button>
            {file && (
              <button onClick={reset} className={secondaryButton}>
                <RotateCcw size={17} /> Cancel
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
