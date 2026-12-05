"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, Download, RotateCcw, Shrink, Upload } from "lucide-react";
import { downloadUrl, formatBytes, loadImage } from "@/lib/client-utils";
import {
  cardClass,
  dropZoneClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from "../ui";

type Format = "image/png" | "image/jpeg" | "image/webp";

const FORMATS: { value: Format; label: string; ext: string }[] = [
  { value: "image/webp", label: "WebP", ext: "webp" },
  { value: "image/jpeg", label: "JPG", ext: "jpg" },
  { value: "image/png", label: "PNG", ext: "png" },
];

export default function ImageResizer() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<Format>("image/webp");
  const [quality, setQuality] = useState(85);
  const [result, setResult] = useState<{ url: string; size: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (result) URL.revokeObjectURL(result.url);
    setFile(null);
    setPreviewUrl(null);
    setNatural(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onFile = async (next: File) => {
    if (!next.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (result) URL.revokeObjectURL(result.url);
    setError(null);
    setResult(null);
    setFile(next);
    const url = URL.createObjectURL(next);
    setPreviewUrl(url);
    try {
      const img = await loadImage(url);
      const w = img.naturalWidth || 1000;
      const h = img.naturalHeight || 1000;
      setNatural({ width: w, height: h });
      setWidth(w);
      setHeight(h);
    } catch {
      setError("That image could not be loaded.");
    }
  };

  const clearResult = () => {
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
  };

  const changeWidth = (value: number) => {
    const next = Math.max(1, Math.round(value || 1));
    setWidth(next);
    if (lockRatio && natural) {
      setHeight(Math.max(1, Math.round((next * natural.height) / natural.width)));
    }
    clearResult();
  };

  const changeHeight = (value: number) => {
    const next = Math.max(1, Math.round(value || 1));
    setHeight(next);
    if (lockRatio && natural) {
      setWidth(Math.max(1, Math.round((next * natural.width) / natural.height)));
    }
    clearResult();
  };

  const resize = async () => {
    if (!previewUrl || !file) return;
    setBusy(true);
    setError(null);
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
    try {
      const img = await loadImage(previewUrl);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format, quality / 100)
      );
      if (!blob) throw new Error("The browser could not encode this image.");
      setResult({ url: URL.createObjectURL(blob), size: blob.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Resize failed.");
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!result || !file) return;
    const ext = FORMATS.find((item) => item.value === format)?.ext ?? "webp";
    const base = file.name.replace(/\.[^.]+$/, "") || "image";
    downloadUrl(result.url, `${base}-${width}x${height}.${ext}`);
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
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event: DragEvent<HTMLDivElement>) => {
            event.preventDefault();
            setDragOver(false);
            const next = event.dataTransfer.files?.[0];
            if (next) void onFile(next);
          }}
          onClick={() => inputRef.current?.click()}
          className={`${dropZoneClass} ${dragOver ? "border-accent bg-accent-bg/50" : ""}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              const next = event.target.files?.[0];
              if (next) void onFile(next);
            }}
            className="hidden"
          />
          <Upload size={30} className="text-accent" />
          <div>
            <p className="text-base font-semibold text-ink">Drop an image to resize</p>
            <p className="mt-1 text-sm text-ink-muted">or click to browse</p>
          </div>
        </div>
      ) : (
        <>
          <div className={cardClass}>
            <div className="mb-5 flex min-h-48 items-center justify-center overflow-hidden rounded-xl bg-warm-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={result?.url ?? previewUrl ?? ""}
                alt={file.name}
                className="max-h-80 w-auto object-contain"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="resize-width">
                  Width (px)
                </label>
                <input
                  id="resize-width"
                  type="number"
                  min={1}
                  value={width}
                  onChange={(event) => changeWidth(Number(event.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="resize-height">
                  Height (px)
                </label>
                <input
                  id="resize-height"
                  type="number"
                  min={1}
                  value={height}
                  onChange={(event) => changeHeight(Number(event.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="resize-format">
                  Output format
                </label>
                <select
                  id="resize-format"
                  value={format}
                  onChange={(event) => {
                    setFormat(event.target.value as Format);
                    clearResult();
                  }}
                  className={inputClass}
                >
                  {FORMATS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="resize-quality">
                  Quality — {quality}%
                </label>
                <input
                  id="resize-quality"
                  type="range"
                  min={5}
                  max={100}
                  value={quality}
                  onChange={(event) => {
                    setQuality(Number(event.target.value));
                    clearResult();
                  }}
                  disabled={format === "image/png"}
                  className="w-full accent-accent disabled:opacity-40"
                />
              </div>
            </div>

            <label className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
              <input
                type="checkbox"
                checked={lockRatio}
                onChange={(event) => setLockRatio(event.target.checked)}
                className="h-4 w-4 accent-accent"
              />
              Keep aspect ratio
            </label>

            <p className="mt-4 text-xs text-ink-faint">
              Original: {natural ? `${natural.width} × ${natural.height}` : "—"} ·{" "}
              {formatBytes(file.size)}
              {result ? ` → ${formatBytes(result.size)}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {result ? (
              <>
                <button onClick={download} className={primaryButton}>
                  <Download size={17} /> Download
                </button>
                <button onClick={reset} className={secondaryButton}>
                  <RotateCcw size={17} /> Resize another
                </button>
              </>
            ) : (
              <>
                <button onClick={() => void resize()} disabled={busy} className={primaryButton}>
                  {busy ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Resizing…
                    </>
                  ) : (
                    <>
                      <Shrink size={17} /> Resize image
                    </>
                  )}
                </button>
                <button onClick={reset} className={secondaryButton}>
                  <RotateCcw size={17} /> Cancel
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
