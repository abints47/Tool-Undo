"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const loading = () => (
  <div className="rounded-2xl border border-border bg-warm-white p-10 text-center text-sm text-ink-muted">
    Loading tool…
  </div>
);

const TOOLS: Record<string, ComponentType> = {
  // Existing tools
  "image-to-webp": dynamic(() => import("./ImageToWebp"), { ssr: false, loading }),
  "qr-generator": dynamic(() => import("./QrGenerator"), { ssr: false, loading }),
  "gradient-mesh": dynamic(() => import("./GradientMesh"), { ssr: false, loading }),
  "youtube-mp3": dynamic(() => import("./YoutubeMp3"), { ssr: false, loading }),
  "jpg-to-pdf": dynamic(() => import("./JpgToPdf"), { ssr: false, loading }),

  // New tools
  "image-converter": dynamic(() => import("./ImageConverter"), { ssr: false, loading }),
  "image-resizer": dynamic(() => import("./ImageResizer"), { ssr: false, loading }),
  "pdf-merge": dynamic(() => import("./PdfMerge"), { ssr: false, loading }),
  "pdf-split": dynamic(() => import("./PdfSplit"), { ssr: false, loading }),
  "pdf-to-jpg": dynamic(() => import("./PdfToJpg"), { ssr: false, loading }),
  "svg-to-png": dynamic(() => import("./SvgToPng"), { ssr: false, loading }),
  "favicon-generator": dynamic(() => import("./FaviconGenerator"), { ssr: false, loading }),
  "heic-to-jpg": dynamic(() => import("./HeicToJpg"), { ssr: false, loading }),
  base64: dynamic(() => import("./Base64Tool"), { ssr: false, loading }),
  "json-formatter": dynamic(() => import("./JsonFormatter"), { ssr: false, loading }),
  "hash-generator": dynamic(() => import("./HashGenerator"), { ssr: false, loading }),
  generators: dynamic(() => import("./Generators"), { ssr: false, loading }),
  "qr-scanner": dynamic(() => import("./QrScanner"), { ssr: false, loading }),
  "jwt-decoder": dynamic(() => import("./JwtDecoder"), { ssr: false, loading }),
  "diff-checker": dynamic(() => import("./DiffChecker"), { ssr: false, loading }),
  "regex-tester": dynamic(() => import("./RegexTester"), { ssr: false, loading }),
  "css-generators": dynamic(() => import("./CssGenerators"), { ssr: false, loading }),
  "color-tools": dynamic(() => import("./ColorTools"), { ssr: false, loading }),
  "unit-converter": dynamic(() => import("./UnitConverter"), { ssr: false, loading }),
  "timestamp-converter": dynamic(() => import("./TimestampConverter"), { ssr: false, loading }),
  "text-tools": dynamic(() => import("./TextTools"), { ssr: false, loading }),
};

export default function ToolRenderer({ slug }: { slug: string }) {
  const Component = TOOLS[slug];
  if (!Component) return null;
  return <Component />;
}
