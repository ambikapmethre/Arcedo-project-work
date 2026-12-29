import type { AssetKey } from './assets';

/**
 * Group companies. Order follows the energy continuum used on the homepage.
 * Sources: PPT V6 slides 3, 8–24 (descriptions, taglines) and the group Markdown (names, routes).
 */
export type Company = {
  id: 'arcedo-systems' | 'suryon' | 'alt-plus' | 'storen' | 'as-mena' | 'vigor-ev' | 'ecoloop';
  name: string;
  role: string; // short descriptor from PPT
  line: string; // PPT tagline
  summary: string;
  points: string[];
  stage: string; // position in the energy continuum
  route: string; // planned inner-page route from the Markdown IA
  image?: AssetKey; // real photography only; omitted where none exists yet
  logo: string;      // official logo, extracted from the V6 profile PPT (public/brands)
  status: 'operating' | 'planned';
  photo?: AssetKey;   // ecosystem showcase image
  photoNote: string; // what the photo shows (never presented as something it is not)
};

export const companies: Company[] = [
  {
    id: 'arcedo-systems',
    name: 'Arcedo Systems',
    role: 'Solar EPC',
    line: 'Powering progress through solar energy.',
    summary: 'Builds and maintains solar plants, and acts as owner\'s engineer on projects built by others.',
    points: ['Rooftop, carport, ground-mount and floating solar', 'Battery storage, EV and microgrid integration', 'In-house centralised monitoring and O&M'],
    stage: 'Generate on site',
    route: '/business-solutions/solar-epc/',
    logo: '/brands/arcedo-systems.webp',
    status: 'operating',
    photoNote: 'Rooftop solar plant, Karnataka · Arcedo Systems project',
  },
  {
    id: 'suryon',
    name: 'Suryon',
    role: 'Residential solar',
    line: 'Solar made simple, built to last.',
    summary: 'Rooftop solar for homes and residential communities in India, from a free home check to subsidy support.',
    points: ['Active in Telangana, Andhra Pradesh, Karnataka and Maharashtra', 'Rust-protected steel structures built for 25+ years', '24/7 remote monitoring'],
    stage: 'Empower homes',
    route: '/business-solutions/residential-solar/',
    logo: '/brands/suryon.webp',
    status: 'operating',
    photoNote: 'Elevated rooftop structure on a home, Hyderabad',
  },
  {
    id: 'alt-plus',
    name: 'Alt+',
    role: 'Clean power producer',
    line: 'Developing clean energy. Delivering long-term value.',
    summary: 'Develops, finances, owns and runs solar plants, and supplies the clean power they generate.',
    points: ['Power purchase agreements (PPA) for C&I consumers', 'Project financing and long-term asset ownership', 'C&I developer model (entered 2024)'],
    stage: 'Generate at scale',
    route: '/business-solutions/clean-power/',
    logo: '/brands/alt-plus.webp',
    status: 'operating',
    photoNote: 'Ground-mount solar plant, Gadwal, Telangana',
  },
  {
    id: 'storen',
    name: 'Storen',
    role: 'Energy storage',
    line: 'Smarter storage. Continuous power.',
    summary: 'LFP battery energy storage for utilities, industry and commercial sites, and microgrids.',
    points: ['BESS for commercial, industrial and utility-scale use', 'Liquid-cooled LFP systems from 261 kWh cabinets to 20 MWh', 'Backup, DG replacement, peak-load management'],
    stage: 'Store',
    route: '/business-solutions/energy-storage/',
    logo: '/brands/storen.webp',
    status: 'operating',
    photoNote: '3.6 MWp solar + 3.5 MWh BESS, Capgemini, Mumbai',
  },
  {
    /* our UAE company; it has no page of its own yet, so its links go to Contact Us (as the home page tile does) */
    id: 'as-mena',
    name: 'A S MENA',
    role: 'UAE',
    line: '',
    summary: 'Our UAE company, in Dubai Investment Park, Dubai.',
    points: [],
    stage: 'UAE',
    route: '/contact-us/',
    logo: '/brands/as-mena.webp',
    status: 'operating',
    photoNote: '',
  },
  {
    id: 'vigor-ev',
    name: 'Vigor EV',
    role: 'EV charging',
    line: 'Powering the future of mobility.',
    summary: 'DC fast chargers from 60 to 240 kW for highways, city hubs and fleets.',
    points: ['Design and manufacture of EV chargers', 'DC fast chargers from 60 kW to 240 kW', 'Deploy, operate, franchise and partner'],
    stage: 'Move',
    route: '/business-solutions/ev-charging/',
    logo: '/brands/vigor-ev.webp',
    status: 'operating',
    photoNote: 'Solar carport with EV charging bays, Capgemini, Mumbai',
  },
  {
    id: 'ecoloop',
    name: 'EcoLoop',
    role: 'Recycling',
    line: 'Closing the loop. Creating new value.',
    summary: 'Recovers materials from end-of-life solar panels and lithium-ion batteries.',
    points: ['Solar PV module recycling: glass, aluminium, silicon, copper, silver', 'Li-ion recycling: lithium, nickel, cobalt, copper', 'Collect → process safely → recover → reuse'],
    stage: 'Recover',
    route: '/business-solutions/recycling/',
    logo: '/brands/ecoloop.webp',
    status: 'operating',
    photoNote: 'Illustrative image',
  },
];

/** Menu and footer order, as in the sitemap (Business Solutions). */
export const businesses = ['arcedo-systems', 'alt-plus', 'suryon', 'storen', 'as-mena', 'vigor-ev', 'ecoloop'].map((id) => companies.find((c) => c.id === id)!);
