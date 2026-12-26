/**
 * CEBU PLUMBING SERVICES AND SUPPLIES — Catalog, Services, Packages & Brands
 * Note: Prices and technical specifications are editable placeholders until
 * actual product details are provided or loaded from Supabase.
 */

export const CATEGORIES = [
  {
    id: 'reverse-osmosis-machine',
    name: 'Reverse Osmosis Machine',
    description: 'Commercial and residential reverse osmosis machines.',
    image: '/services/service-8.jpg',
  },
  {
    id: 'pump',
    name: 'Pump',
    description: 'Booster pumps, vertical multistage pumps, and deep-well pumps.',
    image: '/services/service-4.jpg',
  },
  {
    id: 'membrane',
    name: 'Membrane',
    description: 'High-rejection RO membranes for water purification systems.',
    image: '/services/service-8.jpg',
  },
  {
    id: 'control-valve-head',
    name: 'Control Valve Head',
    description: 'Automatic and manual control valve heads for filtration and softeners.',
    image: '/services/service-1.jpg',
  },
  {
    id: 'ultraviolet-sterilizer',
    name: 'Ultraviolet Sterilizer',
    description: 'Ultraviolet water disinfection units and replacement lamps.',
    image: '/services/service-9.jpg',
  },
  {
    id: 'media-filter',
    name: 'Media Filter',
    description: 'Resin, activated carbon, silica sand, and filtration media.',
    image: '/services/service-9.jpg',
  },
  {
    id: 'filter',
    name: 'Filter',
    description: 'Sediment, carbon block, and replacement filter cartridges.',
    image: '/services/service-7.jpg',
  },
  {
    id: 'filter-housing',
    name: 'Filter Housing',
    description: 'Slim and big blue filter housings for 10-inch and 20-inch filters.',
    image: '/services/service-7.jpg',
  },
  {
    id: 'pipe-and-fittings',
    name: 'Pipe & Fittings',
    description: 'High-pressure uPVC pipes, PPR pipes, valves, and plumbing fittings.',
    image: '/services/service-5.jpg',
  },
  {
    id: 'parts-and-accessories',
    name: 'Parts & Accessories',
    description: 'Controllers, switches, gauges, heat guns, sealers, and station accessories.',
    image: '/services/service-6.jpg',
  },
];

export const PRODUCTS = [];

