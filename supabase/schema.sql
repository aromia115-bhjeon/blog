-- BHJEON AI Blog — Supabase PostgreSQL & Storage Schema + RLS Policies
-- Run this script in Supabase Dashboard -> SQL Editor

-- 1. Create blog_items table
create table if not exists public.blog_items (
  id text primary key,
  no text not null,
  category text not null,
  title text not null,
  subtitle text,
  body text,
  tags text[] not null default '{}',
  media_url text,
  thumbnail_url text,
  audio_url text,
  external_link text,
  meta jsonb not null default '{}'::jsonb,
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_items_category_created
  on public.blog_items (category, created_at desc);

create index if not exists idx_blog_items_no
  on public.blog_items (no);

-- 2. Auto-update updated_at trigger
create or replace function public.set_blog_items_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_blog_items_updated_at on public.blog_items;
create trigger trg_blog_items_updated_at
  before update on public.blog_items
  for each row
  execute function public.set_blog_items_updated_at();

-- 3. Enable RLS on blog_items
alter table public.blog_items enable row level security;

-- Public read access (anon + authenticated)
drop policy if exists "Public read access for blog_items" on public.blog_items;
create policy "Public read access for blog_items"
  on public.blog_items
  for select
  to anon, authenticated
  using (true);

-- Authenticated admin write access (INSERT / UPDATE / DELETE)
-- Replace or extend the email list if additional admin accounts are added.
drop policy if exists "Admin insert access for blog_items" on public.blog_items;
create policy "Admin insert access for blog_items"
  on public.blog_items
  for insert
  to authenticated
  with check (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'aromia115@gmail.com'
  );

drop policy if exists "Admin update access for blog_items" on public.blog_items;
create policy "Admin update access for blog_items"
  on public.blog_items
  for update
  to authenticated
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'aromia115@gmail.com'
  )
  with check (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'aromia115@gmail.com'
  );

drop policy if exists "Admin delete access for blog_items" on public.blog_items;
create policy "Admin delete access for blog_items"
  on public.blog_items
  for delete
  to authenticated
  using (
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'aromia115@gmail.com'
  );

-- 4. Create public Storage bucket 'blog-media' for images, thumbnails, and audio
insert into storage.buckets (id, name, public)
values ('blog-media', 'blog-media', true)
on conflict (id) do update
set public = excluded.public;

-- Storage RLS: anyone can view/download files in blog-media
drop policy if exists "Public read access for blog-media" on storage.objects;
create policy "Public read access for blog-media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'blog-media');

-- Storage RLS: only authenticated admin can upload, update, or delete files in blog-media
drop policy if exists "Admin upload access for blog-media" on storage.objects;
create policy "Admin upload access for blog-media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'blog-media'
    and auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'aromia115@gmail.com'
  );

drop policy if exists "Admin update access for blog-media" on storage.objects;
create policy "Admin update access for blog-media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'blog-media'
    and auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'aromia115@gmail.com'
  )
  with check (
    bucket_id = 'blog-media'
    and auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'aromia115@gmail.com'
  );

drop policy if exists "Admin delete access for blog-media" on storage.objects;
create policy "Admin delete access for blog-media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'blog-media'
    and auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'aromia115@gmail.com'
  );
