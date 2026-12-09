-- Operation Christmas — initial database schema
-- Run once in Supabase Dashboard > SQL Editor.
-- This script does not make Storage public. The bucket is private and only Edge Functions
-- using the server-side service-role key should read/write its objects.

create extension if not exists pgcrypto;

create table if not exists public.shared_photos (
  singleton_id smallint primary key default 1,
  storage_path text not null unique,
  file_name text not null,
  file_size bigint not null check (file_size > 0 and file_size <= 5242880),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint shared_photos_singleton_only check (singleton_id = 1)
);

create table if not exists public.time_capsules (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  target_year integer not null,
  created_at timestamptz not null default now()
);

create index if not exists time_capsules_target_year_created_at_idx
  on public.time_capsules (target_year, created_at desc);

alter table public.shared_photos enable row level security;
alter table public.time_capsules enable row level security;

-- No anon/authenticated policies are intentionally created. All data operations are
-- performed through Edge Functions using the service-role key, which must remain server-side.
revoke all on table public.shared_photos from anon, authenticated;
revoke all on table public.time_capsules from anon, authenticated;
grant all on table public.shared_photos to service_role;
grant all on table public.time_capsules to service_role;

-- Create/update the private bucket. Safe to re-run.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'christmas-photos',
  'christmas-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- No public Storage policies are created. The Edge Functions use the server-side
-- service-role client. Do not create anon read/write policies for this bucket.
