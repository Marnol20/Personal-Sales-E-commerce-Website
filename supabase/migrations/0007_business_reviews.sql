-- Centralized Business Ratings & Reviews table for Cebu Plumbing
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new

create table if not exists public.business_reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null default 'Anonymous Customer',
  customer_email text not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  admin_reply text,
  created_at timestamptz not null default now()
);

create index if not exists idx_business_reviews_status on public.business_reviews (status);
create index if not exists idx_business_reviews_rating on public.business_reviews (rating);
create index if not exists idx_business_reviews_created_at on public.business_reviews (created_at desc);

-- Table grants for PostgREST
grant usage on schema public to anon, authenticated;
grant select, insert on table public.business_reviews to anon;
grant select, insert, update, delete on table public.business_reviews to authenticated;

-- Enable Row Level Security
alter table public.business_reviews enable row level security;

-- Drop old policies if re-running
drop policy if exists "Public can read approved business reviews" on public.business_reviews;
drop policy if exists "Public can submit pending business reviews" on public.business_reviews;
drop policy if exists "Admins can read all business reviews" on public.business_reviews;
drop policy if exists "Admins can update business reviews" on public.business_reviews;
drop policy if exists "Admins can delete business reviews" on public.business_reviews;

-- 1. Public visitors can only read Approved reviews
create policy "Public can read approved business reviews"
  on public.business_reviews
  for select
  to anon, authenticated
  using (status = 'Approved');

-- 2. Public visitors can submit new reviews only as Pending with no admin reply
create policy "Public can submit pending business reviews"
  on public.business_reviews
  for insert
  to anon, authenticated
  with check (
    status = 'Pending'
    and admin_reply is null
    and rating >= 1
    and rating <= 5
    and length(trim(comment)) > 0
    and length(trim(customer_email)) > 3
  );

-- 3. Authorized admins can read all business reviews
create policy "Admins can read all business reviews"
  on public.business_reviews
  for select
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where lower(email) = lower(auth.jwt() ->> 'email')
    )
  );

-- 4. Authorized admins can approve, reject, or reply to business reviews
create policy "Admins can update business reviews"
  on public.business_reviews
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where lower(email) = lower(auth.jwt() ->> 'email')
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where lower(email) = lower(auth.jwt() ->> 'email')
    )
  );

-- 5. Authorized admins can delete business reviews
create policy "Admins can delete business reviews"
  on public.business_reviews
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where lower(email) = lower(auth.jwt() ->> 'email')
    )
  );

notify pgrst, 'reload schema';
