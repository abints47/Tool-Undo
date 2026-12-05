"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, Download, RotateCcw, Upload } from "lucide-react";
import { downloadUrl, formatBytes } from "@/lib/client-utils";
import { cardClass, dropZoneClass, primaryButton, secondaryButton } from "../ui";

export default function HeicToJpg() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{ url: string; blob: Blob; size: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    if (result) URL.revokeObjectURL(result.url);
    setFile(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const convert = async (next: File) => {
    const supported =
      /\.(heic|heif)$/i.test(next.name) ||
      next.type === "image/heic" ||
      next.type === "image/heif" ||
      next.type === "";
    if (!supported) {
      setError("Please choose a HEIC or HEIF photo.");
      return;
    }

    setError(null);
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
    setFile(next);
    setBusy(true);

    try {
      // heic2any ships a WASM decoder — load it only for this tool.
      const heic2any = (await import("heic2any")).default;
      const converted = await heic2any({
        blob: next,
        toType: "image/jpeg",
        quality: 0.92,
      });
      const blob = Array.isArray(converted) ? converted[0] : converted;
      setResult({
        blob,
        size: blob.size,
        url: URL.createObjectURL(blob),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not convert that photo: ${err.message}`
          : "Could not convert that photo. Only HEIC/HEIF images are supported."
      );
    } finally {
      setBusy(false);
    }
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0];
    if (next) void convert(next);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    const next = event.dataTransfer.files?.[0];
    if (next) void convert(next);
  };

  const download = () => {
    if (!result) return;
    const base = file?.name.replace(/\.(heic|heif)$/i, "") || "photo";
    downloadUrl(result.url, `${base}.jpg`);
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {!file || (!result && !busy) ? (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`${dropZoneClass} ${dragOver ? "border-accent bg-accent-bg/50" : ""}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".heic,.heif,image/heic,image/heif"
            onChange={onChange}
            className="hidden"
          />
          <Upload size={30} className="text-accent" />
          <div>
            <p className="text-base font-semibold text-ink">Drop a HEIC photo</p>
            <p className="mt-1 text-sm text-ink-muted">or click to browse</p>
          </div>
          <p className="text-xs text-ink-faint">HEIC / HEIF from iPhone</p>
        </div>
      ) : null}

      {busy && (
        <div className={cardClass}>
          <div className="flex items-center gap-3 text-sm text-ink-muted">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            Decoding {file?.name} locally — the first run also downloads the decoder…
          </div>
        </div>
      )}

      {result && (
        <div className={cardClass}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.url}
            alt="Converted JPG preview"
            className="mx-auto max-h-80 w-auto rounded-xl object-contain"
          />
          <p className="mt-4 text-xs text-ink-faint">
            {file?.name} · {file ? formatBytes(file.size) : ""} → {formatBytes(result.size)}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {result ? (
          <>
            <button onClick={download} className={primaryButton}>
              <Download size={17} /> Download JPG
            </button>
            <button onClick={reset} className={secondaryButton}>
              <RotateCcw size={17} /> Convert another
            </button>
          </>
        ) : file && !busy ? (
          <button onClick={reset} className={secondaryButton}>
            <RotateCcw size={17} /> Start over
          </button>
        ) : null}
      </div>
    </div>
  );
}
