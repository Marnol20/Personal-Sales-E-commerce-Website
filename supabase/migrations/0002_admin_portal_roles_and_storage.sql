-- ============================================================================
-- Migration 0002: Admin Portal Roles, Table Grants & Supabase Storage Bucket
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new
-- ============================================================================

-- 1. Safely extend existing admin_users table with role & full_name (no duplicate tables)
alter table public.admin_users
  add column if not exists role text not null default 'admin'
    check (role in ('owner', 'admin'));

alter table public.admin_users
  add column if not exists full_name text;

-- Promote primary business email to owner
update public.admin_users
set role = 'owner'
where lower(email) = 'cebuplumbingservicesandsupply@gmail.com';

-- 2. Helper function to check if current authenticated user is an owner
create or replace function public.is_owner_admin()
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
      and role = 'owner'
  );
$$;

-- 3. Table-level grants for authenticated administrators (enforced by RLS)
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.salesperson to authenticated;
grant select, insert, update, delete on public.admin_users to authenticated;
grant select, update, delete on public.inquiries to authenticated;

-- 4. Strict RLS on admin_users:
--    - Any authorized admin can view admin_users list
--    - ONLY owners can insert, update, or delete admin_users (prevents self-promotion)
drop policy if exists "Admins can view own record" on public.admin_users;
drop policy if exists "Authorized admins can view admin_users" on public.admin_users;
create policy "Authorized admins can view admin_users"
  on public.admin_users for select
  to authenticated
  using (public.is_authorized_admin());

drop policy if exists "Only owners can insert admin_users" on public.admin_users;
create policy "Only owners can insert admin_users"
  on public.admin_users for insert
  to authenticated
  with check (public.is_owner_admin());

drop policy if exists "Only owners can update admin_users" on public.admin_users;
create policy "Only owners can update admin_users"
  on public.admin_users for update
  to authenticated
  using (public.is_owner_admin())
  with check (public.is_owner_admin());

drop policy if exists "Only owners can delete admin_users" on public.admin_users;
create policy "Only owners can delete admin_users"
  on public.admin_users for delete
  to authenticated
  using (public.is_owner_admin());

-- 5. Supabase Storage bucket `media` for product, category & salesperson images
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view media" on storage.objects;
create policy "Public can view media"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Authorized admins can upload media" on storage.objects;
create policy "Authorized admins can upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_authorized_admin());

drop policy if exists "Authorized admins can update media" on storage.objects;
create policy "Authorized admins can update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_authorized_admin());

drop policy if exists "Authorized admins can delete media" on storage.objects;
create policy "Authorized admins can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_authorized_admin());

notify pgrst, 'reload schema';
