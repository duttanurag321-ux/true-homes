import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/data/public";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const [{ data: pages }, projects] = await Promise.all([
    supabase.from("pages").select("slug, updated_at").eq("content_status", "published"),
    getPublishedProjects(),
  ]);

  const staticRoutes = ["", "/projects", "/about", "/contact", "/privacy-policy", "/terms-and-conditions"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: new Date(),
  }));

  const projectRoutes = projects.map((p) => ({
    url: `${siteConfig.url}/projects/${p.slug}`,
    lastModified: p.updated_at,
  }));

  const pageRoutes = (pages ?? []).map((p: any) => ({
    url: `${siteConfig.url}/${p.slug}`,
    lastModified: p.updated_at,
  }));

  return [...staticRoutes, ...projectRoutes, ...pageRoutes];
}
