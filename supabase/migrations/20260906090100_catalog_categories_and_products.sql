create extension if not exists pg_trgm with schema extensions;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text,
  category_id uuid references public.categories(id) on delete set null,
  short_description text,
  long_description text,
  metal text not null default '22k-gold' check (metal in ('22k-gold', 'silver', 'rose-gold', 'platinum')),
  gemstone text not null default 'none' check (gemstone in ('diamond', 'ruby', 'emerald', 'polki', 'none')),
  weight_g numeric(7, 2),
  price_inr integer not null check (price_inr >= 0),
  compare_at_inr integer check (compare_at_inr >= 0),
  stock integer not null default 0 check (stock >= 0),
  size text,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  -- ordered array of { url, path, alt }; first entry is the primary image
  images jsonb not null default '[]'::jsonb,
  rating_average numeric(2, 1) not null default 0,
  rating_count integer not null default 0,
  tags text[] not null default '{}',
  popularity integer not null default 0,
  attributes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_active_created_idx on public.products (is_active, created_at desc);
create index if not exists products_featured_idx on public.products (is_featured) where is_featured;

alter table public.products
  add column if not exists search_vector tsvector
  generated always as (
    setweight(to_tsvector('simple', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(subtitle, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(short_description, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(long_description, '')), 'D')
  ) stored;

create index if not exists products_search_idx on public.products using gin (search_vector);
create index if not exists products_trgm_idx on public.products using gin (name extensions.gin_trgm_ops);

create or replace function public.touch_updated_at()
returns trigger language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists categories_touch on public.categories;
create trigger categories_touch before update on public.categories
  for each row execute function public.touch_updated_at();

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
