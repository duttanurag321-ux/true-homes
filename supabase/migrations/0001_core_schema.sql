-- =============================================================================
-- True Homes — Core Schema
-- =============================================================================
create extension if not exists "pgcrypto";

-- ── Enums ────────────────────────────────────────────────────────────────────
create type admin_role as enum ('super_admin', 'admin', 'sales_manager', 'sales_executive');
create type content_status as enum ('draft', 'published', 'archived');
create type project_status as enum ('upcoming', 'new_launch', 'under_construction', 'ready_to_move', 'sold_out');
create type lead_status as enum ('new', 'contacted', 'qualified', 'site_visit_scheduled', 'site_visit_done', 'booked', 'lost', 'not_interested');
create type lead_source as enum ('website', 'facebook', 'instagram', 'google', 'whatsapp', 'direct', 'other');
create type media_kind as enum ('image', 'document');

-- ── updated_at trigger helper ───────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- profiles  (extends auth.users — admin/staff accounts)
-- =============================================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role admin_role not null default 'sales_executive',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated_at before update on profiles
  for each row execute function set_updated_at();

-- Auto-create a profile row whenever a new auth user is created.
-- First user created becomes super_admin; everyone after defaults to sales_executive
-- (an existing super_admin can change roles later from /admin/settings).
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  is_first boolean;
begin
  select not exists (select 1 from profiles) into is_first;
  insert into profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    case when is_first then 'super_admin' else 'sales_executive' end
  );
  return new;
end;
$$;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- =============================================================================
-- categories  (Villas, Apartments, Plots, Residential, Commercial ...)
-- =============================================================================
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- amenities  (reusable amenity catalog; projects link via project_amenities)
-- =============================================================================
create table amenities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  icon text, -- lucide icon name, optional
  created_at timestamptz not null default now()
);

-- =============================================================================
-- projects
-- =============================================================================
create table projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text,
  description text, -- rich text (stored as HTML/markdown)

  category_id uuid references categories(id) on delete set null,
  property_type text, -- free text: Villa, Apartment, Plot, etc. (flexible, not enum)

  location text,
  address text,
  maps_link text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  nearby_landmarks text,

  status project_status not null default 'upcoming',
  content_status content_status not null default 'draft',
  is_featured boolean not null default false,

  -- pricing (all optional / flexible — see PROJECT REQUIREMENTS)
  price_min numeric(14,2),
  price_max numeric(14,2),
  price_label text, -- e.g. "₹45 Lakhs onwards", "Price on Request"
  price_on_request boolean not null default false,

  -- property details (structured but extensible)
  configuration text, -- e.g. "2, 3 & 4 BHK"
  bedrooms text,
  bathrooms text,
  area text,
  built_up_area text,
  possession_date date,
  extra_details jsonb not null default '{}'::jsonb, -- future-proof: arbitrary key/value details

  cover_image_url text,
  brochure_url text,

  seo_title text,
  seo_description text,
  og_image_url text,
  canonical_url text,

  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_projects_content_status on projects(content_status);
create index idx_projects_featured on projects(is_featured) where is_featured = true;
create index idx_projects_category on projects(category_id);
create index idx_projects_status on projects(status);
create index idx_projects_slug on projects(slug);
create trigger trg_projects_updated_at before update on projects
  for each row execute function set_updated_at();

-- ── project_images ───────────────────────────────────────────────────────────
create table project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index idx_project_images_project on project_images(project_id, sort_order);

-- ── project_documents ─────────────────────────────────────────────────────── 
-- (floor plans, brochures, additional PDFs)
create table project_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  kind text not null default 'floor_plan', -- 'floor_plan' | 'brochure' | 'other'
  title text,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index idx_project_documents_project on project_documents(project_id, sort_order);

-- ── project_amenities (many-to-many) ─────────────────────────────────────────
create table project_amenities (
  project_id uuid not null references projects(id) on delete cascade,
  amenity_id uuid not null references amenities(id) on delete cascade,
  primary key (project_id, amenity_id)
);

-- =============================================================================
-- leads
-- =============================================================================
create table leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  project_id uuid references projects(id) on delete set null,
  message text,
  source lead_source not null default 'website',
  status lead_status not null default 'new',
  is_possible_duplicate boolean not null default false,
  assigned_to uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_leads_status on leads(status);
