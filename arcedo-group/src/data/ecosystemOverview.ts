import type { AssetKey } from './assets';

/**
 * Section 01 · The Energy Ecosystem Overview
 * Content and structure from the V6 profile PPT: slide 3 (the unified ecosystem fan), slide 9 (Arcedo Systems
 * solutions), slides 11 and 18 (group focus). Images are placeholders from the project's photo library;
 * swap the `image` keys (or the files behind them in assets.ts) when final photography arrives.
 */
export type FanCompany = { id: string; name: string; role: string; logo: string; image: AssetKey; planned?: boolean };

/** Order around the fan, left → right (slide 3). Groups of two share an outer-band tagline. */
export const fanCompanies: FanCompany[] = [
  { id: 'arcedo-systems', name: 'Arcedo Systems', role: 'Solar EPC company', logo: '/brands/arcedo-systems.webp', image: 'rooftopSolar' },
  { id: 'suryon', name: 'Suryon', role: 'Residential solar', logo: '/brands/suryon.webp', image: 'residentialRooftop' },
  { id: 'alt-plus', name: 'Alt+', role: 'Independent power producer · PPA and financing', logo: '/brands/alt-plus.webp', image: 'groundMount' },
  { id: 'storen', name: 'Storen', role: 'Battery energy storage', logo: '/brands/storen.webp', image: 'projectBess' },
  { id: 'vigor-ev', name: 'Vigor EV', role: 'EV charging infrastructure', logo: '/brands/vigor-ev.webp', image: 'evInfrastructure' },
  { id: 'ecoloop', name: 'EcoLoop', role: 'Recycling and circular economy · planned initiative', logo: '/brands/ecoloop.webp', image: 'ecoloopIllustrative', planned: true },
];

/** Outer-band taglines (slide 3), two lines each, one per pair of companies. */
export const fanGroups: { lines: [string, string]; companies: [number, number] }[] = [
  { lines: ['Powering businesses.', 'Empowering homes.'], companies: [0, 1] },
  { lines: ['Powering tomorrow.', 'Storing the future.'], companies: [2, 3] },
  { lines: ['Optimizing energy. Enabling mobility.', 'Closing the loop.'], companies: [4, 5] },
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
export type FanState = { id: string; step: string; eyebrow: string; title: [string, string]; text?: string; group?: number; drill?: boolean };
export const fanStates: FanState[] = [
  { id: 'overview', step: 'Overview', eyebrow: 'The energy ecosystem', title: ['A unified clean', 'energy ecosystem.'], text: '6 companies across the energy lifecycle, 1 group: generate, store, move and recover.' },
  { id: 'g1', step: 'Businesses & homes', eyebrow: 'Arcedo Systems · Suryon', title: ['Powering businesses.', 'Empowering homes.'], group: 0 },
  { id: 'systems', step: 'Arcedo Systems solutions', eyebrow: 'Arcedo Systems', title: ['Integrated sustainable', 'energy solutions.'], drill: true },
  { id: 'g2', step: 'Tomorrow & storage', eyebrow: 'Alt+ · Storen', title: ['Powering tomorrow.', 'Storing the future.'], group: 1 },
  { id: 'g3', step: 'Mobility & circularity', eyebrow: 'Vigor EV · EcoLoop', title: ['Optimizing energy. Enabling mobility.', 'Closing the loop.'], group: 2 },
  { id: 'all', step: 'The complete group', eyebrow: 'Arcedo Group', title: ['1 group.', '6 connected companies.'], text: 'Solar engineering, home solar, power generation, energy storage, EV charging and recycling, since 2016.' },
];
