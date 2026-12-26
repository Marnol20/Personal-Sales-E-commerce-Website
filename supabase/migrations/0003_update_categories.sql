-- ============================================================================
-- Migration 0003: Replace Categories with Your Exact 11 Categories
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/vtmtqvyxlxblfmzgdxch/sql/new
-- ============================================================================

-- Remove old unused categories (any category with products assigned will be kept safely)
delete from public.categories
where id not in (
  select distinct category_id from public.products where category_id is not null
);

-- Insert your exact 11 categories
insert into public.categories (name, image_url, description)
values
  ('Reverse Osmosis Machine', 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80', 'Commercial and residential reverse osmosis machines.'),
  ('Pump', 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80', 'Booster pumps, vertical multistage pumps, and deep-well pumps.'),
  ('Membrane', 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80', 'High-rejection RO membranes for water purification systems.'),
  ('Control Valve Head', 'https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=800&q=80', 'Automatic and manual control valve heads for filtration and softeners.'),
  ('Ultraviolet Sterilizer', 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=800&q=80', 'Ultraviolet water disinfection units and replacement lamps.'),
  ('Media Filter', 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=800&q=80', 'Resin, activated carbon, silica sand, and filtration media.'),
  ('Filter', 'https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=800&q=80', 'Sediment, carbon block, and replacement filter cartridges.'),
  ('Filter Housing', 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80', 'Slim and big blue filter housings for 10-inch and 20-inch filters.'),
  ('Tank & Storage', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80', 'Stainless steel tanks, FRP vessels, pressure tanks, and storage tanks.'),
  ('Pipe & Fittings', 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80', 'High-pressure uPVC pipes, PPR pipes, valves, and plumbing fittings.'),
  ('Parts & Accessories', 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80', 'Controllers, switches, gauges, heat guns, sealers, and station accessories.')
on conflict (name) do nothing;