create index idx_leads_project on leads(project_id);
create index idx_leads_phone on leads(phone);
create index idx_leads_email on leads(email);
create index idx_leads_created_at on leads(created_at desc);
create trigger trg_leads_updated_at before update on leads
  for each row execute function set_updated_at();

-- Flag possible duplicates (same phone or email) automatically on insert.
create or replace function flag_duplicate_lead()
returns trigger language plpgsql as $$
begin
  if exists (
    select 1 from leads
    where id <> new.id
      and (phone = new.phone or (new.email is not null and email = new.email))
  ) then
    new.is_possible_duplicate := true;
  end if;
  return new;
end;
$$;
create trigger trg_leads_flag_duplicate before insert on leads
  for each row execute function flag_duplicate_lead();

-- ── lead_notes ────────────────────────────────────────────────────────────── 
create table lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  author_id uuid references profiles(id) on delete set null,
  content text not null,
  created_at timestamptz not null default now()
);
create index idx_lead_notes_lead on lead_notes(lead_id, created_at desc);

-- ── lead_activity (status changes, for a simple activity history) ───────────
create table lead_activity (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  actor_id uuid references profiles(id) on delete set null,
  event text not null, -- e.g. "status_changed"
  from_value text,
  to_value text,
  created_at timestamptz not null default now()
);
create index idx_lead_activity_lead on lead_activity(lead_id, created_at desc);

create or replace function log_lead_status_change()
returns trigger language plpgsql as $$
begin
  if old.status is distinct from new.status then
    insert into lead_activity (lead_id, event, from_value, to_value)
    values (new.id, 'status_changed', old.status::text, new.status::text);
  end if;
  return new;
end;
$$;
create trigger trg_leads_log_status_change after update on leads
  for each row execute function log_lead_status_change();

-- =============================================================================
-- pages + page_sections (section-based CMS)
-- =============================================================================
create table pages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  content_status content_status not null default 'draft',
  seo_title text,
  seo_description text,
  og_image_url text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_pages_slug on pages(slug);
create index idx_pages_status on pages(content_status);
create trigger trg_pages_updated_at before update on pages
  for each row execute function set_updated_at();

create table page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references pages(id) on delete cascade,
  type text not null, -- 'hero' | 'text' | 'image_text' | 'featured_projects' | 'project_grid' | 'testimonials' | 'faq' | 'cta' | 'lead_form'
  data jsonb not null default '{}'::jsonb, -- section-specific fields, validated in app layer per type
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_page_sections_page on page_sections(page_id, sort_order);
create trigger trg_page_sections_updated_at before update on page_sections
  for each row execute function set_updated_at();

-- =============================================================================
-- testimonials
-- =============================================================================
create table testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_or_location text,
  image_url text,
  content text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index idx_testimonials_active on testimonials(is_active, sort_order);

-- =============================================================================
-- media  (library index; actual files live in Supabase Storage)
-- =============================================================================
create table media (
  id uuid primary key default gen_random_uuid(),
  kind media_kind not null,
  url text not null,
  storage_path text not null,
  file_name text not null,
  alt_text text,
  used_in text, -- free text note e.g. "project:riverdale cover"
  uploaded_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index idx_media_kind on media(kind, created_at desc);

-- =============================================================================
-- settings  (single-row key/value style config editable from /admin/settings)
-- =============================================================================
create table settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create trigger trg_settings_updated_at before update on settings
  for each row execute function set_updated_at();

insert into settings (key, value) values
  ('site', '{"site_name": "True Homes", "tagline": "Homes built on trust", "logo_url": null, "contact_phone": "", "contact_email": "", "whatsapp_number": "", "address": "", "social": {"facebook": "", "instagram": "", "linkedin": "", "youtube": ""}}'),
  ('analytics', '{"ga_id": "", "meta_pixel_id": "", "google_ads_id": ""}');

-- Seed starter categories & amenities so the admin isn't starting from zero.
insert into categories (name, slug) values
  ('Villas', 'villas'), ('Apartments', 'apartments'), ('Plots', 'plots'),
  ('Residential', 'residential'), ('Commercial', 'commercial');

insert into amenities (name) values
  ('Swimming Pool'), ('Clubhouse'), ('Gym'), ('24/7 Security'),
  ('Covered Parking'), ('Garden'), ('Children''s Play Area'), ('Power Backup');
