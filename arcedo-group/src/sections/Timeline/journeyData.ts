import { milestones } from '../../data/content';
import { assets, type AssetKey } from '../../data/assets';

/*
 * The journey, 2016–2028: one entry per year. Every word shown comes from Arcedo Group.html.
 * · Milestones: the eight home-page journey milestones, worded exactly as the draft.
 * · Project: one row of the draft's projects table (Capacity and type · Client · Location · Year), copied as written.
 *   Rows with [client] / [year] placeholders and MAX Infra (client decision) are not used.
 * · Years with neither (2017, 2027) show the year only.
 * One decorative photograph behind all the years (no captions).
 */

export type Spotlight = { what: string; client: string; location: string; year: string };
export type JourneyYear = { year: string; state: 'done' | 'next'; headline?: string; spotlight?: Spotlight; photo: AssetKey };

const FIRST = 2016, LAST = 2028, NOW = 2026;

/* one photograph behind every year (each photo on the site is used once only) */
const PHOTO: AssetKey = 'rooftopAerial';

/* rows of the projects table in Arcedo Group.html, verbatim */
const PROJECT: Record<number, Spotlight> = {
  2018: { what: '25 MW ground-mounted', client: 'Greenko Energies', location: 'Telangana, India', year: '2018' },
  2019: { what: '24 MWp floating', client: 'Southern Petroleum Industrial Corporation', location: 'Tamil Nadu, India', year: '2019' },
  2021: { what: '600 kWp carports (two)', client: 'Capgemini', location: 'Hyderabad, India', year: '2021' },
  2022: { what: '8 MW rooftop and ground-mounted', client: 'Kirloskar Oil Engines', location: 'India', year: '2022' },
  2023: { what: '4 MWh rack-mounted storage', client: 'Capgemini', location: 'Mumbai, India', year: '2023' },
  2024: { what: '7 MWp ground-mounted', client: 'SK Metal Industries', location: 'Tamil Nadu, India', year: '2024' },
  2025: { what: '850 kWp rooftop', client: 'IIT Tirupati', location: 'Andhra Pradesh, India', year: '2025' },
  2026: { what: '40 MWp ground-mounted, project management and quality control', client: 'Sattva Infra', location: 'India', year: '2026' },
};

export const JOURNEY: JourneyYear[] = Array.from({ length: LAST - FIRST + 1 }, (_, k) => {
  const y = FIRST + k;
  const ms = milestones.find((m) => Number(m.year) === y);
  return { year: String(y), state: y > NOW ? 'next' : 'done', headline: ms?.items[0], spotlight: PROJECT[y], photo: PHOTO };
});

export const NOW_INDEX = JOURNEY.findIndex((j) => j.year === String(NOW));
export const photoOf = (j: JourneyYear) => assets[j.photo];
/* the short line for a year: its milestone, else its project */
export const summaryOf = (j: JourneyYear) => j.headline ?? (j.spotlight ? `${j.spotlight.what} · ${j.spotlight.client} · ${j.spotlight.location}` : '');
