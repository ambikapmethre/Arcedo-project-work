import type { AssetKey } from './assets';

/**
 * Section 01 · The Energy Ecosystem Overview
 * Content and structure from the V6 profile PPT: slide 3 (the unified ecosystem fan), slide 9 (Arcedo Systems
 * solutions), slides 11 and 18 (group focus). Images are placeholders from the project's photo library;
 * swap the `image` keys (or the files behind them in assets.ts) when final photography arrives.
 */
export type FanCompany = { id: string; name: string; role: string; text: string; logo: string; image: AssetKey; planned?: boolean };

/** Order around the fan, left → right (slide 3). Groups of two share an outer-band tagline. */
export const fanCompanies: FanCompany[] = [
  { id: 'arcedo-systems', name: 'Arcedo Systems', role: 'Solar EPC', text: "Builds and maintains solar plants, and acts as owner's engineer on projects built by others.", logo: '/brands/arcedo-systems.webp', image: 'rooftopSolar' },
  { id: 'suryon', name: 'Suryon', role: 'Residential solar', text: "Rooftop solar for homes and residential communities in India, from a free home check to subsidy support.", logo: '/brands/suryon.webp', image: 'residentialRooftop' },
  { id: 'alt-plus', name: 'Alt+', role: 'Clean power producer', text: "Develops, finances, owns and runs solar plants, and supplies the clean power they generate.", logo: '/brands/alt-plus.webp', image: 'groundMount' },
  { id: 'storen', name: 'Storen', role: 'Energy storage', text: "LFP battery energy storage for utilities, industry and commercial sites, and microgrids.", logo: '/brands/storen.webp', image: 'projectBess' },
  { id: 'vigor-ev', name: 'Vigor EV', role: 'EV charging', text: "DC fast chargers from 60 to 240 kW for highways, city hubs and fleets.", logo: '/brands/vigor-ev.webp', image: 'evInfrastructure' },
  { id: 'ecoloop', name: 'EcoLoop', role: 'Recycling', text: "Recovers materials from end-of-life solar panels and lithium-ion batteries.", logo: '/brands/ecoloop.webp', image: 'ecoloopIllustrative' },
];

/** Outer-band taglines (slide 3), two lines each, one per pair of companies. */
export const fanGroups: { lines: [string, string]; companies: [number, number] }[] = [
  /* the home page eco-line in Arcedo Group.html: "Powering businesses. Storing the future. Enabling mobility. Closing the loop." */
  { lines: ['Powering businesses.', ''], companies: [0, 1] },
  { lines: ['Storing the future.', ''], companies: [2, 3] },
  { lines: ['Enabling mobility.', 'Closing the loop.'], companies: [4, 5] },
];

/** Arcedo Systems solutions (slide 9). */
export const systemsSolutions: { n: string; title: string; detail: string; image: AssetKey }[] = [
  { n: '01', title: 'Solar PV solutions', detail: 'Rooftop · Carport · Ground-mounted · Floating', image: 'solarEpc' },
  { n: '02', title: 'Battery energy storage', detail: 'Energy storage · Flexibility · Reliability', image: 'batteryStorage' },
  { n: '03', title: 'Operations & maintenance', detail: 'Asset management · Performance · Lifecycle support', image: 'operations' },
  { n: '04', title: 'EV & sustainable mobility', detail: 'EV charging · Fleet electrification · Infrastructure', image: 'evInfrastructure' },
  { n: '05', title: 'Microgrid solutions', detail: 'Integrated generation · Storage · Energy management', image: 'microgrids' },
];

/** The story, state by state. `group` = focused pair (index into fanGroups); `drill` = the slide-9 view. */
export type FanState = { id: string; step: string; title: [string, string]; text?: string; line?: string; group?: number; drill?: boolean };
/* worded exactly as the home page ecosystem block in Arcedo Group.html */
export const fanStates: FanState[] = [
  { id: 'overview', step: 'Arcedo Group', title: ['One group, one clean', 'energy ecosystem'], text: 'Six companies, each an expert in its field, work together so you can generate, store, use and recycle clean energy with one partner.', line: 'Powering businesses. Storing the future. Enabling mobility. Closing the loop.' },
  { id: 'g1', step: 'Arcedo Systems · Suryon', title: ['Powering businesses.', ''], group: 0 },
  { id: 'g2', step: 'Alt+ · Storen', title: ['Storing the future.', ''], group: 1 },
  { id: 'g3', step: 'Vigor EV · EcoLoop', title: ['Enabling mobility.', 'Closing the loop.'], group: 2 },
];