export const SERVICES = [
  {
    id: 'svc-water-softener-filtration',
    title: 'Water Softener & Drinking Filtration',
    description:
      'Supply and installation of water softening and drinking water filtration systems for cleaner, safer water.',
    detailedDescription:
      'We supply and install residential and commercial water softening vessels and multi-stage drinking water filtration assemblies designed to reduce hard-water scale, sediment, chlorine taste, and impurities across every tap.',
    options: [
      'Package A – Fully Automatic Softener Set',
      'Package B – 2-in-1 Sand, Carbon & Softener Set',
      'Package C – Multi-Media Sand, Carbon & Softener Set (3 Tanks)',
      'Residential & Commercial Drinking Water Filtration Systems',
    ],
    benefits: [
      'Protects pipes, water heaters, and fixtures from mineral buildup',
      'Improves water clarity, taste, and everyday usability',
      'Includes professional setup and media loading',
    ],
    relatedCategory: 'Filter',
    image: '/services/service-1.jpg',
  },
  {
    id: 'svc-heating-systems',
    title: 'Heating Systems',
    description:
      'Installation and servicing of residential and commercial water heating systems.',
    detailedDescription:
      'Complete supply, installation, and servicing of single-point, multi-point, and storage water heaters tailored for homes, apartments, and commercial establishments.',
    options: [
      'Multi-Point Water Heaters',
      'Single-Point Water Heaters',
      'Storage Heaters: 25 gal / 35 gal / 50 gal / 100 gal',
    ],
    benefits: [
      'Safe electrical and plumbing integration',
      'Consistent hot water delivery across multiple outlets',
      'Sized properly for household or commercial demand',
    ],
    relatedCategory: 'Pipe & Fittings',
    image: '/services/service-2.jpg',
  },
  {
    id: 'svc-pressurized-systems',
    title: 'Pressurized Systems',
    description:
      'Design and setup of pressurized water systems using Eurostar pumps, Fiber Tank diaphragm tanks, and Varem bladder pressure tanks.',
    detailedDescription:
      'We engineer and install complete residential and commercial pressurized water distribution systems combining Eurostar booster/jet pumps with Fiber Tank Diaphragm Type or Varem Bladder Type pressure tanks for steady, reliable water pressure on every floor.',
    options: [
      'Fiber Tank – Diaphragm Type: 15 / 25 / 35 / 50 / 80 / 120 gallons',
      'Varem Bladder Type (Horizontal): 20L / 40L / 60L',
      'Varem Bladder Type (Vertical): 60L / 80L / 100L / 200L',
      'Eurostar Pump Pairing & Pressure Switch Calibration',
    ],
    benefits: [
      'Eliminates weak shower and faucet pressure across multi-story homes and buildings',
      'Reduces pump short-cycling and extends motor lifespan',
      'Properly sized tank and pump pairing for residential and commercial demand',
    ],
    relatedCategory: 'Pressure Tanks',
    image: '/services/service-3.jpg',
  },
  {
    id: 'svc-pump-deepwell',
    title: 'Water Pump & Deep-Well Systems',
    description:
      'Supply, installation, and servicing of Eurostar Jet, Booster, and Deep-Well water pumping systems.',
    detailedDescription:
      'Reliable water pumping solutions for residential, agricultural, and commercial water sources—featuring Eurostar Jet Pumps (DJM-50 to DJM-202), Booster Pumps (DKM-50), and Deep-Well Pumps (DPJ-100 to DPJ-200) from 1/2 HP to 2 HP.',
    options: [
      'Eurostar Jet Pumps: DJM-50 (1/2 HP), DJM-75 (3/4 HP), DJM-100 (1 HP), DJM-152 (1.5 HP), DJM-202 (2 HP)',
      'Eurostar Booster Pump: DKM-50 (1/2 HP)',
      'Eurostar Deep-Well Pumps: DPJ-100 (1 HP), DPJ-150 (1.5 HP), DPJ-200 (2 HP)',
      'Floatless Controllers & Automated Pump Protection',
    ],
    benefits: [
      'Proper horsepower sizing matched to your water source depth and flow rate',
      'Automated tank level control to prevent dry-run damage',
      'Dependable local parts, installation, and servicing support',
    ],
    relatedCategory: 'Eurostar Water Pumps',
    image: '/services/service-4.jpg',
  },
  {
    id: 'svc-hot-cold-pipeline',
    title: 'Hot & Cold Pipeline Installation',
    description:
      'Professional hot and cold water pipeline layout and installation for homes and buildings.',
    detailedDescription:
      'Clean, pressure-tested hot and cold water piping installations using durable high-pressure pipes and fittings for new builds and renovations.',
    options: [
      'High-Pressure uPVC & Hot/Cold Pipe Runs',
      'Water Heater Line Integration',
      'Valve, Manifold & Isolation Setup',
    ],
    benefits: [
      'Leak-resistant joints and neat pipe routing',
      'Balanced flow for both hot and cold outlets',
      'Built for long-term durability and easy servicing',
    ],
    relatedCategory: 'Pipe & Fittings',
    image: '/services/service-5.jpg',
  },
  {
    id: 'svc-product-installation',
    title: 'Product Installation',
    description:
      'Proper on-site installation of tanks, pumps, heaters, filters, and plumbing equipment.',
    detailedDescription:
      'From stainless steel and P.E. storage tanks to reverse osmosis units, UV sterilizers, and water heaters, our team handles safe, clean on-site installation.',
    options: [
      'Stainless Steel & P.E. Storage Tanks (500L / 775L / 1000L / 1500L / 2000L)',
      'Reverse Osmosis Machines (75 GPD / 100 GPD / 200 GPD)',
      'Ultraviolet Sterilizers & Multi-Stage Filter Housings',
    ],
    benefits: [
      'Installed to manufacturer-recommended practices',
      'Tested for pressure, leaks, and proper operation before handover',
      'Saves time and avoids costly installation mistakes',
    ],
    relatedCategory: 'Parts & Accessories',
    image: '/services/service-6.jpg',
  },
  {
    id: 'svc-maintenance-repair',
    title: 'Maintenance & Repair',
    description:
      'Preventive maintenance, filter replacement, troubleshooting, and repair services.',
    detailedDescription:
      'Keep your water treatment systems, pumps, and plumbing lines operating smoothly with scheduled media/filter replacement, backwash tuning, and prompt repair.',
    options: [
      'Filter Cartridge & Media Replacement (Resin, Carbon, Silica Sand)',
      'Pump, Pressure Tank & Control Valve Head Servicing',
      'Leak Detection & Pipeline Repair',
    ],
    benefits: [
      'Maintains consistent water quality and system efficiency',
      'Prevents unexpected breakdowns and costly replacements',
      'Responsive local support in Cebu',
    ],
    relatedCategory: 'Media Filter',
    image: '/services/service-7.jpg',
  },
  {
    id: 'svc-refilling-station-setup',
    title: 'Water Refilling Station Setup',
    description:
      'Complete water refilling station equipment supply, layout, and installation support.',
    detailedDescription:
      'End-to-end equipment supply and installation for water refilling station startups and upgrades, featuring our Single Membrane Setup and Multi-Media Softener Packages.',
    options: [
      'Single Membrane Water Refilling Station Setup (75–80 GPD)',
      '2 pcs 1000L Storage Tanks & Booster/Vertical Pumps',
      'Free 50 pcs 5-Gallon Containers, Heat Gun & Plastic Sealer',
    ],
    benefits: [
      'Complete set — ready for installation',
      'All essential station equipment sourced from one trusted supplier',
      'Ongoing parts, membranes, and maintenance support',
    ],
    relatedCategory: 'Reverse Osmosis Machine',
    image: '/services/service-8.jpg',
  },
  {
    id: 'svc-water-treatment',
    title: 'Residential & Commercial Water Treatment',
    description:
      'Tailored water treatment solutions for households, offices, and commercial establishments.',
    detailedDescription:
      'Custom-configured water treatment systems combining multi-media filtration, water softening, reverse osmosis, and UV sterilization for residential and commercial buildings.',
    options: [
      'Multi-Media Sand, Carbon & Softener Sets (Packages A, B & C)',
      'Reverse Osmosis Purification (75 / 100 / 200 GPD & Commercial)',
      'Ultraviolet Sterilization Units',
    ],
    benefits: [
      'Clean, safe water tailored to your building water source',
      'Scalable for homes, offices, restaurants, and commercial buildings',
      'Free installation included on Water Softener Set Packages A, B & C',
    ],
    relatedCategory: 'Ultraviolet Sterilizer',
    image: '/services/service-9.jpg',
  },
  {
    id: 'svc-pipeline-sanitary',
    title: 'Residential & Commercial Pipeline & Sanitary Installation',
    description:
      'Reliable plumbing, water supply, and sanitary line installations for residential and commercial projects.',
    detailedDescription:
      'Full-scope plumbing and sanitary line installation for residential homes and commercial buildings, ensuring clean water distribution and dependable drainage.',
    options: [
      'Main Water Supply & Distribution Lines',
      'Sanitary & Drainage Pipeline Installation',
      'Fixture Rough-In & Final Commissioning',
    ],
    benefits: [
      'Clean workmanship for residential and commercial projects',
      'Quality pipes, valves, and fittings',
      'Reliable after-installation maintenance support',
    ],
    relatedCategory: 'Pipe & Fittings',
    image: '/services/service-10.jpg',
  },
];

