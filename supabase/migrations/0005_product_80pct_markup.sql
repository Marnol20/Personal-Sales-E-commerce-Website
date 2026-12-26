-- ============================================================================
-- Migration 0005: Automatic 80% Price Markup Support (Double-Markup Proof)
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new
-- ============================================================================

-- 1. Add original_price and markup_applied columns to existing products table
alter table public.products
  add column if not exists original_price numeric(12, 2);

alter table public.products
  add column if not exists markup_applied boolean not null default false;

-- 2. Back up existing product prices into original_price and apply 80% markup ONCE
--    - Only touches rows where markup_applied = false and price is not null
--    - Never applies 80% twice (idempotent)
--    - Leaves products with NULL price untouched for admin review
update public.products
set
  original_price = coalesce(original_price, price),
  price = round((coalesce(original_price, price) * 1.80)::numeric, 2),
  markup_applied = true
where markup_applied = false
  and coalesce(original_price, price) is not null;

notify pgrst, 'reload schema';
