"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  Download,
  FileImage,
  FileText,
  RotateCcw,
  Upload,
} from "lucide-react";
import { downloadUrl, formatBytes } from "@/lib/client-utils";
import { cardClass, dropZoneClass, primaryButton, secondaryButton } from "../ui";

type PageImage = { page: number; url: string; size: number };

export default function PdfToJpg() {
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<PageImage[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearImages = (items: PageImage[]) => items.forEach((item) => URL.revokeObjectURL(item.url));

  const reset = () => {
    setImages((previous) => {
      clearImages(previous);
      return [];
    });
    setFile(null);
    setProgress("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onFile = async (next: File) => {
    if (!(next.type === "application/pdf" || next.name.toLowerCase().endsWith(".pdf"))) {
      setError("Please choose a PDF file.");
      return;
    }
    setError(null);
    setImages((previous) => {
      clearImages(previous);
      return [];
    });
    setFile(next);
    setBusy(true);
    setProgress("Opening PDF…");

    try {
      // Load PDF.js only when needed — the worker is served from /public.
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const bytes = new Uint8Array(await next.arrayBuffer());
      const loadingTask = pdfjs.getDocument({ data: bytes });
      const doc = await loadingTask.promise;
      const rendered: PageImage[] = [];

      for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
        setProgress(`Rendering page ${pageNumber} of ${doc.numPages}…`);
        const page = await doc.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1.7 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas is not available in this browser.");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvas, canvasContext: ctx, viewport }).promise;

        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.92)
        );
        if (!blob) throw new Error("Could not encode a page as JPG.");
        rendered.push({
          page: pageNumber,
          url: URL.createObjectURL(blob),
          size: blob.size,
        });
      }

      await loadingTask.destroy();
      setImages(rendered);
      setProgress("");
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not convert that PDF: ${err.message}`
          : "Could not convert that PDF. It may be encrypted or corrupted."
      );
      setProgress("");
    } finally {
      setBusy(false);
    }
  };

  const baseName = () => (file?.name.replace(/\.pdf$/i, "") || "page");

  const downloadAll = () => {
    images.forEach((image, index) => {
      setTimeout(() => {
        downloadUrl(image.url, `${baseName()}-page-${image.page}.jpg`);
      }, index * 350);
    });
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
            <p className="text-base font-semibold text-ink">Choose a PDF</p>
            <p className="mt-1 text-sm text-ink-muted">Every page becomes a JPG</p>
          </div>
        </div>
      ) : (
        <div className={cardClass}>
          <div className="flex items-center gap-3">
            <FileText size={22} className="text-accent" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-ink-faint">
                {formatBytes(file.size)}
                {images.length > 0
                  ? ` · ${images.length} page${images.length === 1 ? "" : "s"} rendered`
                  : ""}
              </p>
            </div>
            <button onClick={reset} className={secondaryButton}>
              <RotateCcw size={16} /> Change
            </button>
          </div>

          {progress && (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-warm-50 px-4 py-3 text-sm text-ink-muted">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
              {progress}
            </div>
          )}
        </div>
      )}

      {images.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {images.map((image) => (
              <figure
                key={image.page}
                className="overflow-hidden rounded-2xl border border-border bg-warm-white shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`Page ${image.page}`}
                  className="max-h-72 w-full object-contain bg-warm-50"
                />
                <figcaption className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-xs text-ink-muted">
                    Page {image.page} · {formatBytes(image.size)}
                  </span>
                  <button
                    onClick={() => downloadUrl(image.url, `${baseName()}-page-${image.page}.jpg`)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover"
                  >
                    <Download size={14} /> JPG
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={downloadAll} className={primaryButton}>
              <FileImage size={17} /> Download all pages
            </button>
            <button onClick={reset} className={secondaryButton}>
              <RotateCcw size={17} /> Convert another
            </button>
          </div>
        </>
      )}

      {busy && images.length === 0 && (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-warm-white px-4 py-8 text-sm text-ink-muted">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          Rendering pages locally…
        </div>
      )}
    </div>
  );
}
