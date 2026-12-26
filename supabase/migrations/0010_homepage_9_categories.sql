-- Ensure all 9 Homepage Product Categories exist in Supabase with actual product photos
-- Idempotent: skips any category name that already exists; preserves all existing products & prices.
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new

insert into public.categories (name, description, image_url)
select v.name, v.description, v.image_url
from (
  values
    ('Multi-Media Filtration System', 'Automatic water softener and multi-media sand, carbon & softener tank sets (Packages A, B & C) with FREE INSTALLATION.', '/categories/multi-media-filtration.jpg'),
    ('Pressure Tank – Fiber Tank (Diaphragm Type)', 'Corrosion-resistant Fiber Tank Diaphragm Type pressure tanks (15, 25, 35, 50, 80, 120 gallons).', '/categories/actual-pressure-tank.jpg'),
    ('Pressure Tank – Bladder Type', 'Varem Bladder Type pressure tanks in Horizontal (20L–60L) and Vertical (60L–200L) orientations.', '/categories/bladder-pressure-tank.jpg'),
    ('Water Pump – Jet Pump', 'Eurostar Jet Pump series (DJM-50 to DJM-202, 1/2 HP to 2 HP).', '/categories/jet-pump.jpg'),
    ('Water Pump – Booster', 'Eurostar Booster Pump (DKM-50 – 1/2 HP) for boosting residential & commercial water pressure.', '/categories/booster-pump.jpg'),
    ('Water Pump – Deep-Well', 'Eurostar Deep-Well Pumps (DPJ-100 1 HP, DPJ-150 1.5 HP, DPJ-200 2 HP).', '/categories/deep-well-pump.jpg'),
    ('Water Heater – Instantaneous', 'Single-Point and Multi-Point instantaneous electric water heaters.', '/categories/instantaneous-heater.jpg'),
    ('Storage Heaters', 'Electric storage water heaters in 25, 35, 50, and 100 gallon capacities.', '/services/service-2.jpg'),
    ('Storage Tanks', 'Stainless Steel Tanks and Polyethylene (P.E.) Tanks in 500L, 775L, 1000L, 1500L, and 2000L.', '/categories/storage-tanks.jpg')
) as v(name, description, image_url)
where not exists (
  select 1 from public.categories c where lower(c.name) = lower(v.name)
);

-- Update Package A, B, C product photos if they already exist in `products`
update public.products
set image_url = '/packages/package-a-real.jpg'
where lower(name) like 'package a%';

update public.products
set image_url = '/packages/package-b-real.jpg'
where lower(name) like 'package b%';

update public.products
set image_url = '/packages/package-c-real.jpg'
where lower(name) like 'package c%';

-- Update Pressure Tank & Eurostar Pump photos in `products`
update public.products set image_url = '/products/fiber-tank-diaphragm.jpg' where lower(name) like '%fiber tank%';
update public.products set image_url = '/products/varem-vertical.jpg' where lower(name) like '%varem bladder%vertical%';
update public.products set image_url = '/products/varem-vertical.jpg' where lower(name) like '%varem bladder%horizontal%';
update public.products set image_url = '/products/eurostar-djm-202.jpg' where lower(name) like '%djm-202%' or lower(name) like '%djm-152%';
update public.products set image_url = '/products/eurostar-djm-100.jpg' where lower(name) like '%djm-100%' or lower(name) like '%djm-75%' or lower(name) like '%djm-50%';
update public.products set image_url = '/products/eurostar-dkm-50.jpg' where lower(name) like '%dkm-50%';
update public.products set image_url = '/products/eurostar-dpj-200.jpg' where lower(name) like '%dpj-200%' or lower(name) like '%dpj-150%';
update public.products set image_url = '/products/eurostar-submersible.jpg' where lower(name) like '%dpj-100%';

notify pgrst, 'reload schema';
