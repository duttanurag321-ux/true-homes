-- =============================================================================
-- True Homes — Storage buckets & policies
--   project-media : public read (images/docs shown on the live site)
--   brochures     : public read (PDFs linked from project pages)
-- Both are writable only by authenticated staff (checked via profiles).
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('project-media', 'project-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('brochures', 'brochures', true)
on conflict (id) do nothing;

create policy "public read project-media"
on storage.objects for select
using (bucket_id = 'project-media');

create policy "staff upload project-media"
on storage.objects for insert
with check (
  bucket_id = 'project-media'
  and exists (select 1 from profiles where id = auth.uid() and is_active = true)
);

create policy "staff update project-media"
on storage.objects for update
using (
  bucket_id = 'project-media'
  and exists (select 1 from profiles where id = auth.uid() and is_active = true)
);

create policy "staff delete project-media"
on storage.objects for delete
using (
  bucket_id = 'project-media'
  and exists (select 1 from profiles where id = auth.uid() and is_active = true)
);

create policy "public read brochures"
on storage.objects for select
using (bucket_id = 'brochures');

create policy "staff upload brochures"
on storage.objects for insert
with check (
  bucket_id = 'brochures'
  and exists (select 1 from profiles where id = auth.uid() and is_active = true)
);

create policy "staff delete brochures"
on storage.objects for delete
using (
  bucket_id = 'brochures'
  and exists (select 1 from profiles where id = auth.uid() and is_active = true)
);
