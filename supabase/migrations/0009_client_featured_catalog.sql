-- Client Requested Catalog Expansion:
-- Categories: Multi-Media Filtration System, Pressurized Water Systems, Pressure Tanks, Eurostar Water Pumps
-- Products: Packages A/B/C, Fiber Tank Diaphragm Type, Varem Bladder Type (Horizontal & Vertical), Eurostar Jet/Booster/Deep-Well Pumps
-- Idempotent: safely skips any category or product name that already exists. No prices invented (price = null -> "Price upon inquiry").
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new

-- 1. Ensure Categories Exist
insert into public.categories (name, description, image_url)
select v.name, v.description, v.image_url
from (
  values
    ('Multi-Media Filtration System', 'Automatic water softener and multi-media sand, carbon & softener tank packages with free installation.', '/packages/package-c.png'),
    ('Pressurized Water Systems', 'Complete pressurized water system packages combining pumps and pressure tanks for steady water pressure.', '/services/service-3.jpg'),
    ('Pressure Tanks', 'Fiber Tank Diaphragm Type and Varem Bladder Type pressure tanks in horizontal and vertical orientations.', '/services/service-3.jpg'),
    ('Eurostar Water Pumps', 'Eurostar Jet Pumps (DJM), Booster Pump (DKM), and Deep-Well Pumps (DPJ) from 1/2 HP to 2 HP.', '/services/service-4.jpg')
) as v(name, description, image_url)
where not exists (
  select 1 from public.categories c where lower(c.name) = lower(v.name)
);

-- 2. Insert Multi-Media Filtration System Packages A, B & C
insert into public.products (name, description, price, image_url, category_id, availability, featured, specifications)
select
  p.name,
  p.description,
  null,
  p.image_url,
  (select id from public.categories where lower(name) = 'multi-media filtration system' limit 1),
  'Available',
  true,
  p.specs::jsonb
from (
  values
    (
      'Package A – Fully Automatic Softener Set (Multi-Media Filtration System)',
      'Includes Multi-Media Fully Automatic Digital Head, FRP Tank (Blue) 10x54 (1 pc), Brine Tank 80L (1 pc), High-Grade Resin 25kg (1 bag), Pebbles 25kg (1 bag), and Industrial Salt 50kg (1 bag). Includes FREE INSTALLATION.',
      '/packages/package-a.png',
      '[{"label":"Installation","value":"FREE INSTALLATION"},{"label":"Control Head","value":"Multi-Media Fully Automatic Digital Head"},{"label":"FRP Tank","value":"10x54 (Blue) - 1 pc"},{"label":"Brine Tank","value":"80L - 1 pc"}]'
    ),
    (
      'Package B – 2-in-1 Sand, Carbon & Softener Set (Multi-Media Filtration System)',
      'Includes Multi-Media Fully Automatic Digital Head (2 pcs), FRP Tank (Blue) 10x54 (2 pcs), Brine Tank 80L (1 pc), High-Grade Resin 25kg (1 bag), Pebbles 25kg (2 bags), Industrial Salt 50kg (1 bag), Silica Sand 25kg (1 bag), and Activated Carbon 25kg (1 bag). Includes FREE INSTALLATION.',
      '/packages/package-b.png',
      '[{"label":"Installation","value":"FREE INSTALLATION"},{"label":"Control Head","value":"Multi-Media Fully Automatic Digital Head - 2 pcs"},{"label":"FRP Tank","value":"10x54 (Blue) - 2 pcs"},{"label":"Brine Tank","value":"80L - 1 pc"}]'
    ),
    (
      'Package C – Multi-Media Sand, Carbon & Softener Set (3 Tanks)',
      'Includes Multi-Media Fully Automatic Digital Head (3 pcs), FRP Tank 10x54 (3 pcs), Brine Tank 80L (1 pc), Industrial Salt 50kg (1 bag), High-Grade Resin 25kg (1 bag), Pebbles 25kg (4 bags), Silica Sand 25kg (2 bags), and Activated Carbon 25kg (1 bag). Includes FREE INSTALLATION.',
      '/packages/package-c.png',
      '[{"label":"Installation","value":"FREE INSTALLATION"},{"label":"Control Head","value":"Multi-Media Fully Automatic Digital Head - 3 pcs"},{"label":"FRP Tank","value":"10x54 - 3 pcs"},{"label":"Brine Tank","value":"80L - 1 pc"}]'
    )
) as p(name, description, image_url, specs)
where not exists (
  select 1 from public.products existing where lower(existing.name) = lower(p.name)
);

-- 3. Insert Pressure Tanks (Fiber Tank Diaphragm Type + Varem Bladder Type Horizontal & Vertical)
insert into public.products (name, description, price, image_url, category_id, availability, featured, specifications)
select
  p.name,
  p.description,
  null,
  p.image_url,
  (select id from public.categories where lower(name) = 'pressure tanks' limit 1),
  'Available',
  true,
  p.specs::jsonb
