import { NEW_TOOLS } from "./tools";

/**
 * Resolve the public base URL at build time.
 *
 * Priority:
 * 1. NEXT_PUBLIC_SITE_URL — set this for a custom domain.
 * 2. VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL — injected by Vercel, so a
 *    deploy without extra env vars still emits correct canonical, OG and
 *    sitemap URLs instead of hard-coded or localhost ones.
 * 3. localhost — only used by `next dev` on your machine.
 */
function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  const raw = configured || (vercel ? `https://${vercel}` : "http://localhost:3000");
  // Accept a bare domain (`example.com`) as well as a full URL, otherwise
  // `new URL()` in metadataBase would throw during the build.
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  // A trailing slash would produce `//path` and break absolute URLs
  return withProtocol.replace(/\/+$/, "");
}

/**
 * Central site identity — single source of truth for SEO metadata,
 * sitemap, robots, JSON-LD and OG images.
 * Override with NEXT_PUBLIC_SITE_URL in production (e.g. your custom domain).
 */
export const SITE = {
  name: "ToolUndo",
  handle: "ToolUndo",
  // Pull from env so deployments (custom domain) don't require code changes
  url: resolveSiteUrl(),
  title: "ToolUndo — Free Browser-Based Developer Tools",
  description:
    "A free, open-source suite of 25+ fast, privacy-first browser utilities: image conversion and resizing, PDF merge/split, QR codes, CSS generators, hashing, Base64, JSON formatting, text tools, unit and timestamp converters and more. Everything runs 100% locally — zero uploads, zero tracking.",
  keywords: [
    "browser-based tools",
    "developer utilities",
    "image to webp converter",
    "compress images online",
    "qr code generator",
    "custom qr codes",
    "css mesh gradient generator",
    "jpg to pdf converter",
    "youtube to mp3",
    "pdf merge",
    "pdf split",
    "base64 encoder",
    "json formatter",
    "hash generator",
    "unit converter",
    "text tools",
    "privacy-first tools",
    "client-side tools",
    "free online tools",
    "offline web tools",
  ],
  author: "Abin",
  authorUrl: "https://github.com/abints47",
  github: "https://github.com/abints47/tool-undo",
  locale: "en_US",
} as const;

export type SiteRoute = {
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  /** Sitemap priority (0.0 – 1.0) */
  priority: number;
  changeFrequency: "weekly" | "monthly" | "yearly";
};

/** Every public, indexable route on the site. */
export const SITE_ROUTES: SiteRoute[] = [
  {
    path: "/",
    title: SITE.title,
    description: SITE.description,
    priority: 1,
    changeFrequency: "weekly",
  },
  {
    path: "/image-to-webp",
    title: "Image → WebP Converter",
    description:
      "Compress and convert PNG, JPG, GIF, BMP and SVG images to lightweight WebP directly in your browser. Live preview, no uploads, completely private.",
    keywords: ["image to webp", "webp converter", "compress png", "image compression"],
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/qr-generator",
    title: "QR Code Generator",
    description:
      "Generate customizable, high-resolution QR codes with brand colors and error correction levels. Export PNG or copy to clipboard — data never leaves your device.",
    keywords: ["qr code generator", "custom qr code", "colored qr code", "free qr generator"],
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/jpg-to-pdf",
    title: "JPG → PDF Converter",
    description:
      "Turn JPG, PNG, WebP and BMP images into share-ready PDF files entirely in your browser. Page-sized output, lossless embedding, no watermarks.",
    keywords: ["jpg to pdf", "image to pdf", "png to pdf", "pdf converter"],
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/youtube-mp3",
    title: "YouTube → MP3 Downloader",
    description:
      "Extract and download audio from any YouTube video or Short as an MP3 file. Paste the URL, click download — no extensions needed.",
    keywords: ["youtube to mp3", "yt mp3 downloader", "youtube audio extractor"],
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/docs",
    title: "Documentation",
    description:
      "Official ToolUndo documentation: architecture, getting started guide, tools overview, privacy & security model and FAQ.",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  ...NEW_TOOLS.map((tool) => ({
    path: `/tools/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    keywords: tool.keywords,
    priority: 0.8,
    changeFrequency: "monthly" as const,
  })),
];

export const absoluteUrl = (path: string) => `${SITE.url}${path === "/" ? "" : path}`;
