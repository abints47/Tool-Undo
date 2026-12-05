"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Download, FileArchive, RotateCcw, Upload } from "lucide-react";
import { downloadUrl, readAsText } from "@/lib/client-utils";
import {
  cardClass,
  dropZoneClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
  textareaClass,
} from "../ui";

export default function SvgToPng() {
  const [code, setCode] = useState("");
  const [fileName, setFileName] = useState("image");
  const [width, setWidth] = useState(1024);
  const [transparent, setTransparent] = useState(true);
  const [background, setBackground] = useState("#ffffff");
  const [result, setResult] = useState<{ url: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = async (file: File) => {
    if (!(file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg"))) {
      setError("Please choose an .svg file.");
      return;
    }
    try {
      const text = await readAsText(file);
      setCode(text);
      setFileName(file.name.replace(/\.svg$/i, "") || "image");
      setError(null);
      if (result) URL.revokeObjectURL(result.url);
      setResult(null);
    } catch {
      setError("Could not read that SVG file.");
    }
  };

  const clearResult = () => {
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
  };

  const render = async () => {
    if (!code.trim()) {
      setError("Paste some SVG markup or upload an .svg file first.");
      return;
    }
    setError(null);
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);

    const url = URL.createObjectURL(new Blob([code], { type: "image/svg+xml" }));
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () =>
          reject(new Error("That SVG could not be rendered. Check the markup."));
        image.src = url;
      });

      const viewBox = code.match(/viewBox\s*=\s*["']([^"']+)["']/i);
      const parts = viewBox?.[1].trim().split(/[\s,]+/).map(Number);
      const ratio =
        parts && parts.length === 4 && parts[2] > 0
          ? parts[3] / parts[2]
          : img.naturalWidth > 0
            ? img.naturalHeight / img.naturalWidth
            : 1;

      const targetWidth = Math.max(1, Math.round(width));
      const targetHeight = Math.max(1, Math.round(targetWidth * ratio));
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");

      if (!transparent) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, targetWidth, targetHeight);
      }
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!blob) throw new Error("Could not encode the PNG.");
      setResult({ url: URL.createObjectURL(blob), name: `${fileName || "image"}.png` });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not render that SVG.");
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const reset = () => {
    if (result) URL.revokeObjectURL(result.url);
    setCode("");
    setFileName("image");
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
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
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          const file = event.dataTransfer.files?.[0];
          if (file) void onFile(file);
        }}
        className={`${dropZoneClass} ${dragOver ? "border-accent bg-accent-bg/50" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/svg+xml,.svg"
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            if (file) void onFile(file);
          }}
          className="hidden"
        />
        <Upload size={30} className="text-accent" />
        <div>
          <p className="text-base font-semibold text-ink">Upload an SVG</p>
          <p className="mt-1 text-sm text-ink-muted">or paste the markup below</p>
        </div>
      </div>

      <div className={cardClass}>
        <label className={labelClass} htmlFor="svg-code">
          SVG markup
        </label>
        <textarea
          id="svg-code"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            clearResult();
          }}
          placeholder={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">…</svg>'}
          className={textareaClass}
        />

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="svg-width">
              Output width (px)
            </label>
            <input
              id="svg-width"
              type="number"
              min={1}
              value={width}
              onChange={(event) => {
                setWidth(Math.max(1, Number(event.target.value) || 1));
                clearResult();
              }}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="svg-bg">
              Background
            </label>
            <input
              id="svg-bg"
              type="color"
              value={background}
              disabled={transparent}
              onChange={(event) => {
                setBackground(event.target.value);
                clearResult();
              }}
              className="h-11 w-full cursor-pointer rounded-xl border border-border bg-warm-white p-1 disabled:opacity-40"
            />
          </div>
          <label className="flex items-end gap-2 pb-2 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={transparent}
              onChange={(event) => {
                setTransparent(event.target.checked);
                clearResult();
              }}
              className="h-4 w-4 accent-accent"
            />
            Transparent
          </label>
        </div>
      </div>

      {result && (
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">
            <FileArchive size={16} className="text-accent" /> PNG preview
          </div>
          <div className="flex min-h-40 items-center justify-center rounded-xl bg-[repeating-conic-gradient(#eee_0%_25%,#fff_0%_50%)] bg-[length:20px_20px] p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.url} alt="Rendered PNG" className="max-h-72 max-w-full" />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {result ? (
          <>
            <button
              onClick={() => downloadUrl(result.url, result.name)}
              className={primaryButton}
            >
              <Download size={17} /> Download PNG
            </button>
            <button onClick={reset} className={secondaryButton}>
              <RotateCcw size={17} /> Convert another
            </button>
          </>
        ) : (
          <>
            <button onClick={() => void render()} className={primaryButton}>
              <FileArchive size={17} /> Render PNG
            </button>
           {code && (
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
