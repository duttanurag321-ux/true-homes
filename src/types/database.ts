// Hand-written types mirroring supabase/migrations/*.sql.
//
// Once you have the Supabase CLI installed locally (see README §3), regenerate
// this file from the real schema for perfect accuracy:
//   npx supabase gen types typescript --project-id YOUR_PROJECT_REF > src/types/database.ts

export type AdminRole = "super_admin" | "admin" | "sales_manager" | "sales_executive";
export type ContentStatus = "draft" | "published" | "archived";
export type ProjectStatus =
  | "upcoming"
  | "new_launch"
  | "under_construction"
  | "ready_to_move"
  | "sold_out";
export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "site_visit_scheduled"
  | "site_visit_done"
  | "booked"
  | "lost"
  | "not_interested";
export type LeadSource = "website" | "facebook" | "instagram" | "google" | "whatsapp" | "direct" | "other";
export type MediaKind = "image" | "document";

export interface Profile {
  id: string;
  full_name: string | null;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Amenity {
  id: string;
  name: string;
  icon: string | null;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category_id: string | null;
  property_type: string | null;
  location: string | null;
  address: string | null;
  maps_link: string | null;
  latitude: number | null;
  longitude: number | null;
  nearby_landmarks: string | null;
  status: ProjectStatus;
  content_status: ContentStatus;
  is_featured: boolean;
  price_min: number | null;
  price_max: number | null;
  price_label: string | null;
  price_on_request: boolean;
  configuration: string | null;
  bedrooms: string | null;
  bathrooms: string | null;
  area: string | null;
  built_up_area: string | null;
  possession_date: string | null;
  extra_details: Record<string, string>;
  cover_image_url: string | null;
  brochure_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  canonical_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
}

export interface ProjectDocument {
  id: string;
  project_id: string;
  kind: "floor_plan" | "brochure" | "other";
  title: string | null;
  url: string;
  sort_order: number;
  created_at: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  project_id: string | null;
  message: string | null;
  source: LeadSource;
  status: LeadStatus;
  is_possible_duplicate: boolean;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadNote {
  id: string;
  lead_id: string;
  author_id: string | null;
  content: string;
  created_at: string;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  actor_id: string | null;
  event: string;
  from_value: string | null;
  to_value: string | null;
  created_at: string;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  content_status: ContentStatus;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type SectionType =
  | "hero"
  | "text"
  | "image_text"
  | "featured_projects"
  | "project_grid"
  | "testimonials"
  | "faq"
  | "cta"
  | "lead_form";

export interface PageSection {
  id: string;
  page_id: string;
  type: SectionType;
  data: Record<string, unknown>;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role_or_location: string | null;
  image_url: string | null;
  content: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface MediaItem {
  id: string;
  kind: MediaKind;
  url: string;
  storage_path: string;
  file_name: string;
  alt_text: string | null;
  used_in: string | null;
  uploaded_by: string | null;
  created_at: string;
}

export interface SiteSettings {
  site_name: string;
  tagline: string;
  logo_url: string | null;
  contact_phone: string;
  contact_email: string;
  whatsapp_number: string;
  address: string;
  social: { facebook: string; instagram: string; linkedin: string; youtube: string };
}

// Minimal Database shape so @supabase/ssr's generics are satisfied.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Database = any;
