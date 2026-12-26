-- ============================================================================
-- Migration 0006: Product Ratings and Customer Reviews System
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new
-- ============================================================================

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_id uuid,
  customer_name text not null default 'Anonymous Customer',
  customer_email text not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  status text not null default 'Pending'
    check (status in ('Pending', 'Approved', 'Rejected')),
  admin_reply text,
  created_at timestamptz not null default now()
);

-- Enforce one review per product per customer email (case-insensitive)
create unique index if not exists idx_reviews_unique_product_email
  on public.reviews (product_id, lower(customer_email));

create index if not exists idx_reviews_product_status
  on public.reviews (product_id, status);

create index if not exists idx_reviews_created_at
  on public.reviews (created_at desc);

-- Table-level grants
grant usage on schema public to anon, authenticated;
grant select, insert on public.reviews to anon, authenticated;
grant update, delete on public.reviews to authenticated;

-- Enable Row Level Security
alter table public.reviews enable row level security;

-- Public visitors can ONLY read Approved reviews
drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews"
  on public.reviews for select
  to anon, authenticated
  using (status = 'Approved' or public.is_authorized_admin());

-- Public visitors can ONLY submit Pending reviews with valid rating & fields
drop policy if exists "Public can submit pending reviews" on public.reviews;
create policy "Public can submit pending reviews"
  on public.reviews for insert
  to anon, authenticated
  with check (
    status = 'Pending'
    and rating >= 1
    and rating <= 5
    and length(trim(customer_email)) > 3
    and length(trim(comment)) > 0
  );

-- Only authorized admins can update (approve, reject, reply) reviews
drop policy if exists "Authorized admins can update reviews" on public.reviews;
create policy "Authorized admins can update reviews"
  on public.reviews for update
  to authenticated
  using (public.is_authorized_admin())
  with check (public.is_authorized_admin());

-- Only authorized admins can delete reviews
drop policy if exists "Authorized admins can delete reviews" on public.reviews;
create policy "Authorized admins can delete reviews"
  on public.reviews for delete
  to authenticated
  using (public.is_authorized_admin());

notify pgrst, 'reload schema';
