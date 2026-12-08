/**
 * Central image manifest.
 * Swap a file in /public (same name) or change a path here: no component changes needed.
 *
 * kind:
 *  - 'project'  real Arcedo project photography, extracted from the V6 company profile PPT
 *  - 'stock'    temporary licensed placeholder carried over from the earlier site; replace with official photography
 */
export type Asset = { src: string; alt: string; kind: 'project' | 'stock'; credit?: string };

const m = (file: string) => `/media/${file}.webp`;

export const assets = {
  homeHero: { src: m('capgemini-mumbai-aerial'), alt: 'Aerial view of ground-mount, rooftop and carport solar arrays across a corporate campus in Mumbai', kind: 'project' },
  campusWide: { src: m('capgemini-mumbai-campus'), alt: 'Corporate campus in Mumbai with solar arrays on open land and rooftops', kind: 'project' },
  campusRooftops: { src: m('campus-rooftops-top'), alt: 'Top-down view of solar panels on the rooftops of a campus', kind: 'project' },

  solarEpc: { src: m('capgemini-mumbai-campus'), alt: 'C&I solar arrays across a corporate campus', kind: 'project' },
  rooftopSolar: { src: m('hindware-rooftop-2'), alt: 'Rooftop solar plant on an industrial building in Karnataka', kind: 'project' },
  groundMount: { src: m('gadwal-ground-2'), alt: 'Ground-mount solar plant at Gadwal, Telangana', kind: 'project' },
  solarCarports: { src: m('mlcp-bhubaneswar-3'), alt: 'Solar carport structure over a multilevel car park in Odisha', kind: 'project' },
  floatingSolar: { src: m('floating-tuticorin-1'), alt: 'Floating solar array on a reservoir in Tuticorin, Tamil Nadu', kind: 'project' },
  batteryStorage: { src: m('bess-racks-2'), alt: 'Battery energy storage racks with LFP technology', kind: 'project' },
  evInfrastructure: { src: m('ev-carport-2'), alt: 'Solar carport with EV charging bays at a corporate campus', kind: 'project' },
  operations: { src: m('om-panel-cleaning'), alt: 'Arcedo O&M technician cleaning ground-mounted solar modules', kind: 'project' },
  microgrids: { src: m('stock-bess-yard'), alt: 'Battery storage containers beside a solar field', kind: 'stock' },
  consulting: { src: m('greenko-ground-aerial'), alt: 'Aerial survey view of a utility-scale solar site', kind: 'project' },
  financing: { src: m('gadwal-ground-8'), alt: 'Ground-mount solar rows at Gadwal, Telangana', kind: 'project' },

  projectCapgeminiMumbai: { src: m('capgemini-mumbai-wide'), alt: 'Solar arrays across the Capgemini campus in Mumbai', kind: 'project' },
  projectFloating: { src: m('floating-tuticorin-2'), alt: '24 MWp floating solar plant at Tuticorin', kind: 'project' },
  projectGreenko: { src: m('greenko-ground-1'), alt: '25 MWp ground-mount solar plant in Telangana', kind: 'project' },
  projectBess: { src: m('bess-campus-solar'), alt: 'Campus solar plant integrated with battery storage in Mumbai', kind: 'project' },
  // illustrative images chosen by the client for the featured-project cards (2026-11-25); the real project photos above are kept
  projectBessIllustrative: { src: m('stock-bess-containers'), alt: 'Battery energy storage containers beside solar modules and wind turbines (illustrative)', kind: 'stock' },
  projectGroundIllustrative: { src: m('stock-ground-mount-hills'), alt: 'Ground-mount solar plant with transmission towers (illustrative)', kind: 'stock' },
  projectFloatingIllustrative: { src: m('stock-floating-solar'), alt: 'Technicians on a floating solar array (illustrative)', kind: 'stock' },
  projectHindware: { src: m('hindware-rooftop-4'), alt: 'Rooftop solar on the Hindware facility in Karnataka', kind: 'project' },
  projectCarparkBbsr: { src: m('mlcp-bhubaneswar-1'), alt: 'Solar carport on a multilevel car park for a multinational technology company, Bhubaneswar', kind: 'project' },
  projectEv: { src: m('ev-carport-1'), alt: 'Solar EV carport for Capgemini in Mumbai', kind: 'project' },

  stageDesign: { src: m('site-survey-aerial'), alt: 'Top-down drone survey of a ground-mount solar site, used for layout design', kind: 'project' },
  stageBuild: { src: m('gadwal-structure-check'), alt: 'Technician checking a module mounting structure at Gadwal, Telangana', kind: 'project' },
  stageOperate: { src: m('technician-sunset'), alt: 'Arcedo technician walking the rooftop solar rows at sunset', kind: 'project' },

  contactGoldenHour: { src: m('team-sunset'), alt: 'Arcedo engineers walking a rooftop solar plant at sunset', kind: 'project' },
  insightsA: { src: m('gadwal-ground-6'), alt: 'Ground-mount solar rows at Gadwal, Telangana', kind: 'project' },
  insightsB: { src: m('bess-racks-1'), alt: 'Battery storage room', kind: 'project' },
  insightsC: { src: m('ev-carport-3'), alt: 'EV charging under a solar carport', kind: 'project' },

  /* real photography supplied 24 Nov 2026 (assets/O & M, residential, Gadwal) */
  residentialRooftop: { src: m('residential-hyd-rooftop'), alt: 'Elevated rooftop solar structure on a home in Hyderabad', kind: 'project' },

  heroAerial: { src: m('hero-capgemini-mumbai-3200'), alt: 'Aerial view of ground-mount, rooftop and carport solar across the Capgemini campus in Mumbai, an Arcedo Systems project', kind: 'project' },
  heroAerialSmall: { src: m('hero-capgemini-mumbai-1600'), alt: 'Aerial view of solar across the Capgemini campus in Mumbai', kind: 'project' },
  heroTopDown: { src: m('campus-wide-2400'), alt: 'Top-down view of rooftop solar across the Capgemini campus buildings', kind: 'project' },
  residentialKarimnagar: { src: m('residential-karimnagar'), alt: 'Elevated rooftop solar structure on a home in Karimnagar', kind: 'project' },
  residentialTerrace: { src: m('residential-hyd-terrace'), alt: 'Rooftop solar on a residential terrace in Hyderabad', kind: 'project' },
  /* illustrative images supplied by the client in assets/ (2026-12-08); always shown with the "Illustrative image" label */
  bessWorkerIllustrative: { src: m('stock-bess-worker'), alt: 'Engineer walking past battery storage containers at sunrise (illustrative)', kind: 'stock' },
  bessCampusIllustrative: { src: m('stock-bess-campus'), alt: 'Battery storage containers beside solar arrays on a business campus (illustrative)', kind: 'stock' },
  evDestinationIllustrative: { src: m('stock-ev-destination'), alt: 'Electric car charging at a destination charger (illustrative)', kind: 'stock' },
  ecoloopIllustrative: { src: m('stock-panel-sun'), alt: 'Solar modules at sunset (illustrative)', kind: 'stock' },

  teamInstaller: { src: m('team-site-review'), alt: 'Arcedo engineers reviewing a rooftop solar installation on site', kind: 'project' },

  /* real photography supplied 27 Nov 2026 (assets/: site photos, drone stills, frames from the Arcedo video) */
  floatingWalkway: { src: m('floating-walkway'), alt: 'Walkway onto the 24 MWp floating solar plant at Tuticorin, with engineers on the deck', kind: 'project' },
  floatingArray: { src: m('floating-array'), alt: 'Floating solar array on a reservoir in Tuticorin, Tamil Nadu', kind: 'project' },
  bessRoom: { src: m('bess-room'), alt: 'Battery energy storage room with rows of LFP battery cabinets', kind: 'project' },
  monitoringRoom: { src: m('monitoring-room'), alt: 'Arcedo engineers at the centralised plant monitoring screens', kind: 'project' },
  teamSiteReview: { src: m('team-site-review'), alt: 'Arcedo engineers reviewing a rooftop solar installation on site', kind: 'project' },
  campusAerial: { src: m('campus-aerial-video'), alt: 'Aerial view of rooftop and ground-mount solar across a corporate campus', kind: 'project' },
  rooftopAerial: { src: m('rooftop-aerial-topdown'), alt: 'Top-down drone view of rooftop solar on industrial sheds', kind: 'project' },
  groundMountSite: { src: m('ground-mount-site'), alt: 'Ground-mount solar rows on a campus site with hills behind', kind: 'project' },
  rooftopSunrise: { src: m('rooftop-sunrise'), alt: 'Rooftop solar rows at sunrise on a city campus', kind: 'project' },
  siteSurvey: { src: m('site-survey-aerial'), alt: 'Top-down drone survey of a fenced ground-mount solar site', kind: 'project' },
  technicianSunset: { src: m('technician-sunset'), alt: 'Arcedo technician walking the rooftop solar rows at sunset', kind: 'project' },
  teamSunset: { src: m('team-sunset'), alt: 'Arcedo engineers walking a rooftop solar plant at sunset', kind: 'project' },

  logo: { src: '/brand-group.webp', alt: 'Arcedo', kind: 'project' },
  logoLight: { src: '/brand-group-light.webp', alt: 'Arcedo', kind: 'project' },
} satisfies Record<string, Asset>;

export type AssetKey = keyof typeof assets;
