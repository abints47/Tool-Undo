import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ToolPage from "@/components/tools/ToolPage";
import ToolRenderer from "@/components/tools/ToolRenderer";
import { NEW_TOOL_BY_SLUG } from "@/lib/tools";
import { SITE, absoluteUrl } from "@/lib/site";

// Server-render every request (shows up as Dynamic/SSR during `next build`)
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = NEW_TOOL_BY_SLUG.get(slug);
  if (!tool) return {};

  const path = `/tools/${tool.slug}`;
  const ogImage = absoluteUrl("/opengraph-image");

  return {
    title: tool.title,
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: SITE.locale,
      url: absoluteUrl(path),
      siteName: SITE.name,
      title: tool.title,
      description: tool.description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: tool.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: tool.title,
      description: tool.description,
      images: [ogImage],
    },
  };
}

export default async function ToolRoute({ params }: PageProps) {
  const { slug } = await params;
  const tool = NEW_TOOL_BY_SLUG.get(slug);
  if (!tool) notFound();

  return (
    <ToolPage tool={tool}>
      <ToolRenderer slug={tool.slug} />
    </ToolPage>
  );
}
