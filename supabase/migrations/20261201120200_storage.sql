-- Private tour photograph bucket.
-- Files are readable only when a published tour image row points at the object.
-- Draft photographs stay inaccessible to anonymous and non-admin users.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tour-images',
  'tour-images',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy tour_images_storage_public_read
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'tour-images'
  and exists (
    select 1
    from public.tour_images
    join public.tours on tours.id = tour_images.tour_id
    where tour_images.storage_path = objects.name
      and tours.status = 'published'
  )
);

create policy category_images_storage_public_read
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'tour-images'
  and exists (
    select 1
    from public.categories
    where categories.image_storage_path = objects.name
  )
);

create policy tour_images_storage_admin_read
on storage.objects
for select
to authenticated
using (bucket_id = 'tour-images' and public.is_admin());

create policy tour_images_storage_admin_insert
on storage.objects
for insert
to authenticated
with check (bucket_id = 'tour-images' and public.is_admin());

create policy tour_images_storage_admin_update
on storage.objects
for update
to authenticated
using (bucket_id = 'tour-images' and public.is_admin())
with check (bucket_id = 'tour-images' and public.is_admin());

create policy tour_images_storage_admin_delete
on storage.objects
for delete
to authenticated
using (bucket_id = 'tour-images' and public.is_admin());
