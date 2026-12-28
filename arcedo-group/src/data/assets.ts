/**
 * Central image manifest: real Arcedo photography only.
 *
 * Rules (client, 2026-12-21):
 *  - real project photos only: no stock and no AI-generated images
 *  - every photograph appears in ONE place on the whole site, never twice
 * One entry per photo file, so a repeat can only happen if two places name the same key. Where a section has no photo of
 * its own it shows a brand panel instead. Check with the image crawl before adding a photo anywhere.
 */
export type Asset = { src: string; alt: string; kind: 'project' };

const m = (file: string) => `/media/${file}.webp`;

export const assets = {
  /* Capgemini campus, Mumbai */
  capgeminiAerial: { src: m('hero-capgemini-mumbai-3200'), alt: 'Aerial view of ground-mount, rooftop and carport solar across the Capgemini campus in Mumbai, an Arcedo Systems project', kind: 'project' },
  capgeminiCampus: { src: m('capgemini-mumbai-campus'), alt: 'Corporate campus in Mumbai with solar arrays on open land and rooftops', kind: 'project' },
  capgeminiTopDown: { src: m('campus-wide-2400'), alt: 'Top-down view of rooftop solar across the Capgemini campus buildings', kind: 'project' },
  campusAerial: { src: m('campus-aerial-video'), alt: 'Aerial view of rooftop and ground-mount solar across a corporate campus', kind: 'project' },
  bessCampus: { src: m('bess-campus-solar'), alt: 'Campus solar plant integrated with battery storage in Mumbai', kind: 'project' },
  evCarportA: { src: m('ev-carport-1'), alt: 'Solar EV carport for Capgemini in Mumbai', kind: 'project' },
  evCarportB: { src: m('ev-carport-2'), alt: 'Solar carport with EV charging bays at a corporate campus', kind: 'project' },
  evCarportC: { src: m('ev-carport-3'), alt: 'EV charging under a solar carport', kind: 'project' },

  /* battery storage */
  bessRacksA: { src: m('bess-racks-1'), alt: 'Battery storage room with rows of battery racks', kind: 'project' },
  bessRacksB: { src: m('bess-racks-2'), alt: 'Battery energy storage racks with LFP technology', kind: 'project' },

  /* floating solar, Tuticorin */
  floatingArray: { src: m('floating-array'), alt: 'Floating solar array on a reservoir in Tuticorin, Tamil Nadu', kind: 'project' },
  floatingTuticorinA: { src: m('floating-tuticorin-1'), alt: 'Floating solar plant on a reservoir in Tuticorin, Tamil Nadu', kind: 'project' },
  floatingTuticorinB: { src: m('floating-tuticorin-2'), alt: '24 MWp floating solar plant at Tuticorin', kind: 'project' },
  floatingWalkway: { src: m('floating-walkway'), alt: 'Walkway onto the 24 MWp floating solar plant at Tuticorin, with engineers on the deck', kind: 'project' },

  /* ground-mount */
  gadwalGround: { src: m('gadwal-ground-2'), alt: 'Ground-mount solar plant at Gadwal, Telangana', kind: 'project' },
  gadwalRows: { src: m('gadwal-ground-8'), alt: 'Ground-mount solar rows at Gadwal, Telangana', kind: 'project' },
  gadwalStructure: { src: m('gadwal-structure-check'), alt: 'Technician checking a module mounting structure at Gadwal, Telangana', kind: 'project' },
  greenkoGround: { src: m('greenko-ground-1'), alt: '25 MWp ground-mount solar plant in Telangana', kind: 'project' },
  greenkoAerial: { src: m('greenko-ground-aerial'), alt: 'Aerial view of a utility-scale ground-mount solar site', kind: 'project' },
  groundMountSite: { src: m('ground-mount-site'), alt: 'Ground-mount solar rows on a campus site with hills behind', kind: 'project' },
  siteSurvey: { src: m('site-survey-aerial'), alt: 'Top-down drone survey of a fenced ground-mount solar site', kind: 'project' },

  /* rooftop and car parks */
  hindwareRoof: { src: m('hindware-rooftop-2'), alt: 'Rooftop solar plant on an industrial building in Karnataka', kind: 'project' },
  hindwareFacility: { src: m('hindware-rooftop-4'), alt: 'Rooftop solar on the Hindware facility in Karnataka', kind: 'project' },
  rooftopAerial: { src: m('rooftop-aerial-topdown'), alt: 'Top-down drone view of rooftop solar on industrial sheds', kind: 'project' },
  carparkBbsr: { src: m('mlcp-bhubaneswar-1'), alt: 'Solar carport on a multilevel car park for a multinational technology company, Bhubaneswar', kind: 'project' },
  carparkDeck: { src: m('mlcp-bhubaneswar-3'), alt: 'Solar carport structure over a multilevel car park in Odisha', kind: 'project' },

  /* homes */
  residentialRooftop: { src: m('residential-hyd-rooftop'), alt: 'Elevated rooftop solar structure on a home in Hyderabad', kind: 'project' },
  residentialKarimnagar: { src: m('residential-karimnagar'), alt: 'Elevated rooftop solar structure on a home in Karimnagar', kind: 'project' },

  logo: { src: '/brand-group.webp', alt: 'Arcedo', kind: 'project' },
  logoLight: { src: '/brand-group-light.webp', alt: 'Arcedo', kind: 'project' },
} satisfies Record<string, Asset>;

export type AssetKey = keyof typeof assets;
