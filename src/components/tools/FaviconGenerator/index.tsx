"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Download, RotateCcw, Upload } from "lucide-react";
import { downloadBlob, downloadUrl, formatBytes, loadImage } from "@/lib/client-utils";
import { cardClass, dropZoneClass, primaryButton, secondaryButton } from "../ui";

const SIZES = [16, 32, 48, 180, 192, 512] as const;
const ICO_SIZES = [16, 32, 48] as const;

type Icon = { size: number; blob: Blob; url: string };

async function buildIco(icons: Icon[]): Promise<Blob> {
  const contents = await Promise.all(
    icons.map(async (icon) => new Uint8Array(await icon.blob.arrayBuffer()))
  );

  const headerLength = 6 + icons.length * 16;
  const totalLength =
    headerLength + contents.reduce((sum, bytes) => sum + bytes.length, 0);
  const output = new Uint8Array(totalLength);
  const view = new DataView(output.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, icons.length, true); // image count

  let offset = headerLength;
  icons.forEach((icon, index) => {
    const base = 6 + index * 16;
    output[base] = icon.size >= 256 ? 0 : icon.size;
    output[base + 1] = icon.size >= 256 ? 0 : icon.size;
    output[base + 2] = 0; // colour count
    output[base + 3] = 0; // reserved
    view.setUint16(base + 4, 1, true); // colour planes
    view.setUint16(base + 6, 32, true); // bits per pixel
    view.setUint32(base + 8, contents[index].length, true);
    view.setUint32(base + 12, offset, true);
    offset += contents[index].length;
  });

  let cursor = headerLength;
  contents.forEach((bytes) => {
    output.set(bytes, cursor);
    cursor += bytes.length;
  });

  return new Blob([output], { type: "image/x-icon" });
}

export default function FaviconGenerator() {
  const [file, setFile] = useState<File | null>(null);
  const [icons, setIcons] = useState<Icon[]>([]);
  const [ico, setIco] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const clear = (items: Icon[], icoUrl?: string | null) => {
    items.forEach((icon) => URL.revokeObjectURL(icon.url));
    if (icoUrl) URL.revokeObjectURL(icoUrl);
  };

  const reset = () => {
    clear(icons, ico?.url);
    setFile(null);
    setIcons([]);
    setIco(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onFile = async (next: File) => {
    if (!next.type.startsWith("image/")) {
      setError("Please choose a square PNG, JPG or WebP image.");
      return;
    }
    setError(null);
    setBusy(true);
    clear(icons, ico?.url);
    setIcons([]);
    setIco(null);
    setFile(next);

    try {
      const source = URL.createObjectURL(next);
      const img = await loadImage(source);
      const generated: Icon[] = [];

      for (const size of SIZES) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas is not available in this browser.");
        ctx.clearRect(0, 0, size, size);

        const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
        const width = img.naturalWidth * scale;
        const height = img.naturalHeight * scale;
        ctx.drawImage(img, (size - width) / 2, (size - height) / 2, width, height);

        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png")
        );
        if (!blob) throw new Error("Could not create a PNG icon.");
        generated.push({ size, blob, url: URL.createObjectURL(blob) });
      }

      URL.revokeObjectURL(source);
      setIcons(generated);

      const icoBlob = await buildIco(generated.filter((icon) => ICO_SIZES.includes(icon.size as 16 | 32 | 48)));
      setIco({ blob: icoBlob, url: URL.createObjectURL(icoBlob) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate favicons.");
    } finally {
      setBusy(false);
    }
  };

  const base = () => (file?.name.replace(/\.[^.]+$/, "") || "favicon");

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
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            const next = event.dataTransfer.files?.[0];
            if (next) void onFile(next);
          }}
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
            <p className="text-base font-semibold text-ink">Drop a square logo or icon</p>
            <p className="mt-1 text-sm text-ink-muted">512 × 512 works best</p>
          </div>
        </div>
      ) : (
        <div className={cardClass}>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-ink-faint">
                {formatBytes(file.size)}
                {busy ? " · generating…" : " · ready"}
              </p>
            </div>
            <button onClick={reset} className={secondaryButton}>
              <RotateCcw size={16} /> Change
            </button>
          </div>

          {icons.length > 0 && (
            <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {icons.map((icon) => (
                <div key={icon.size} className="text-center">
                  <div className="flex h-16 items-center justify-center rounded-xl border border-border bg-[repeating-conic-gradient(#eee_0%_25%,#fff_0%_50%)] bg-[length:12px_12px] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={icon.url}
                      alt={`${icon.size} × ${icon.size} favicon`}
                      width={Math.min(icon.size, 48)}
                      height={Math.min(icon.size, 48)}
                    />
                  </div>
                  <button
                    onClick={() => downloadUrl(icon.url, `${base()}-${icon.size}x${icon.size}.png`)}
                    className="mt-1.5 text-[11px] font-semibold text-accent hover:text-accent-hover"
                  >
                    {icon.size}px
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {ico && (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => downloadBlob(ico.blob, `${base()}.ico`)}
            className={primaryButton}
          >
            <Download size={17} /> Download favicon.ico
          </button>
          <button onClick={reset} className={secondaryButton}>
            <RotateCcw size={17} /> Generate another
          </button>
        </div>
      )}

      {busy && icons.length === 0 && (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-warm-white px-4 py-8 text-sm text-ink-muted">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          Generating icons…
        </div>
      )}
    </div>
  );
}
