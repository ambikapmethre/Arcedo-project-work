/**
 * Central image manifest: real Arcedo photography only.
 *
 * Rules (client, 2026-12-21):
 *  - real project photos only: no stock and no AI-generated images
 *  - every photograph appears in ONE place on the whole site, never twice
 * One entry per photo file, so a repeat can only happen if two places name the same key. Where a section has no photo of
 * its own it shows a brand panel instead. Check with the image crawl before adding a photo anywhere.
 */
/** pos: optional Tailwind object-position classes for this one photo's frame (picture guide crop notes). */
export type Asset = { src: string; alt: string; kind: 'project'; pos?: string };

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

  /* client picture guide (Arcedo website picture guide.pdf): one file per page and section, never shared */
  homeEnergyGoals: { src: m('home-let-s-talk-about-your-energy-goals'), alt: 'Large solar roof on a long building, seen from the air', kind: 'project' },
  knowUsTopBanner: { src: m('know-us-top-banner'), alt: 'Arcedo team standing on a rooftop solar plant, with the Statue of Equality behind them', kind: 'project', pos: 'object-[88%_50%] md:object-center' },
  knowUsWho1: { src: m('know-us-who-we-are-slider-1'), alt: 'Solar roof with the Statue of Equality in the background, Hyderabad', kind: 'project' },
  knowUsWho2: { src: m('know-us-who-we-are-slider-2'), alt: 'Office building in Bangalore with a full solar roof', kind: 'project' },
  knowUsWho3: { src: m('know-us-who-we-are-slider-3'), alt: 'Angular roof covered in solar panels among trees, Pune', kind: 'project' },
  knowUsWho4: { src: m('know-us-who-we-are-slider-4'), alt: 'Rooftop solar at SIPCOT seen from above at night', kind: 'project' },
  knowUsVision: { src: m('know-us-our-vision-and-mission'), alt: 'Long rows of ground-mounted solar panels under a wide sky', kind: 'project' },
  knowUsWhere: { src: m('know-us-where-we-work'), alt: 'Solar panels on the roof of a tall building, with hills behind', kind: 'project' },
  knowUsTeam: { src: m('know-us-one-accountable-team'), alt: 'Crew at work under the steel frame of a solar car park, Bhubaneswar', kind: 'project' },
  knowUsEngineering: { src: m('know-us-engineering-first'), alt: 'Diagonal rows of rooftop solar panels seen from straight above', kind: 'project' },
  knowUsStandards: { src: m('know-us-global-standards'), alt: 'Raised solar panel structure seen from below', kind: 'project' },
  leadershipTopBanner: { src: m('leadership-top-banner'), alt: 'Solar panels across the temple roofs at the Statue of Equality, seen from the air', kind: 'project', pos: 'object-top' },
  sustainabilityTopBanner: { src: m('sustainability-top-banner'), alt: 'Rows of blue solar panels on green grass', kind: 'project' },
  sustainabilityLoop: { src: m('sustainability-closing-the-loop'), alt: 'Close-up of a solar panel with the sun reflected in it', kind: 'project' },
  careersLife: { src: m('careers-life-at-arcedo'), alt: 'Three Arcedo team members at an inverter station', kind: 'project' },
  bsArcedoSystems: { src: m('business-solutions-arcedo-systems'), alt: 'Long rooftop solar plant seen straight on from the air', kind: 'project' },
  bsGenerate: { src: m('business-solutions-generate'), alt: 'Ground-mounted solar panels beside a small tower building', kind: 'project' },
  bsStoreUse: { src: m('business-solutions-store-and-use'), alt: 'Battery storage building in Mumbai at sunset', kind: 'project' },
  bsRenew: { src: m('business-solutions-renew'), alt: 'Close-up of a solar panel edge and mounting clamp', kind: 'project' },
  bsItCampuses: { src: m('business-solutions-it-campuses'), alt: 'Round campus building in Pune ringed with solar panels', kind: 'project' },
  bsSector1: { src: m('business-solutions-sector-slider-1'), alt: 'Curved auditorium roof with arcs of solar panels', kind: 'project' },
  bsSector2: { src: m('business-solutions-sector-slider-2'), alt: 'Floating solar plant with an orange walkway', kind: 'project' },
  bsSector3: { src: m('business-solutions-sector-slider-3'), alt: 'Rows of ground-mounted solar panels on a green slope', kind: 'project' },
  epcTopBanner: { src: m('solar-epc-top-banner'), alt: 'Solar panels among the carved temple roofs at the Statue of Equality', kind: 'project' },
  epcAdvisory: { src: m('solar-epc-advisory-and-consultancy'), alt: 'Rooftop solar panels beside a dry hillside, Pune', kind: 'project' },
  epcDesign: { src: m('solar-epc-design-and-engineering'), alt: 'Rooftop solar on a building in Bangalore, seen from straight above', kind: 'project' },
  epcProcurement: { src: m('solar-epc-procurement-and-construction'), alt: 'Steel frame of a large solar car park before the panels go on, Bhubaneswar', kind: 'project' },
  epcGround: { src: m('solar-epc-ground'), alt: 'Ground-mounted solar panels beside a road', kind: 'project' },
  epcCarPark: { src: m('solar-epc-car-park'), alt: 'Under the finished solar canopy of a car park', kind: 'project' },
  epcSurvey: { src: m('solar-epc-survey-and-design'), alt: 'Two industrial roofs with solar panels, seen from the air', kind: 'project' },
  epcDesignReview: { src: m('solar-epc-design-review'), alt: 'Symmetrical rooftop solar layout surrounded by trees', kind: 'project' },
  epcOm: { src: m('solar-epc-operations-and-maintenance'), alt: 'Labelled solar PV inverter on site', kind: 'project' },
  epcWhy: { src: m('solar-epc-why-work-with-arcedo-systems'), alt: 'Rows of solar panels against a green hill', kind: 'project' },
  epcSelected: { src: m('solar-epc-selected-projects'), alt: 'Solar panels on the temple terraces at the Statue of Equality', kind: 'project' },
  cleanPowerTopBanner: { src: m('clean-power-top-banner'), alt: 'Large field of solar panels with green hills behind', kind: 'project' },
  cleanPowerDevelop: { src: m('clean-power-develop'), alt: 'Raised blue solar panels with a hill and sky behind', kind: 'project' },
  evValues: { src: m('ev-charging-what-vigor-ev-stands-for'), alt: 'Solar parking canopy under a blue sky', kind: 'project' },
  recyclingPv: { src: m('recycling-solar-pv-modules'), alt: 'Close-up of a flat array of solar panels', kind: 'project' },
  storageProven: { src: m('energy-storage-proven-delivery'), alt: 'Long rows of solar panels at the Mumbai plant in warm light', kind: 'project' },
  storageMicrogrids: { src: m('energy-storage-microgrids'), alt: 'Under the solar panels at the Mumbai plant', kind: 'project' },
  storageTechnology: { src: m('energy-storage-technology'), alt: 'Close-up of battery modules', kind: 'project' },
  credentialsTopBanner: { src: m('credentials-top-banner'), alt: 'The Statue of Equality complex from the air, with the solar roof in the corner', kind: 'project' },
  credentialsFloating: { src: m('credentials-floating'), alt: 'Floating solar panels on the water under heavy clouds', kind: 'project' },
  credentialsCarPark: { src: m('credentials-car-park'), alt: 'Bhubaneswar car park building with a full solar roof', kind: 'project', pos: 'object-[75%_50%]' },
  credentialsStatue: { src: m('credentials-add-a-new-card'), alt: 'The Statue of Equality, Hyderabad', kind: 'project' },
  newsTopBanner: { src: m('news-and-events-top-banner'), alt: 'Raised solar panels with the temple skyline behind', kind: 'project', pos: '!object-[center_8%]' },
  newsDeveloper: { src: m('news-and-events-developer-portfolio-story'), alt: 'Long rows of solar panels running into the distance', kind: 'project' },
  newsInsights: { src: m('news-and-events-insights'), alt: 'Rooftop solar among tall buildings in Bangalore', kind: 'project' },

  logo: { src: '/brand-group.webp', alt: 'Arcedo', kind: 'project' },
  logoLight: { src: '/brand-group-light.webp', alt: 'Arcedo', kind: 'project' },
} satisfies Record<string, Asset>;

export type AssetKey = keyof typeof assets;
/** The photo's own object-position classes, if the picture guide asked for a crop (see Asset.pos). */
export const posOf = (k: AssetKey): string | undefined => (assets[k] as Asset).pos;
