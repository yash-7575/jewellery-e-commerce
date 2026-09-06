-- `is_admin()` is no longer executable by `anon`, and Postgres evaluates the
-- whole policy expression, so the anonymous read policy must not reference it.
drop policy if exists "categories public read" on public.categories;
drop policy if exists "products public read" on public.products;

create policy "categories anon read" on public.categories
  for select to anon using (is_active);
create policy "categories signed in read" on public.categories
  for select to authenticated using (is_active or public.is_admin());

create policy "products anon read" on public.products
  for select to anon using (is_active);
create policy "products signed in read" on public.products
  for select to authenticated using (is_active or public.is_admin());
