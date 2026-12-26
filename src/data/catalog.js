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
    id: 'tank-and-storage',
    name: 'Tank & Storage',
    description: 'Stainless steel tanks, FRP vessels, pressure tanks, and storage tanks.',
    image: '/services/service-3.jpg',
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
      'Design and setup of pressurized water systems using booster pumps and pressure tanks.',
    detailedDescription:
      'We engineer and install pressurized water distribution systems combining booster pumps with bladder or diaphragm pressure tanks for steady, reliable water pressure on every floor.',
    options: [
      'Bladder Type Pressure Tanks',
      'Diaphragm Type Pressure Tanks',
      'Capacities: 60L / 80L / 100L / 35 gal / 50 gal / 80 gal / 100 gal / 120 gal',
      'Booster Pump Pairing & Pressure Switch Calibration',
    ],
    benefits: [
      'Eliminates weak shower and faucet pressure',
      'Reduces pump short-cycling and extends motor life',
      'Reliable pressure for multi-story homes and buildings',
    ],
    relatedCategory: 'Tank & Storage',
    image: '/services/service-3.jpg',
  },
  {
    id: 'svc-pump-deepwell',
    title: 'Water Pump & Deep-Well Systems',
    description:
      'Supply, installation, and servicing of water pumps and deep-well pumping systems.',
    detailedDescription:
      'Reliable water pumping solutions for residential, agricultural, and commercial water sources—including booster, shallow-well, and deep-well pump installations.',
    options: [
      'Booster Pumps',
      'Shallow Pumps',
      'Deep-Well Pumps',
      'Floatless Controllers & Automated Pump Protection',
    ],
    benefits: [
      'Proper pump sizing matched to your water source depth and flow rate',
      'Automated tank level control to prevent dry-run damage',
      'Dependable parts and servicing support',
    ],
    relatedCategory: 'Pump',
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
    image: '/packages/package-a.png',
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
    image: '/packages/package-b.png',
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
    image: '/packages/package-c.png',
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
