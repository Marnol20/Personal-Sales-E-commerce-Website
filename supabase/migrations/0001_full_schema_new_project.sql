-- ============================================================================
-- Full Migration for New Supabase Project: vtmtqvyxlxblfmzgdxch
-- Run this entire script once in the Supabase SQL Editor:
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

-- 3. Salesperson / Business Contact Table
create table if not exists public.salesperson (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null default 'Sales & Service Inquiries',
  phone text,
  email text,
  facebook_url text,
  messenger_url text,
  profile_image text,
  updated_at timestamptz not null default now()
);

-- 4. Authorized Admin Users Table
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- 5. Inquiries Table
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  contact text not null,
  message text not null,
  status text not null default 'Pending'
    check (status in ('Pending', 'Contacted', 'Completed')),
  product_id uuid references public.products(id) on delete set null,
  product_name text,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_created_at on public.products(created_at desc);
create index if not exists idx_inquiries_status on public.inquiries(status);
create index if not exists idx_inquiries_created_at on public.inquiries(created_at desc);

-- ============================================================================
-- Table Grants & Row Level Security (RLS)
-- ============================================================================

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.salesperson to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant select on public.admin_users to authenticated;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.salesperson enable row level security;
alter table public.admin_users enable row level security;
alter table public.inquiries enable row level security;

create or replace function public.is_authorized_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(auth.jwt() ->> 'email')
  );
$$;

-- Categories: public read, admin manage
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
  on public.categories for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- Products: public read, admin manage
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (true);

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- Salesperson: public read, admin manage
drop policy if exists "Public can read salesperson" on public.salesperson;
create policy "Public can read salesperson"
  on public.salesperson for select
  using (true);

drop policy if exists "Admins can manage salesperson" on public.salesperson;
create policy "Admins can manage salesperson"
  on public.salesperson for all
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- Admin users: authenticated user can check own membership
drop policy if exists "Admins can view own record" on public.admin_users;
create policy "Admins can view own record"
  on public.admin_users for select
  to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

-- Inquiries: public restricted INSERT only; authorized admins SELECT/UPDATE/DELETE
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries for insert
  to anon, authenticated
  with check (
    status = 'Pending'
    and length(trim(customer_name)) > 0
    and length(trim(contact)) > 0
    and length(trim(message)) > 0
  );

drop policy if exists "Authorized admins can read inquiries" on public.inquiries;
create policy "Authorized admins can read inquiries"
  on public.inquiries for select
  to authenticated
  using (public.is_authorized_admin());

drop policy if exists "Authorized admins can update inquiries" on public.inquiries;
create policy "Authorized admins can update inquiries"
  on public.inquiries for update
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

drop policy if exists "Authorized admins can delete inquiries" on public.inquiries;
create policy "Authorized admins can delete inquiries"
  on public.inquiries for delete
  to authenticated
  using (public.is_authorized_admin());

-- ============================================================================
-- Initial Seed Data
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
  'CEBU HI-Q MANUFACTURING CORP.',
  'Sales & Service Inquiries',
  '0993-931-7109',
  'cebuplumbingservicesandsupply@gmail.com',
  null,
  null,
  null
where not exists (select 1 from public.salesperson);

insert into public.admin_users (email)
values ('cebuplumbingservicesandsupply@gmail.com')
on conflict (email) do nothing;
