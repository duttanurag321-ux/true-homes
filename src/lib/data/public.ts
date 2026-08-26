import { createClient } from "@/lib/supabase/server";
import type { Project, SiteSettings, Testimonial } from "@/types/database";

/**
 * All functions here run server-side and rely on RLS policies that only
 * expose content_status = 'published' rows to unauthenticated requests
 * (see supabase/migrations/0002_rls_policies.sql). There is no need to
 * filter by status again here — but we do it anyway for defense in depth
 * and to make intent obvious to future readers.
 */

export async function getFeaturedProjects(limit = 3): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("content_status", "published")
    .eq("is_featured", true)
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("getFeaturedProjects", error.message);
    return [];
  }
  return data ?? [];
}

export interface ProjectFilters {
  q?: string;
  category?: string;
  status?: string;
  propertyType?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
}

export async function getPublishedProjects(filters: ProjectFilters = {}): Promise<Project[]> {
  const supabase = await createClient();
  let query = supabase.from("projects").select("*").eq("content_status", "published");

  if (filters.q) query = query.ilike("name", `%${filters.q}%`);
  if (filters.category) query = query.eq("category_id", filters.category);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.propertyType) query = query.ilike("property_type", `%${filters.propertyType}%`);
  if (filters.location) query = query.ilike("location", `%${filters.location}%`);
  if (filters.minPrice) query = query.gte("price_min", filters.minPrice);
  if (filters.maxPrice) query = query.lte("price_min", filters.maxPrice);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) {
    console.error("getPublishedProjects", error.message);
    return [];
  }
  return data ?? [];
}

export async function getProjectBySlug(slug: string) {
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("content_status", "published")
    .maybeSingle();

  if (error || !project) return null;

  const [{ data: images }, { data: documents }, { data: amenityLinks }] = await Promise.all([
    supabase.from("project_images").select("*").eq("project_id", project.id).order("sort_order"),
    supabase.from("project_documents").select("*").eq("project_id", project.id).order("sort_order"),
    supabase
      .from("project_amenities")
      .select("amenities(id, name, icon)")
      .eq("project_id", project.id),
  ]);

  return {
    project: project as Project,
    images: images ?? [],
    documents: documents ?? [],
    amenities: (amenityLinks ?? []).map((l: any) => l.amenities).filter(Boolean),
  };
}

export async function getActiveTestimonials(): Promise<Testimonial[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) return [];
  return data ?? [];
}

export async function getCategories() {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").order("name");
  return data ?? [];
}

export async function getPageBySlug(slug: string) {
  const supabase = await createClient();
  const { data: page, error } = await supabase
    .from("pages")
    .select("*")
    .eq("slug", slug)
    .eq("content_status", "published")
    .maybeSingle();
  if (error || !page) return null;

  const { data: sections } = await supabase
    .from("page_sections")
    .select("*")
    .eq("page_id", page.id)
    .order("sort_order");

  return { page, sections: sections ?? [] };
}

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: "True Homes",
  tagline: "Homes built on trust",
  logo_url: null,
  contact_phone: "",
  contact_email: "",
  whatsapp_number: "",
  address: "",
  social: { facebook: "", instagram: "", linkedin: "", youtube: "" },
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createClient();
  const { data } = await supabase.from("settings").select("value").eq("key", "site").maybeSingle();
  if (!data?.value) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...data.value };
}
