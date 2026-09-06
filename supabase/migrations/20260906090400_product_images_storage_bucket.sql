insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "product images are public to read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'product-images');

create policy "product images uploadable by admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());

create policy "product images updatable by admin" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "product images deletable by admin" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());
