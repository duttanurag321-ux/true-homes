-- =============================================================================
-- True Homes — Row Level Security
--
-- Model:
--   - Public (anon) can READ only published content, and INSERT leads.
--   - Authenticated staff (a row in `profiles`) can read/write everything
--     needed to run the admin panel. Role-level restriction (e.g. sales
--     executives not deleting projects) is enforced in the app layer for
--     now via profiles.role, with hooks below to tighten further later.
--   - The service-role key (server-only) bypasses RLS entirely — used only
--     in trusted server actions/API routes, never sent to the browser.
-- =============================================================================

alter table profiles enable row level security;
alter table categories enable row level security;
alter table amenities enable row level security;
alter table projects enable row level security;
alter table project_images enable row level security;
alter table project_documents enable row level security;
alter table project_amenities enable row level security;
alter table leads enable row level security;
alter table lead_notes enable row level security;
alter table lead_activity enable row level security;
alter table pages enable row level security;
alter table page_sections enable row level security;
alter table testimonials enable row level security;
alter table media enable row level security;
alter table settings enable row level security;

-- Helper: is the current request from an active staff member?
create or replace function is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and is_active = true
  );
$$;

-- ── profiles ─────────────────────────────────────────────────────────────
create policy "staff can view profiles" on profiles for select using (is_staff());
create policy "user can update own profile" on profiles for update using (id = auth.uid());

-- ── categories / amenities: public read, staff write ────────────────────
create policy "anyone can read categories" on categories for select using (true);
create policy "staff manage categories" on categories for all using (is_staff()) with check (is_staff());

create policy "anyone can read amenities" on amenities for select using (true);
create policy "staff manage amenities" on amenities for all using (is_staff()) with check (is_staff());

-- ── projects ─────────────────────────────────────────────────────────────
create policy "public reads published projects" on projects
  for select using (content_status = 'published');
create policy "staff read all projects" on projects
  for select using (is_staff());
create policy "staff manage projects" on projects
  for all using (is_staff()) with check (is_staff());

-- ── project_images / project_documents / project_amenities ──────────────
-- Public may read child rows only when the parent project is published.
create policy "public reads images of published projects" on project_images
  for select using (exists (select 1 from projects p where p.id = project_id and p.content_status = 'published'));
create policy "staff manage project_images" on project_images
  for all using (is_staff()) with check (is_staff());

create policy "public reads documents of published projects" on project_documents
  for select using (exists (select 1 from projects p where p.id = project_id and p.content_status = 'published'));
create policy "staff manage project_documents" on project_documents
  for all using (is_staff()) with check (is_staff());

create policy "public reads amenities of published projects" on project_amenities
  for select using (exists (select 1 from projects p where p.id = project_id and p.content_status = 'published'));
create policy "staff manage project_amenities" on project_amenities
  for all using (is_staff()) with check (is_staff());

-- ── leads: public can INSERT only; only staff can read/update ───────────
create policy "anyone can submit a lead" on leads
  for insert with check (true);
create policy "staff read leads" on leads for select using (is_staff());
create policy "staff update leads" on leads for update using (is_staff()) with check (is_staff());
create policy "staff delete leads" on leads for delete using (is_staff());

create policy "staff manage lead_notes" on lead_notes for all using (is_staff()) with check (is_staff());
create policy "staff read lead_activity" on lead_activity for select using (is_staff());

-- ── pages / page_sections ────────────────────────────────────────────────
create policy "public reads published pages" on pages
  for select using (content_status = 'published');
create policy "staff read all pages" on pages for select using (is_staff());
create policy "staff manage pages" on pages for all using (is_staff()) with check (is_staff());

create policy "public reads sections of published pages" on page_sections
  for select using (exists (select 1 from pages p where p.id = page_id and p.content_status = 'published'));
create policy "staff manage page_sections" on page_sections
  for all using (is_staff()) with check (is_staff());

-- ── testimonials: public reads active only ───────────────────────────────
create policy "public reads active testimonials" on testimonials
  for select using (is_active = true);
create policy "staff manage testimonials" on testimonials
  for all using (is_staff()) with check (is_staff());

-- ── media: staff only (not public-browsable) ─────────────────────────────
create policy "staff manage media" on media for all using (is_staff()) with check (is_staff());

-- ── settings: public can read (site needs it to render), staff writes ────
create policy "anyone can read settings" on settings for select using (true);
create policy "staff manage settings" on settings for all using (is_staff()) with check (is_staff());