export const SINGLE_MEMBRANE_SETUP = {
  id: 'single-membrane-setup',
  name: 'Single Membrane Water Refilling Station Setup',
  badge: 'COMPLETE SET – READY FOR INSTALLATION',
  image: '/packages/single-membrane.png',
  description:
    'Complete turnkey water refilling station equipment package designed for reliable purified water production and immediate station setup.',
  specifications: [
    'Reverse Osmosis Machine (Single Membrane 75–80 GPD)',
    '2 pcs 1000L Storage Tanks',
    'Booster Pump 1HP / Vertical Pump 1.5HP',
    'Free 50 pcs 5-Gallon Containers',
    'Heat Gun',
    'Plastic Sealer',
  ],
  benefits: [
    'Complete set — ready for installation',
    'Includes free 50 pcs 5-gallon containers to start operations right away',
    'Supported by local Cebu Plumbing installation and maintenance services',
  ],
};

export const REFILLING_STATION_PACKAGE_ITEMS = SINGLE_MEMBRANE_SETUP.specifications;

export const WATER_SOFTENER_PACKAGES = [
  {
    id: 'package-a',
    name: 'Package A',
    title: 'PACKAGE A – FULLY AUTOMATIC SOFTENER SET',
    subtitle: 'Fully Automatic Softener Set',
    image: '/packages/package-a-real.jpg',
    freeInstallation: true,
    description:
      'A compact, single-vessel fully automatic water softening system built to reduce hard-water minerals and protect household and commercial plumbing lines.',
    specifications: [
      'Multi-Media Fully Automatic Digital Head',
      'FRP Tank (Blue) 10×54 – 1 pc',
      'Brine Tank 80L – 1 pc',
      'High-Grade Resin 25kg – 1 bag',
      'Pebbles 25kg – 1 bag',
      'Industrial Salt 50kg – 1 bag',
    ],
    benefits: [
      'Automated digital regeneration cycle for hands-free maintenance',
      'Reduces calcium and magnesium scale on heaters, pipes, and faucets',
      'Includes FREE INSTALLATION',
    ],
  },
  {
    id: 'package-b',
    name: 'Package B',
    title: 'PACKAGE B – 2-IN-1 SAND, CARBON & SOFTENER SET',
    subtitle: '2-in-1 Sand, Carbon & Softener Set',
    image: '/packages/package-b-real.jpg',
    freeInstallation: true,
    description:
      'Dual-tank water treatment package combining multi-media filtration, activated carbon odor/chlorine reduction, and automatic water softening.',
    specifications: [
      'Multi-Media Fully Automatic Digital Head – 2 pcs',
      'FRP Tank (Blue) 10×54 – 2 pcs',
      'Brine Tank 80L – 1 pc',
      'High-Grade Resin 25kg – 1 bag',
      'Pebbles 25kg – 2 bags',
      'Industrial Salt 50kg – 1 bag',
      'Activated Carbon 25kg – 1 bag',
    ],
    benefits: [
      'Two-stage automatic digital control for filtration and softening',
      'Improves water taste, odor, clarity, and softness simultaneously',
      'Includes FREE INSTALLATION',
    ],
  },
  {
    id: 'package-c',
    name: 'Package C',
    title: 'PACKAGE C – MULTI-MEDIA SAND, CARBON & SOFTENER SET (3 TANKS)',
    subtitle: 'Multi-Media Sand, Carbon & Softener Set (3 Tanks)',
    image: '/packages/package-c-real.jpg',
    freeInstallation: true,
    description:
      'Comprehensive 3-tank whole-building water treatment system with dedicated silica sand sediment filtration, activated carbon treatment, and automatic softening.',
    specifications: [
      'Multi-Media Fully Automatic Digital Head – 3 pcs',
      'FRP Tank 10×54 – 3 pcs',
      'Brine Tank 80L – 1 pc',
      'Industrial Salt 50kg – 1 bag',
      'High-Grade Resin 25kg – 1 bag',
      'Pebbles 25kg – 4 bags',
      'Silica Sand 25kg – 2 bags',
      'Activated Carbon 25kg – 1 bag',
    ],
    benefits: [
      'Dedicated 3-vessel filtration for heavy sediment, chlorine, and hard water',
      'Ideal for larger residences, commercial buildings, and station pre-treatment',
      'Includes FREE INSTALLATION',
    ],
  },
];

