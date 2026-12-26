-- Safely move any products from "Tank & Storage" to "Storage Tanks", then delete "Tank & Storage"
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new

update public.products
set category_id = (select id from public.categories where lower(name) = 'storage tanks' limit 1)
where category_id = (select id from public.categories where lower(name) = 'tank & storage' limit 1);

delete from public.categories
where lower(name) = 'tank & storage';

notify pgrst, 'reload schema';
