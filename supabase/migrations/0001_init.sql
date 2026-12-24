-- ============================================================
-- Vedic Skin Aesthetics — Initial Schema
-- Run in Supabase SQL Editor or via `supabase db push`
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- clinic_settings ----------
create table if not exists public.clinic_settings (
  id uuid primary key default gen_random_uuid(),
  clinic_name text not null default 'Vedic Skin Aesthetics',
  tagline text default '',
  phone text default '',
  whatsapp text default '',
  email text default '',
  address text default '',
  maps_url text default '',
  instagram text default '',
  facebook text default '',
  youtube text default '',
  timings text default '',
  seo_title text default '',
  seo_description text default '',
  show_price_list boolean default false,
  announcement text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- doctor_profiles ----------
create table if not exists public.doctor_profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Drx Samiksha Godge',
  credentials text[] default '{}',
  photo_url text default '',
  bio text default '',
  expertise text[] default '{}',
  philosophy text default '',
  experience_text text default '',
  published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- treatments ----------
create table if not exists public.treatments (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('skin','hair','cosmetology','nutrition')),
  title text not null,
  slug text not null unique,
  description text default '',
  image_url text default '',
  price text,
  published boolean default true,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists treatments_category_idx on public.treatments(category);
create index if not exists treatments_published_idx on public.treatments(published);

-- ---------- team_members ----------
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  qualification text default '',
  designation text default '',
  bio text default '',
  photo_url text default '',
  published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- appointments ----------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  mobile text not null,
  email text default '',
  treatment_type text not null,
  preferred_date date,
  preferred_time text,
  message text default '',
  status text not null default 'pending' check (status in ('pending','confirmed','rejected','completed')),
  notes text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists appointments_status_idx on public.appointments(status);
create index if not exists appointments_created_idx on public.appointments(created_at desc);

-- ---------- testimonials ----------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  review text not null,
  rating int default 5 check (rating between 1 and 5),
  image_url text,
  source text,
  published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- gallery_images ----------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text default 'Clinic Environment',
  image_url text not null,
  published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- awards ----------
create table if not exists public.awards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  year text,
  image_url text,
  published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- offers ----------
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  valid_until date,
  image_url text,
  published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- admin_profiles ----------
create table if not exists public.admin_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  role text default 'admin',
  created_at timestamptz default now()
);

-- ---------- updated_at trigger ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'clinic_settings','doctor_profiles','treatments','team_members',
    'appointments','testimonials','gallery_images','awards','offers'
  ] loop
    execute format('drop trigger if exists touch_%I on public.%I', t, t);
    execute format('create trigger touch_%I before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.clinic_settings enable row level security;
alter table public.doctor_profiles enable row level security;
alter table public.treatments enable row level security;
alter table public.team_members enable row level security;
alter table public.appointments enable row level security;
alter table public.testimonials enable row level security;
alter table public.gallery_images enable row level security;
alter table public.awards enable row level security;
alter table public.offers enable row level security;
alter table public.admin_profiles enable row level security;

-- Public read: published content only
create policy "public read clinic_settings" on public.clinic_settings for select using (true);
create policy "public read doctor" on public.doctor_profiles for select using (published = true);
create policy "public read treatments" on public.treatments for select using (published = true);
create policy "public read team" on public.team_members for select using (published = true);
create policy "public read testimonials" on public.testimonials for select using (published = true);
create policy "public read gallery" on public.gallery_images for select using (published = true);
create policy "public read awards" on public.awards for select using (published = true);
create policy "public read offers" on public.offers for select using (published = true);

-- Public: submit appointment enquiries (insert only, no read)
create policy "public insert appointments" on public.appointments
  for insert with check (status = 'pending');

-- Admin: full access where authenticated user exists in admin_profiles
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.admin_profiles ap
    join auth.users u on u.id = ap.user_id
    where ap.user_id = auth.uid()
  );
$$;

create policy "admin all clinic_settings" on public.clinic_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all doctor" on public.doctor_profiles for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all treatments" on public.treatments for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all team" on public.team_members for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all appointments" on public.appointments for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all testimonials" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all gallery" on public.gallery_images for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all awards" on public.awards for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all offers" on public.offers for all using (public.is_admin()) with check (public.is_admin());
create policy "admin read own profile" on public.admin_profiles for select using (user_id = auth.uid());

-- ============================================================
-- Storage bucket for website images
-- ============================================================
insert into storage.buckets (id, name, public)
values ('website-images', 'website-images', true)
on conflict (id) do nothing;

create policy "public read website images" on storage.objects
  for select using (bucket_id = 'website-images');

create policy "admin upload website images" on storage.objects
  for insert with check (bucket_id = 'website-images' and public.is_admin());

create policy "admin update website images" on storage.objects
  for update using (bucket_id = 'website-images' and public.is_admin());

create policy "admin delete website images" on storage.objects
  for delete using (bucket_id = 'website-images' and public.is_admin());