export const BROCHURE_EQUIPMENT = [
  {
    id: 'eq-water-heaters',
    name: 'Water Heaters',
    description: 'Reliable electric water heating units for residential and commercial use.',
    specs: [
      'Multi-Point Types',
      'Single-Point Types',
      'Storage Heaters: 25 gal / 35 gal / 50 gal / 100 gal',
    ],
  },
  {
    id: 'eq-storage-tanks',
    name: 'Storage Tanks',
    description: 'Durable water storage tanks for homes, buildings, and refilling stations.',
    specs: [
      'Stainless Steel Tanks',
      'P.E. Tanks',
      'Capacities: 500L / 775L / 1000L / 1500L / 2000L',
    ],
  },
  {
    id: 'eq-water-pumps',
    name: 'Water Pumps',
    description: 'Dependable pumping solutions for pressurized lines and deep-well sources.',
    specs: ['Booster Pump', 'Shallow Pump', 'Deep-Well Pump'],
  },
  {
    id: 'eq-ro-machines',
    name: 'Reverse Osmosis Machines',
    description: 'High-efficiency RO purification units for clean drinking water.',
    specs: ['75 GPD', '100 GPD', '200 GPD'],
  },
  {
    id: 'eq-pressure-tanks',
    name: 'Pressure Tanks',
    description: 'Consistent water pressure tanks for residential and commercial systems.',
    specs: [
      'Bladder Type & Diaphragm Type',
      'Capacities: 60L / 80L / 100L / 35 gal / 50 gal / 80 gal / 100 gal / 120 gal',
    ],
  },
];

