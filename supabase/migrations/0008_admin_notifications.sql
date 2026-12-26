-- Real-Time Admin Notifications & Web Push Subscriptions
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new

-- 1. Web Push Subscriptions table (admin devices)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  device_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_push_subscriptions_admin on public.push_subscriptions (admin_user_id);

-- 2. Admin Notification History table
create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('inquiry', 'review', 'system')),
  title text not null,
  message text not null,
  target_url text not null default '/admin/dashboard',
  reference_id text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_admin_notifications_unique_ref
  on public.admin_notifications (type, reference_id)
  where reference_id is not null;

create index if not exists idx_admin_notifications_created
  on public.admin_notifications (created_at desc);

-- Grants
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.push_subscriptions to authenticated;
grant select, insert, update, delete on table public.admin_notifications to authenticated;

-- Enable RLS
alter table public.push_subscriptions enable row level security;
alter table public.admin_notifications enable row level security;

-- Drop old policies if re-running
drop policy if exists "Admins can manage push subscriptions" on public.push_subscriptions;
drop policy if exists "Admins can manage admin notifications" on public.admin_notifications;

create policy "Admins can manage push subscriptions"
  on public.push_subscriptions
  for all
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

create policy "Admins can manage admin notifications"
  on public.admin_notifications
  for all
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

-- 3. Automatic trigger: record notification whenever a new inquiry is inserted
create or replace function public.log_inquiry_notification()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.admin_notifications (type, title, message, target_url, reference_id)
  values (
    'inquiry',
    'NEW CUSTOMER INQUIRY',
    coalesce(new.customer_name, 'A customer') ||
      case
        when new.product_name is not null and length(trim(new.product_name)) > 0
          then ' inquired about ' || left(new.product_name, 100)
        else ' submitted a new inquiry.'
      end,
    '/admin/inquiries',
    new.id::text
  )
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists trg_log_inquiry_notification on public.inquiries;
create trigger trg_log_inquiry_notification
  after insert on public.inquiries
  for each row
  execute function public.log_inquiry_notification();

-- 4. Automatic trigger: record notification whenever a new business review is inserted
create or replace function public.log_business_review_notification()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.admin_notifications (type, title, message, target_url, reference_id)
  values (
    'review',
    'NEW CUSTOMER REVIEW',
    coalesce(new.customer_name, 'A customer') || ' submitted a ' ||
      coalesce(new.rating::text, '5') || '-star review. Approval is required.',
    '/admin/reviews',
    new.id::text
  )
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists trg_log_business_review_notification on public.business_reviews;
create trigger trg_log_business_review_notification
  after insert on public.business_reviews
  for each row
  execute function public.log_business_review_notification();

-- 5. Enable Supabase Realtime publication for live admin alerts
do $$
begin
  begin
    alter publication supabase_realtime add table public.inquiries;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.business_reviews;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.admin_notifications;
  exception when duplicate_object then null;
  end;
end $$;

notify pgrst, 'reload schema';
