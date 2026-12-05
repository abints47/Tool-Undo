import type { ReactNode } from "react";
import {
  Braces,
  Clock,
  Code2,
  Contrast,
  FileImage,
  FileStack,
  GitCompare,
  Hash,
  Image as ImageIcon,
  KeyRound,
  Palette,
  QrCode,
  Regex,
  Ruler,
  Scissors,
  Shrink,
  Type,
  FileText,
  FileArchive,
  Layers,
  Sparkles,
} from "lucide-react";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import type { ToolMeta, ToolIcon } from "@/lib/tools";

const ICONS: Record<ToolIcon, React.ComponentType<{ size?: number | string; className?: string }>> = {
  image: ImageIcon,
  resize: Shrink,
  pdf: FileText,
  stack: Layers,
  scissors: Scissors,
  "file-image": FileImage,
  svg: FileArchive,
  favicon: FileStack,
  heic: ImageIcon,
  base64: Braces,
  braces: Braces,
  hash: Hash,
  key: KeyRound,
  qr: QrCode,
  jwt: Code2,
  diff: GitCompare,
  regex: Regex,
  palette: Palette,
  contrast: Contrast,
  ruler: Ruler,
  clock: Clock,
  text: Type,
};

export default function ToolPage({
  tool,
  children,
}: {
  tool: ToolMeta;
  children: ReactNode;
}) {
  const Icon = ICONS[tool.icon] ?? Sparkles;

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <Header />

      <main className="flex-1 px-4 py-12 md:px-8 lg:py-16">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-8 flex items-center gap-4">
            <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-accent to-orange-500 text-white shadow-md">
              <Icon size={28} />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                {tool.category}
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
                {tool.title}
              </h1>
            </div>
          </div>

          <p className="mb-8 max-w-2xl text-sm leading-relaxed text-ink-muted md:text-base">
            {tool.description}
          </p>

          {children}

          <div className="mt-8 rounded-2xl border border-border bg-warm-50/70 p-6">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-ink">
              <Sparkles size={18} className="text-accent" />
              How it works
            </h2>
            <ol className="space-y-2 text-sm text-ink-muted">
              {tool.steps.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-bold text-accent">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-border pt-4 text-xs text-ink-faint">
              Everything runs in your browser. No uploads, no tracking, no account
              required.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