export const BRANDS = [
  { name: 'BESTANK', logo: '/brands/bestank.png' },
  { name: 'SENTO', logo: '/brands/sento.png' },
  { name: 'Panasonic', logo: '/brands/panasonic.png' },
  { name: 'STIEBEL ELTRON', logo: '/brands/stiebel-eltron.png' },
  { name: 'EMPRESS', logo: '/brands/empress.png' },
  { name: 'EUROSTAR', logo: '/brands/eurostar.png' },
  { name: 'FIRSTANK', logo: '/brands/firstank.png' },
  { name: 'Lifestream', logo: '/brands/lifestream.png' },
  { name: 'GOULDS PUMPS', logo: '/brands/goulds-pumps.png' },
  { name: 'Wave Cyber', logo: '/brands/wave-cyber.png' },
  { name: 'RUNXIN', logo: '/brands/runxin.png' },
  { name: 'U.S. CRAFTMASTER', logo: '/brands/us-craftmaster.png' },
];

export const HOMEPAGE_CATEGORIES = [
  {
    slug: 'multi-media-filtration-system',
    order: '01',
    name: 'MULTI-MEDIA FILTRATION SYSTEM',
    shortDescription:
      'Complete automatic water softener and multi-media sand, carbon & softener tank sets — Packages A, B & C with FREE INSTALLATION.',
    optionsSummary: 'Package A · Package B · Package C',
    badge: 'Featured First',
    image: '/categories/multi-media-filtration.jpg',
    supabaseCategoryNames: ['multi-media filtration system', 'media filter'],
    isPackagesCategory: true,
  },
  {
    slug: 'pressure-tank-fiber-diaphragm',
    order: '02',
    name: 'PRESSURE TANK – FIBER TANK (DIAPHRAGM TYPE)',
    shortDescription:
      'Corrosion-resistant Fiber Tank Diaphragm Type pressure tanks engineered for consistent residential and commercial water pressure.',
    optionsSummary: '15 · 25 · 35 · 50 · 80 · 120 gallons',
    badge: 'Diaphragm Type',
    image: '/categories/actual-pressure-tank.jpg',
    supabaseCategoryNames: ['pressure tank – fiber tank (diaphragm type)', 'pressure tanks'],
    optionGroups: [
      {
        title: 'Fiber Tank – Diaphragm Type Capacities',
        subtitle: 'Select your preferred capacity to request a quote.',
        items: [
          { name: 'Fiber Tank – Diaphragm Type (15 Gallons)', detail: 'Capacity: 15 gallons', image: '/categories/actual-pressure-tank.jpg' },
          { name: 'Fiber Tank – Diaphragm Type (25 Gallons)', detail: 'Capacity: 25 gallons', image: '/categories/actual-pressure-tank.jpg' },
          { name: 'Fiber Tank – Diaphragm Type (35 Gallons)', detail: 'Capacity: 35 gallons', image: '/categories/actual-pressure-tank.jpg' },
          { name: 'Fiber Tank – Diaphragm Type (50 Gallons)', detail: 'Capacity: 50 gallons', image: '/categories/actual-pressure-tank.jpg' },
          { name: 'Fiber Tank – Diaphragm Type (80 Gallons)', detail: 'Capacity: 80 gallons', image: '/categories/actual-pressure-tank.jpg' },
          { name: 'Fiber Tank – Diaphragm Type (120 Gallons)', detail: 'Capacity: 120 gallons', image: '/categories/actual-pressure-tank.jpg' },
        ],
      },
    ],
  },
  {
    slug: 'pressure-tank-bladder-type',
    order: '03',
    name: 'PRESSURE TANK – BLADDER TYPE',
    shortDescription:
      'Varem Bladder Type pressure tanks available in both Horizontal and Vertical orientations for pressurized water systems.',
    optionsSummary: 'Horizontal (20L–60L) · Vertical (60L–200L)',
    badge: 'Horizontal & Vertical',
    image: '/categories/bladder-pressure-tank.jpg',
    supabaseCategoryNames: ['pressure tank – bladder type', 'pressure tanks'],
    optionGroups: [
      {
        title: 'Horizontal Bladder Pressure Tanks',
        subtitle: 'Compact horizontal orientation for booster pump setups.',
        items: [
          { name: 'Bladder Type Pressure Tank – Horizontal (20L)', detail: 'Orientation: Horizontal · Capacity: 20L', image: '/categories/bladder-pressure-tank.jpg' },
          { name: 'Bladder Type Pressure Tank – Horizontal (40L)', detail: 'Orientation: Horizontal · Capacity: 40L', image: '/categories/bladder-pressure-tank.jpg' },
          { name: 'Bladder Type Pressure Tank – Horizontal (60L)', detail: 'Orientation: Horizontal · Capacity: 60L', image: '/categories/bladder-pressure-tank.jpg' },
        ],
      },
      {
        title: 'Vertical Bladder Pressure Tanks',
        subtitle: 'Space-saving vertical orientation for homes and commercial buildings.',
        items: [
          { name: 'Bladder Type Pressure Tank – Vertical (60L)', detail: 'Orientation: Vertical · Capacity: 60L', image: '/categories/bladder-pressure-tank.jpg' },
          { name: 'Bladder Type Pressure Tank – Vertical (80L)', detail: 'Orientation: Vertical · Capacity: 80L', image: '/categories/bladder-pressure-tank.jpg' },
          { name: 'Bladder Type Pressure Tank – Vertical (100L)', detail: 'Orientation: Vertical · Capacity: 100L', image: '/categories/bladder-pressure-tank.jpg' },
          { name: 'Bladder Type Pressure Tank – Vertical (200L)', detail: 'Orientation: Vertical · Capacity: 200L', image: '/categories/bladder-pressure-tank.jpg' },
        ],
      },
    ],
  },
  {
    slug: 'water-pump-jet-pump',
    order: '04',
    name: 'WATER PUMP – JET PUMP',
    shortDescription:
      'Eurostar Jet Pump series (DJM-50 to DJM-202) from 1/2 HP to 2 HP for dependable water supply and pressurized lines.',
    optionsSummary: 'DJM-202 · DJM-152 · DJM-100 · DJM-75 · DJM-50',
    badge: 'Eurostar Jet Series',
    image: '/categories/jet-pump.jpg',
    supabaseCategoryNames: ['water pump – jet pump', 'eurostar water pumps', 'pump'],
    optionGroups: [
      {
        title: 'Eurostar Jet Pump Models',
        subtitle: 'Select a model and horsepower to inquire.',
        items: [
          { name: 'Eurostar Jet Pump DJM-202 – 2 HP', detail: 'Model: DJM-202 · Horsepower: 2 HP', image: '/products/eurostar-djm-202.jpg' },
          { name: 'Eurostar Jet Pump DJM-152 – 1.5 HP', detail: 'Model: DJM-152 · Horsepower: 1.5 HP', image: '/products/eurostar-djm-202.jpg' },
          { name: 'Eurostar Jet Pump DJM-100 – 1 HP', detail: 'Model: DJM-100 · Horsepower: 1 HP', image: '/products/eurostar-djm-100.jpg' },
          { name: 'Eurostar Jet Pump DJM-75 – 3/4 HP', detail: 'Model: DJM-75 · Horsepower: 3/4 HP', image: '/products/eurostar-djm-100.jpg' },
          { name: 'Eurostar Jet Pump DJM-50 – 1/2 HP', detail: 'Model: DJM-50 · Horsepower: 1/2 HP', image: '/products/eurostar-djm-100.jpg' },
        ],
      },
    ],
  },
  {
    slug: 'water-pump-booster',
    order: '05',
    name: 'WATER PUMP – BOOSTER',
    shortDescription:
      'Eurostar Booster Pump (DKM-50 – 1/2 HP) designed to boost household and commercial water pressure.',
    optionsSummary: 'DKM-50 – 1/2 HP',
    badge: 'Booster Series',
    image: '/categories/booster-pump.jpg',
    supabaseCategoryNames: ['water pump – booster', 'eurostar water pumps', 'pump'],
    optionGroups: [
      {
        title: 'Eurostar Booster Pump',
        subtitle: 'Reliable pressure boosting for residential pipelines.',
        items: [
          { name: 'Eurostar Booster Pump DKM-50 – 1/2 HP', detail: 'Model: DKM-50 · Horsepower: 1/2 HP', image: '/products/eurostar-dkm-50.jpg' },
        ],
      },
    ],
  },
  {
    slug: 'water-pump-deep-well',
    order: '06',
    name: 'WATER PUMP – DEEP-WELL',
    shortDescription:
      'Eurostar Deep-Well Pumps (DPJ-100, DPJ-150, DPJ-200) from 1 HP to 2 HP for deep-well water extraction.',
    optionsSummary: 'DPJ-100 (1 HP) · DPJ-150 (1.5 HP) · DPJ-200 (2 HP)',
    badge: 'Deep-Well Series',
    image: '/categories/deep-well-pump.jpg',
    supabaseCategoryNames: ['water pump – deep-well', 'eurostar water pumps', 'pump'],
    optionGroups: [
      {
        title: 'Eurostar Deep-Well Pump Models',
        subtitle: 'Select the horsepower suited to your well depth and flow demand.',
        items: [
          { name: 'Eurostar Deep-Well Pump DPJ-100 – 1 HP', detail: 'Model: DPJ-100 · Horsepower: 1 HP', image: '/products/eurostar-submersible.jpg' },
          { name: 'Eurostar Deep-Well Pump DPJ-150 – 1.5 HP', detail: 'Model: DPJ-150 · Horsepower: 1.5 HP', image: '/products/eurostar-dpj-200.jpg' },
          { name: 'Eurostar Deep-Well Pump DPJ-200 – 2 HP', detail: 'Model: DPJ-200 · Horsepower: 2 HP', image: '/products/eurostar-dpj-200.jpg' },
        ],
      },
    ],
  },
  {
    slug: 'water-heater-instantaneous',
    order: '07',
    name: 'WATER HEATER – INSTANTANEOUS',
    shortDescription:
      'Single-Point and Multi-Point instantaneous electric water heaters for on-demand hot water.',
    optionsSummary: 'Single-Point Types · Multi-Point Types',
    badge: 'On-Demand Hot Water',
    image: '/categories/instantaneous-heater.jpg',
    supabaseCategoryNames: ['water heater – instantaneous', 'water heaters'],
    optionGroups: [
      {
        title: 'Instantaneous Water Heater Types',
        subtitle: 'Available in Single-Point and Multi-Point configurations.',
        items: [
          { name: 'Instantaneous Water Heater – Single-Point Type', detail: 'Dedicated single shower / fixture heating', image: '/categories/instantaneous-heater.jpg' },
          { name: 'Instantaneous Water Heater – Multi-Point Type', detail: 'Supplies hot water to multiple outlets', image: '/categories/instantaneous-heater.jpg' },
        ],
      },
    ],
  },
  {
    slug: 'storage-heaters',
    order: '08',
    name: 'STORAGE HEATERS',
    shortDescription:
      'High-capacity electric storage water heaters for homes, apartments, and commercial establishments.',
    optionsSummary: '25 · 35 · 50 · 100 gallons',
    badge: '25 – 100 Gallons',
    image: '/services/service-2.jpg',
    supabaseCategoryNames: ['storage heaters', 'water heaters'],
    optionGroups: [
      {
        title: 'Storage Heater Capacities',
        subtitle: 'Available capacities from our official product lineup.',
        items: [
          { name: 'Storage Water Heater – 25 Gallons', detail: 'Capacity: 25 gallons', image: '/services/service-2.jpg' },
          { name: 'Storage Water Heater – 35 Gallons', detail: 'Capacity: 35 gallons', image: '/services/service-2.jpg' },
          { name: 'Storage Water Heater – 50 Gallons', detail: 'Capacity: 50 gallons', image: '/services/service-2.jpg' },
          { name: 'Storage Water Heater – 100 Gallons', detail: 'Capacity: 100 gallons', image: '/services/service-2.jpg' },
        ],
      },
    ],
  },
  {
    slug: 'storage-tanks',
    order: '09',
    name: 'STORAGE TANKS',
    shortDescription:
      'Durable Stainless Steel Tanks and Polyethylene (P.E.) Tanks for residential, commercial, and water station storage.',
    optionsSummary: 'Stainless Steel & P.E. · 500L – 2000L',
    badge: '500L – 2000L',
    image: '/categories/storage-tanks.jpg',
    supabaseCategoryNames: ['storage tanks', 'tank & storage'],
    optionGroups: [
      {
        title: 'Stainless Steel Storage Tanks',
        subtitle: 'Food-grade stainless steel water storage tanks.',
        items: [
          { name: 'Stainless Steel Storage Tank – 500L', detail: 'Material: Stainless Steel · Capacity: 500L', image: '/categories/storage-tanks.jpg' },
          { name: 'Stainless Steel Storage Tank – 775L', detail: 'Material: Stainless Steel · Capacity: 775L', image: '/categories/storage-tanks.jpg' },
          { name: 'Stainless Steel Storage Tank – 1000L', detail: 'Material: Stainless Steel · Capacity: 1000L', image: '/categories/storage-tanks.jpg' },
          { name: 'Stainless Steel Storage Tank – 1500L', detail: 'Material: Stainless Steel · Capacity: 1500L', image: '/categories/storage-tanks.jpg' },
          { name: 'Stainless Steel Storage Tank – 2000L', detail: 'Material: Stainless Steel · Capacity: 2000L', image: '/categories/storage-tanks.jpg' },
        ],
      },
      {
        title: 'Polyethylene (P.E.) Storage Tanks',
        subtitle: 'Heavy-duty P.E. tanks for homes and commercial buildings.',
        items: [
          { name: 'Polyethylene (P.E.) Storage Tank – 500L', detail: 'Material: Polyethylene (P.E.) · Capacity: 500L', image: '/categories/storage-tanks.jpg' },
          { name: 'Polyethylene (P.E.) Storage Tank – 775L', detail: 'Material: Polyethylene (P.E.) · Capacity: 775L', image: '/categories/storage-tanks.jpg' },
          { name: 'Polyethylene (P.E.) Storage Tank – 1000L', detail: 'Material: Polyethylene (P.E.) · Capacity: 1000L', image: '/categories/storage-tanks.jpg' },
          { name: 'Polyethylene (P.E.) Storage Tank – 1500L', detail: 'Material: Polyethylene (P.E.) · Capacity: 1500L', image: '/categories/storage-tanks.jpg' },
          { name: 'Polyethylene (P.E.) Storage Tank – 2000L', detail: 'Material: Polyethylene (P.E.) · Capacity: 2000L', image: '/categories/storage-tanks.jpg' },
        ],
      },
    ],
  },
];