from (
  values
    (
      'Fiber Tank – Diaphragm Type Pressure Tank',
      'Corrosion-resistant Fiber Tank Diaphragm Type pressure tank for residential and commercial pressurized water systems. Available in 15, 25, 35, 50, 80, and 120 gallons.',
      '/services/service-3.jpg',
      '[{"label":"Type","value":"Fiber Tank – Diaphragm Type"},{"label":"Capacity","value":"15 gallons"},{"label":"Capacity","value":"25 gallons"},{"label":"Capacity","value":"35 gallons"},{"label":"Capacity","value":"50 gallons"},{"label":"Capacity","value":"80 gallons"},{"label":"Capacity","value":"120 gallons"}]'
    ),
    (
      'Varem Bladder Type Pressure Tank – Horizontal',
      'Varem Bladder Type pressure tank in Horizontal orientation for compact booster pump installations. Available in 20L, 40L, and 60L capacities.',
      '/services/service-3.jpg',
      '[{"label":"Type","value":"Varem Bladder Type"},{"label":"Mounting","value":"Horizontal"},{"label":"Capacity","value":"20L"},{"label":"Capacity","value":"40L"},{"label":"Capacity","value":"60L"}]'
    ),
    (
      'Varem Bladder Type Pressure Tank – Vertical',
      'Varem Bladder Type pressure tank in Vertical orientation for residential and commercial pressurized water systems. Available in 60L, 80L, 100L, and 200L capacities.',
      '/services/service-3.jpg',
      '[{"label":"Type","value":"Varem Bladder Type"},{"label":"Mounting","value":"Vertical"},{"label":"Capacity","value":"60L"},{"label":"Capacity","value":"80L"},{"label":"Capacity","value":"100L"},{"label":"Capacity","value":"200L"}]'
    )
) as p(name, description, image_url, specs)
where not exists (
  select 1 from public.products existing where lower(existing.name) = lower(p.name)
);

-- 4. Insert Eurostar Water Pumps (Jet Pumps, Booster Pump, Deep-Well Pumps)
insert into public.products (name, description, price, image_url, category_id, availability, featured, specifications)
select
  p.name,
  p.description,
  null,
  p.image_url,
  (select id from public.categories where lower(name) = 'eurostar water pumps' limit 1),
  'Available',
  p.featured,
  p.specs::jsonb
from (
  values
    ('Eurostar Jet Pump DJM-202 (2 HP)', 'Eurostar Jet Pump model DJM-202, 2 HP for residential and commercial water supply and pressurized systems.', '/services/service-4.jpg', true, '[{"label":"Model","value":"DJM-202"},{"label":"Type","value":"Jet Pump"},{"label":"Capacity","value":"2 HP"}]'),
    ('Eurostar Jet Pump DJM-152 (1.5 HP)', 'Eurostar Jet Pump model DJM-152, 1.5 HP for water transfer and pressurized systems.', '/services/service-4.jpg', false, '[{"label":"Model","value":"DJM-152"},{"label":"Type","value":"Jet Pump"},{"label":"Capacity","value":"1.5 HP"}]'),
    ('Eurostar Jet Pump DJM-100 (1 HP)', 'Eurostar Jet Pump model DJM-100, 1 HP for household and light commercial water supply.', '/services/service-4.jpg', true, '[{"label":"Model","value":"DJM-100"},{"label":"Type","value":"Jet Pump"},{"label":"Capacity","value":"1 HP"}]'),
    ('Eurostar Jet Pump DJM-75 (3/4 HP)', 'Eurostar Jet Pump model DJM-75, 3/4 HP for residential water supply.', '/services/service-4.jpg', false, '[{"label":"Model","value":"DJM-75"},{"label":"Type","value":"Jet Pump"},{"label":"Capacity","value":"3/4 HP"}]'),
    ('Eurostar Jet Pump DJM-50 (1/2 HP)', 'Eurostar Jet Pump model DJM-50, 1/2 HP for light residential water supply.', '/services/service-4.jpg', false, '[{"label":"Model","value":"DJM-50"},{"label":"Type","value":"Jet Pump"},{"label":"Capacity","value":"1/2 HP"}]'),
    ('Eurostar Booster Pump DKM-50 (1/2 HP)', 'Eurostar Booster Pump model DKM-50, 1/2 HP for boosting household water pressure.', '/services/service-4.jpg', true, '[{"label":"Model","value":"DKM-50"},{"label":"Type","value":"Booster Pump"},{"label":"Capacity","value":"1/2 HP"}]'),
    ('Eurostar Deep-Well Pump DPJ-100 (1 HP)', 'Eurostar Deep-Well Pump model DPJ-100, 1 HP for deep-well water extraction.', '/services/service-4.jpg', false, '[{"label":"Model","value":"DPJ-100"},{"label":"Type","value":"Deep-Well Pump"},{"label":"Capacity","value":"1 HP"}]'),
    ('Eurostar Deep-Well Pump DPJ-150 (1.5 HP)', 'Eurostar Deep-Well Pump model DPJ-150, 1.5 HP for deep-well water systems.', '/services/service-4.jpg', false, '[{"label":"Model","value":"DPJ-150"},{"label":"Type","value":"Deep-Well Pump"},{"label":"Capacity","value":"1.5 HP"}]'),
    ('Eurostar Deep-Well Pump DPJ-200 (2 HP)', 'Eurostar Deep-Well Pump model DPJ-200, 2 HP for high-demand deep-well installations.', '/services/service-4.jpg', true, '[{"label":"Model","value":"DPJ-200"},{"label":"Type","value":"Deep-Well Pump"},{"label":"Capacity","value":"2 HP"}]')
) as p(name, description, image_url, featured, specs)
where not exists (
  select 1 from public.products existing where lower(existing.name) = lower(p.name)
);

notify pgrst, 'reload schema';
