"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  Layers,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/client-utils";
import {
  cardClass,
  dropZoneClass,
  primaryButton,
  secondaryButton,
} from "../ui";

type Entry = { id: string; file: File };

export default function PdfMerge() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; url: string; name: string } | null>(
    null
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const valid = Array.from(files).filter(
      (file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
    );
    if (valid.length !== files.length) {
      setError("Only PDF files can be merged. Other files were skipped.");
    } else {
      setError(null);
    }
    setResult((previous) => {
      if (previous) URL.revokeObjectURL(previous.url);
      return null;
    });
    setEntries((previous) => [
      ...previous,
      ...valid.map((file) => ({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
        file,
      })),
    ]);
  };

  const move = (index: number, direction: -1 | 1) => {
    setEntries((previous) => {
      const next = [...previous];
      const target = index + direction;
      if (target < 0 || target >= next.length) return previous;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const remove = (id: string) => {
    setEntries((previous) => previous.filter((entry) => entry.id !== id));
  };

  const reset = () => {
    if (result) URL.revokeObjectURL(result.url);
    setEntries([]);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const merge = async () => {
    if (entries.length < 2) {
      setError("Add at least two PDF files to merge.");
      return;
    }
    setBusy(true);
    setError(null);
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);

    try {
      const { PDFDocument } = await import("pdf-lib");
      const merged = await PDFDocument.create();

      for (const entry of entries) {
        const bytes = await entry.file.arrayBuffer();
        const source = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const pages = await merged.copyPages(source, source.getPageIndices());
        pages.forEach((page) => merged.addPage(page));
      }

      const saved = await merged.save();
      const buffer = new Uint8Array(saved);
      const blob = new Blob([buffer], { type: "application/pdf" });
      const name = `merged-${entries.length}-files.pdf`;
      setResult({ blob, url: URL.createObjectURL(blob), name });
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not merge those PDFs: ${err.message}`
          : "Could not merge those PDFs. One of them may be encrypted or corrupted."
      );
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

      <div
        onClick={() => inputRef.current?.click()}
        className={dropZoneClass}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          addFiles(event.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          onChange={(event: ChangeEvent<HTMLInputElement>) => addFiles(event.target.files)}
          className="hidden"
        />
        <Upload size={30} className="text-accent" />
        <div>
          <p className="text-base font-semibold text-ink">Add PDF files</p>
          <p className="mt-1 text-sm text-ink-muted">
            Click to browse or drop several PDFs here
          </p>
        </div>
      </div>

      {entries.length > 0 && (
        <div className={cardClass}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Layers size={16} className="text-accent" />
              {entries.length} file{entries.length === 1 ? "" : "s"} — top to bottom
            </h2>
            <span className="text-xs text-ink-faint">
              {formatBytes(entries.reduce((sum, entry) => sum + entry.file.size, 0))}
            </span>
          </div>

          <ul className="space-y-2">
            {entries.map((entry, index) => (
              <li
                key={entry.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-warm-50/60 px-3 py-2.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-xs font-bold text-accent">
                  {index + 1}
                </span>
                <FileText size={16} className="shrink-0 text-ink-faint" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink" title={entry.file.name}>
                    {entry.file.name}
                  </p>
                  <p className="text-xs text-ink-faint">{formatBytes(entry.file.size)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="Move up"
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-warm-200/60 hover:text-ink disabled:opacity-30"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    onClick={() => move(index, 1)}
                    disabled={index === entries.length - 1}
                    aria-label="Move down"
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-warm-200/60 hover:text-ink disabled:opacity-30"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    onClick={() => remove(entry.id)}
                    aria-label={`Remove ${entry.file.name}`}
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {result ? (
          <>
            <button
              onClick={() => downloadBlob(result.blob, result.name)}
              className={primaryButton}
            >
              <Download size={17} /> Download merged PDF
            </button>
            <button onClick={reset} className={secondaryButton}>
              <RotateCcw size={17} /> Start over
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => void merge()}
              disabled={busy || entries.length < 2}
              className={primaryButton}
            >
              {busy ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Merging…
                </>
              ) : (
                <>
                  <Layers size={17} /> Merge PDFs
                </>
              )}
            </button>
            {entries.length > 0 && (
              <button onClick={reset} className={secondaryButton}>
                <RotateCcw size={17} /> Clear
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
