-- NØVA storefront — database schema for Supabase
--
-- Run this once in the Supabase SQL editor (Dashboard → SQL → New query),
-- then run seed.sql to fill the shop with the current 14 pieces.
-- The whole file is idempotent: running it twice is harmless.
--
-- What it sets up:
--   products      the catalogue, one row per piece
--   site_content  the editable strings (announcement bar, hero, atelier, footer)
--   editors       the list of accounts allowed to write
--   row-level security so the public key can read but never write
--   a public storage bucket for product photos

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null,
  price numeric(10, 2) not null default 0 check (price >= 0),
  compare_at_price numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  colors jsonb not null default '[]'::jsonb,
  sizes text[] not null default '{}',
  rating numeric(2, 1) not null default 0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0 check (review_count >= 0),
  popularity integer not null default 0,
  released_at date not null default current_date,
  featured boolean not null default false,
  badge text check (badge is null or badge in ('New', 'Limited', 'Last pieces')),
  images text[] not null default '{}',
  summary text not null default '',
  description text not null default '',
  details text[] not null default '{}',
  materials text not null default '',
  care text not null default '',
  stock integer not null default 0 check (stock >= 0),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_popularity_idx on public.products (popularity desc);

create table if not exists public.site_content (
  key text primary key,
  value text not null default '',
  label text not null default '',
  kind text not null default 'short',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Who may edit. An account is an editor only if it has a row here, so turning
-- on public sign-ups by mistake still leaves the shop read-only.
create table if not exists public.editors (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  note text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at
-- ---------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists site_content_touch_updated_at on public.site_content;
create trigger site_content_touch_updated_at
  before update on public.site_content
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Who is an editor
-- ---------------------------------------------------------------------------

create or replace function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.editors where user_id = auth.uid());
$$;

revoke all on function public.is_editor() from public;
grant execute on function public.is_editor() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.products enable row level security;
alter table public.site_content enable row level security;
alter table public.editors enable row level security;

drop policy if exists "products are readable by everyone" on public.products;
create policy "products are readable by everyone"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "editors can write products" on public.products;
create policy "editors can write products"
  on public.products for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

drop policy if exists "site text is readable by everyone" on public.site_content;
create policy "site text is readable by everyone"
  on public.site_content for select
  to anon, authenticated
  using (true);

drop policy if exists "editors can write site text" on public.site_content;
create policy "editors can write site text"
  on public.site_content for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

drop policy if exists "editors can read their own row" on public.editors;
create policy "editors can read their own row"
  on public.editors for select
  to authenticated
  using (user_id = auth.uid());

-- No insert/update/delete policy on editors: only the SQL editor or the
-- service role can add an editor, never the public key.

grant usage on schema public to anon, authenticated;
grant select on public.products, public.site_content to anon, authenticated;
grant insert, update, delete on public.products, public.site_content to authenticated;
grant select on public.editors to authenticated;

-- ---------------------------------------------------------------------------
-- Storage bucket for product photos
-- ---------------------------------------------------------------------------

do $$
begin
  if to_regclass('storage.buckets') is null then
    raise notice 'storage schema not found — skipping bucket setup';
    return;
  end if;

  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('product-images', 'product-images', true, 5242880,
          array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
  on conflict (id) do update
    set public = true,
        file_size_limit = 5242880,
        allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

  execute 'drop policy if exists "product photos are public" on storage.objects';
  execute 'create policy "product photos are public" on storage.objects for select to anon, authenticated using (bucket_id = ''product-images'')';

  execute 'drop policy if exists "editors can upload product photos" on storage.objects';
  execute 'create policy "editors can upload product photos" on storage.objects for insert to authenticated with check (bucket_id = ''product-images'' and public.is_editor())';

  execute 'drop policy if exists "editors can replace product photos" on storage.objects';
  execute 'create policy "editors can replace product photos" on storage.objects for update to authenticated using (bucket_id = ''product-images'' and public.is_editor())';

  execute 'drop policy if exists "editors can delete product photos" on storage.objects';
  execute 'create policy "editors can delete product photos" on storage.objects for delete to authenticated using (bucket_id = ''product-images'' and public.is_editor())';
end;
$$;
