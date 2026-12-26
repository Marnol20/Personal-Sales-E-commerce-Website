-- ============================================================================
-- Migration: Complete Customer Inquiry Management Workflow
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new
-- ============================================================================

-- 1. Authorized Admins Table (controls who can read/update/delete inquiries)
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Authenticated users can only check their own admin membership
drop policy if exists "Admins can view own record" on public.admin_users;
create policy "Admins can view own record"
  on public.admin_users for select
  to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

-- Helper function to check whether the current authenticated user is an authorized admin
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

-- 2. Inquiries Table (create if missing, or safely add missing columns if it exists)
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  contact text not null,
  message text not null,
  status text not null default 'Pending'
    check (status in ('Pending', 'Contacted', 'Completed')),
  product_id uuid,
  product_name text,
  created_at timestamptz not null default now()
);

-- If an older inquiries table existed with customer_contact instead of contact, ensure columns exist
alter table public.inquiries add column if not exists contact text;
alter table public.inquiries add column if not exists status text not null default 'Pending';
alter table public.inquiries add column if not exists created_at timestamptz not null default now();

create index if not exists idx_inquiries_status on public.inquiries(status);
create index if not exists idx_inquiries_created_at on public.inquiries(created_at desc);

-- 3. Row Level Security (RLS) on inquiries
alter table public.inquiries enable row level security;

-- Public visitors can ONLY insert new Pending inquiries with non-empty fields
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

-- Only authorized administrators can read inquiries
drop policy if exists "Authorized admins can read inquiries" on public.inquiries;
create policy "Authorized admins can read inquiries"
  on public.inquiries for select
  to authenticated
  using (public.is_authorized_admin());

-- Only authorized administrators can update inquiries
drop policy if exists "Authorized admins can update inquiries" on public.inquiries;
create policy "Authorized admins can update inquiries"
  on public.inquiries for update
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- Only authorized administrators can delete inquiries
drop policy if exists "Authorized admins can delete inquiries" on public.inquiries;
create policy "Authorized admins can delete inquiries"
  on public.inquiries for delete
  to authenticated
  using (public.is_authorized_admin());

-- 4. Seed default admin email (also create this user in Supabase Auth -> Users)
insert into public.admin_users (email)
values ('cebuplumbingservicesandsupply@gmail.com')
on conflict (email) do nothing;
