import type { AssetKey } from './assets';

/**
 * Group companies. Order follows the energy continuum used on the homepage.
 * Sources: PPT V6 slides 3, 8–24 (descriptions, taglines) and the group Markdown (names, routes).
 */
export type Company = {
  id: 'arcedo-systems' | 'suryon' | 'alt-plus' | 'storen' | 'vigor-ev' | 'ecoloop';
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
  photo: AssetKey;   // ecosystem showcase image
  photoNote: string; // what the photo shows (never presented as something it is not)
};

export const companies: Company[] = [
  {
    id: 'arcedo-systems',
    name: 'Arcedo Systems',
    role: 'Solar EPC company',
    line: 'Powering progress through solar energy.',
    summary: 'Design, engineering, procurement, installation and commissioning of commercial and industrial solar, plus O&M and project consultancy.',
    points: ['Rooftop, carport, ground-mount and floating solar', 'Battery storage, EV and microgrid integration', 'In-house centralised monitoring and O&M'],
    stage: 'Generate on site',
    route: '/companies/arcedo-systems/',
    logo: '/brands/arcedo-systems.webp',
    status: 'operating',
    photo: 'rooftopSolar',
    photoNote: 'Rooftop solar plant, Karnataka · Arcedo Systems project',
    image: 'solarEpc',
  },
  {
    id: 'suryon',
    name: 'Suryon',
    role: 'Residential solar',
    line: 'Solar made simple, built to last.',
    summary: 'Rooftop solar for homes and apartment communities, from proposal to commissioning, with subsidy, approvals and maintenance support.',
    points: ['Active in Telangana, Andhra Pradesh, Karnataka and Maharashtra', 'Rust-protected steel structures built for 25+ years', '24/7 remote monitoring'],
    stage: 'Empower homes',
    route: '/companies/suryon/',
    logo: '/brands/suryon.webp',
    status: 'operating',
    photo: 'residentialRooftop',
    photoNote: 'Elevated rooftop structure on a home, Hyderabad',
    image: 'residentialRooftop',
  },
  {
    id: 'alt-plus',
    name: 'Alt+',
    role: 'Independent power producer',
    line: 'Developing clean energy. Delivering long-term value.',
    summary: 'Develops and owns clean power generation assets, and supplies businesses with solar power through power purchase agreements (PPA) and financing models.',
    points: ['Power purchase agreements (PPA) for C&I consumers', 'Project financing and long-term asset ownership', 'C&I developer model (entered 2024)'],
    stage: 'Generate at scale',
    route: '/companies/alt-plus/',
    logo: '/brands/alt-plus.webp',
    status: 'operating',
    photo: 'groundMount',
    photoNote: 'Ground-mount solar plant, Gadwal, Telangana',
  },
  {
    id: 'storen',
    name: 'Storen',
    role: 'Battery energy storage',
    line: 'Smarter storage. Continuous power.',
    summary: 'Battery energy storage systems that keep businesses and infrastructure stable, optimise energy use and keep operations running.',
    points: ['BESS for commercial, industrial and utility-scale use', 'Liquid-cooled LFP systems from 261 kWh cabinets to 20 MWh', 'Backup, DG replacement, peak-load management'],
    stage: 'Store',
    route: '/companies/storen/',
    logo: '/brands/storen.webp',
    status: 'operating',
    photo: 'projectBess',
    photoNote: '3.6 MWp solar + 3.5 MWh BESS, Capgemini, Mumbai',
    image: 'batteryStorage',
  },
  {
    id: 'vigor-ev',
    name: 'Vigor EV',
    role: 'EV charging infrastructure',
    line: 'Powering the future of mobility.',
    summary: 'A reliable, scalable EV charging ecosystem across India, delivering DC fast charging for highways, cities, commercial spaces and fleets.',
    points: ['Design and manufacture of EV chargers', 'DC fast chargers from 60 kW to 240 kW', 'Deploy, operate, franchise and partner'],
    stage: 'Move',
    route: '/companies/vigor-ev/',
    logo: '/brands/vigor-ev.webp',
    status: 'operating',
    photo: 'evInfrastructure',
    photoNote: 'Solar carport with EV charging bays, Capgemini, Mumbai',
    image: 'evInfrastructure',
  },
  {
    id: 'ecoloop',
    name: 'EcoLoop',
    role: 'E-waste management and circular economy',
    line: 'Closing the loop. Creating new value.',
    summary: 'A planned recycling and R&D initiative for end-of-life solar modules and lithium-ion batteries: recovering materials and returning them to industry.',
    points: ['Solar PV module recycling: glass, aluminium, silicon, copper, silver', 'Li-ion recycling: lithium, nickel, cobalt, copper', 'Collect → process safely → recover → reuse'],
    stage: 'Recover',
    route: '/companies/ecoloop/',
    logo: '/brands/ecoloop.webp',
    status: 'planned',
    photo: 'ecoloopIllustrative',
    photoNote: 'Illustrative image · planned initiative',
  },
];
