import { notFound } from "next/navigation";
import { getPageBySlug } from "@/lib/data/public";
import { SectionRenderer } from "@/components/sections/section-renderer";
import type { Metadata } from "next";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPageBySlug(slug);
  if (!result) return {};
  return {
    title: result.page.seo_title || result.page.title,
    description: result.page.seo_description || undefined,
    openGraph: result.page.og_image_url ? { images: [result.page.og_image_url] } : undefined,
  };
}

// Reserved static routes must not be swallowed by this catch-all.
const RESERVED = ["projects", "about", "contact", "privacy-policy", "terms-and-conditions", "admin", "api"];

export default async function CmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (RESERVED.includes(slug)) notFound();

  const result = await getPageBySlug(slug);
  if (!result) notFound();

  return <SectionRenderer sections={result.sections as any} />;
}
