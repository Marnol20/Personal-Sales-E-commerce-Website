-- ============================================================================
-- Cebu HIQ Personal Sales Representative Website — Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new
-- ============================================================================

-- 1. Categories Table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  image_url text,
  description text,
  created_at timestamptz not null default now()
);

-- 2. Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(12, 2),
  image_url text,
  category_id uuid references public.categories(id) on delete set null,
  availability text default 'Inquire for availability',
  featured boolean not null default false,
  specifications jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Salesperson Table (Editable through Supabase Dashboard)
create table if not exists public.salesperson (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null default 'Personal Sales Representative',
  phone text,
  email text,
  facebook_url text,
  messenger_url text,
  profile_image text,
  updated_at timestamptz not null default now()
);

-- 4. Customer Inquiries Table
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  product_name text,
  customer_name text not null,
  customer_contact text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Indexes for fast category filtering and product listing
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_created_at on public.products(created_at desc);

-- ============================================================================
-- Row Level Security (RLS)
-- Never expose the Supabase service_role key in frontend code.
-- Frontend uses the publishable/anon key with read-only catalog access.
-- ============================================================================

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.salesperson enable row level security;
alter table public.inquiries enable row level security;

-- Public read-only access for catalog and salesperson contact info
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (true);

drop policy if exists "Public can read salesperson" on public.salesperson;
create policy "Public can read salesperson"
  on public.salesperson for select
  using (true);

-- Public insert-only access for customer inquiries
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries for insert
  with check (true);

-- ============================================================================
-- Initial Placeholder Seed Data (Safe to edit in Supabase Table Editor)
-- ============================================================================

insert into public.categories (name, image_url, description)
values
  ('Water Refilling Station Equipment', 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80', 'Essential machines, controllers, sealers, and setup equipment for water stations.'),
  ('Reverse Osmosis Machines', 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80', 'Commercial and residential RO purification units for clean drinking water.'),
  ('Water Softener Systems', 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=800&q=80', 'Water softening vessels and resin systems to reduce hardness and scale.'),
  ('Water Filtration Systems', 'https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=800&q=80', 'Multi-stage sediment, carbon, and drinking water filtration assemblies.'),
  ('Water Heaters', 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80', 'Multipoint, single-point, and storage water heating systems.'),
  ('Storage Tanks', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80', 'Stainless steel and polyethylene water storage tanks for homes and stations.'),
  ('Water Pumps', 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80', 'Booster pumps, vertical multistage pumps, and deep-well water pumps.'),
  ('Pressure Tanks', 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80', 'Bladder and diaphragm pressure tanks for steady household and commercial pressure.'),
  ('Plumbing Supplies', 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80', 'Pipes, fittings, valves, floatless controllers, and sanitary installation supplies.'),
  ('Water Treatment Products', 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=800&q=80', 'Filter media, replacement cartridges, UV sterilizers, and treatment accessories.')
on conflict (name) do nothing;

insert into public.salesperson (full_name, position, phone, email, facebook_url, messenger_url, profile_image)
select
  'Cebu Plumbing Services and Supplies',
  'Sales & Service Inquiries',
  '0993-931-7109',
  'cebuplumbingservicesandsupply@gmail.com',
  null,
  null,
  null
where not exists (select 1 from public.salesperson);
