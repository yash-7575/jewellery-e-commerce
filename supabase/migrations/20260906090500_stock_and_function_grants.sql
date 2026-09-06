-- Called once, from the server, after a Razorpay signature has been verified.
create or replace function public.decrement_stock_for_order(p_order_id uuid)
returns void language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  update public.products p
  set stock = greatest(0, p.stock - oi.qty)
  from public.order_items oi
  where oi.order_id = p_order_id
    and oi.product_id = p.id;
end;
$$;

-- Trigger and server-only functions must not be reachable through PostgREST.
-- Revoking from PUBLIC is what actually removes the default EXECUTE grant.
revoke all on function public.decrement_stock_for_order(uuid) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.guard_profile_role() from public, anon, authenticated;

-- is_admin() is evaluated inside RLS policies as the signed-in role, so
-- `authenticated` keeps EXECUTE. Anonymous visitors have no use for it.
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
