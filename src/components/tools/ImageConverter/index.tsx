"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, Download, Image as ImageIcon, RotateCcw, Upload } from "lucide-react";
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
  { value: "image/png", label: "PNG", ext: "png" },
  { value: "image/jpeg", label: "JPG", ext: "jpg" },
  { value: "image/webp", label: "WebP", ext: "webp" },
];

export default function ImageConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<Format>("image/webp");
  const [quality, setQuality] = useState(85);
  const [result, setResult] = useState<{ url: string; size: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearResult = () => {
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (result) URL.revokeObjectURL(result.url);
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onFile = (next: File) => {
    if (!next.type.startsWith("image/")) {
      setError("Please choose an image file (PNG, JPG, WebP, GIF, BMP or SVG).");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (result) URL.revokeObjectURL(result.url);
    setError(null);
    setResult(null);
    setFile(next);
    setPreviewUrl(URL.createObjectURL(next));
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0];
    if (next) onFile(next);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    const next = event.dataTransfer.files?.[0];
    if (next) onFile(next);
  };

  const convert = async () => {
    if (!previewUrl || !file) return;
    setBusy(true);
    setError(null);
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);

    try {
      const img = await loadImage(previewUrl);
      const width = img.naturalWidth || 1000;
      const height = img.naturalHeight || 1000;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");

      // JPEG has no alpha channel — paint a white background first.
      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format, quality / 100)
      );
      if (!blob) throw new Error("The browser could not encode this image.");
      setResult({ url: URL.createObjectURL(blob), size: blob.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed.");
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!result || !file) return;
    const ext = FORMATS.find((item) => item.value === format)?.ext ?? "png";
    const base = file.name.replace(/\.[^.]+$/, "") || "image";
    downloadUrl(result.url, `${base}.${ext}`);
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
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`${dropZoneClass} ${dragOver ? "border-accent bg-accent-bg/50" : ""}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={onChange}
            className="hidden"
          />
          <Upload size={30} className="text-accent" />
          <div>
            <p className="text-base font-semibold text-ink">Drop an image here</p>
            <p className="mt-1 text-sm text-ink-muted">or click to browse</p>
          </div>
          <p className="text-xs text-ink-faint">PNG, JPG, WebP, GIF, BMP or SVG</p>
        </div>
      ) : (
        <>
          <div className={cardClass}>
            <div className="mb-5 flex min-h-48 items-center justify-center overflow-hidden rounded-xl bg-warm-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl ?? ""}
                alt={file.name}
                className="max-h-80 w-auto object-contain"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="converter-format">
                  Output format
                </label>
                <select
                  id="converter-format"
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
                <label className={labelClass} htmlFor="converter-quality">
                  Quality — {quality}%
                </label>
                <input
                  id="converter-quality"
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

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <ImageIcon size={16} className="text-ink-faint" />
              <span className="text-xs text-ink-muted">
                {file.name} · {formatBytes(file.size)}
                {result ? ` → ${formatBytes(result.size)}` : ""}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {result ? (
              <>
                <button onClick={download} className={primaryButton}>
                  <Download size={17} /> Download
                </button>
                <button onClick={reset} className={secondaryButton}>
                  <RotateCcw size={17} /> Convert another
                </button>
              </>
            ) : (
              <>
                <button onClick={convert} disabled={busy} className={primaryButton}>
                  {busy ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Converting…
                    </>
                  ) : (
                    <>
                      <ImageIcon size={17} /> Convert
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
