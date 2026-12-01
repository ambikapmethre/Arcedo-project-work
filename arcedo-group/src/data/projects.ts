import type { AssetKey } from './assets';

/** Featured projects. Source: PPT V6 slides 27–34 ("Featured Project"). Conflicts with the credentials list are flagged in CONTENT-NOTES.md. */
export type Project = {
  id: string;
  title: string;
  category: string;
  capacity: string;
  client: string;
  location: string;
  scope: string;
  date?: string;
  image: AssetKey;
  /** client logo in /public/logos (only where the client approved logo use) */
  logo?: string;
};

export const projects: Project[] = [
  { id: 'capgemini-mumbai', title: 'Campus-wide C&I solar', category: 'C&I solar PV', capacity: '5.8 MWp', client: 'Capgemini', logo: 'capgemini', location: 'Mumbai, India', scope: 'Ground mount, rooftop and carport', image: 'projectCapgeminiMumbai' },
  { id: 'tuticorin-floating', title: 'Floating solar on water', category: 'Floating solar', capacity: '24 MWp', client: 'Southern Petroleum Industrial Corporation', location: 'Tuticorin, Tamil Nadu, India', scope: 'Floating solar', date: 'Dec 2019', image: 'floatingWalkway' },
  { id: 'greenko-telangana', title: 'Utility-scale ground mount', category: 'Ground-mount solar', capacity: '25 MWp', client: 'Greenko', logo: 'greenko', location: 'Telangana, India', scope: 'Ground mount', date: 'Apr 2018', image: 'projectGroundIllustrative' },
  { id: 'capgemini-bess', title: 'Solar with battery storage', category: 'Solar + BESS', capacity: '3.6 MWp + 3.5 MWh', client: 'Capgemini', logo: 'capgemini', location: 'Mumbai, India', scope: 'BESS, LFP technology', date: 'May 2023', image: 'bessRoom' },
  { id: 'infosys-bbsr', title: 'Multilevel car park solar', category: 'Solar carport', capacity: '650 kWp', client: 'Infosys', logo: 'infosys', location: 'Bhubaneswar, Odisha, India', scope: 'Carport system', date: 'Nov 2019', image: 'projectInfosysCarpark' },
  { id: 'hindware', title: 'Industrial rooftop', category: 'C&I rooftop solar', capacity: '2 MWp', client: 'Hindware', logo: 'hindware', location: 'Karnataka, India', scope: 'Rooftop', date: 'Jun 2026', image: 'projectHindware' },
  { id: 'capgemini-ev', title: 'Solar EV carport', category: 'EV + carport', capacity: '400 kWp', client: 'Capgemini', logo: 'capgemini', location: 'Mumbai, India', scope: 'Carport system', date: 'Mar 2025', image: 'projectEv' },
];
