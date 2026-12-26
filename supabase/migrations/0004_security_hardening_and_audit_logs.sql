-- ============================================================================
-- Migration 0004: Security Hardening & Append-Only Admin Audit Logs
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new
-- ============================================================================

-- 1. Append-only Security Audit Logs (never store passwords, tokens, or secrets)
create table if not exists public.security_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text,
  action text not null,
  target_type text,
  target_id text,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at
  on public.security_audit_logs(created_at desc);

alter table public.security_audit_logs enable row level security;

-- Least-privilege grants
revoke all on public.security_audit_logs from anon, public;
grant select, insert on public.security_audit_logs to authenticated;

-- Only authorized admins can insert and read audit logs; NO ONE can update or delete
drop policy if exists "Authorized admins can read audit logs" on public.security_audit_logs;
create policy "Authorized admins can read audit logs"
  on public.security_audit_logs for select
  to authenticated
  using (public.is_authorized_admin());

drop policy if exists "Authorized admins can insert audit logs" on public.security_audit_logs;
create policy "Authorized admins can insert audit logs"
  on public.security_audit_logs for insert
  to authenticated
  with check (public.is_authorized_admin());

-- 2. Enforce least-privilege on inquiries & admin_users for anon role
revoke select, update, delete on public.inquiries from anon, public;
revoke all on public.admin_users from anon, public;
revoke insert, update, delete on public.products from anon, public;
revoke insert, update, delete on public.categories from anon, public;
revoke insert, update, delete on public.salesperson from anon, public;

notify pgrst, 'reload schema';
