alter table public.profiles         enable row level security;
alter table public.admin_allowlist  enable row level security;
alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.addresses        enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.wishlist_items   enable row level security;
alter table public.contact_messages enable row level security;

-- profiles -------------------------------------------------------------
create policy "profiles readable by owner or admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_admin());
create policy "profiles updatable by owner or admin" on public.profiles
  for update to authenticated using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- admin allowlist ------------------------------------------------------
create policy "allowlist admin only" on public.admin_allowlist
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- catalog: world-readable when active, writable only by admins ----------
create policy "categories public read" on public.categories
  for select to anon, authenticated using (is_active or public.is_admin());
create policy "categories admin write" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "products public read" on public.products
  for select to anon, authenticated using (is_active or public.is_admin());
create policy "products admin write" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- addresses ------------------------------------------------------------
create policy "addresses owned" on public.addresses
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- wishlist -------------------------------------------------------------
create policy "wishlist owned" on public.wishlist_items
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- orders ---------------------------------------------------------------
create policy "orders readable by owner or admin" on public.orders
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "orders insertable by owner" on public.orders
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "orders updatable by admin" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "order items readable by owner or admin" on public.order_items
  for select to authenticated using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = (select auth.uid()) or public.is_admin())
    )
  );
create policy "order items insertable with own order" on public.order_items
  for insert to authenticated with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = (select auth.uid())
    )
  );

-- contact form: anyone may write, only admins may read ------------------
create policy "contact insert by anyone" on public.contact_messages
  for insert to anon, authenticated with check (true);
create policy "contact read by admin" on public.contact_messages
  for select to authenticated using (public.is_admin());
create policy "contact update by admin" on public.contact_messages
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
