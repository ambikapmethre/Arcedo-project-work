import type { AssetKey } from './assets';

/* ---------- contact (Markdown footer + PPT slide 55) ---------- */
export const contact = {
  phone: '+91 844 844 8552',
  phoneHref: 'tel:+918448448552',
  email: 'info@arcedo.net',
  whatsapp: 'https://wa.me/918448448552',
  linkedin: null as string | null, // PPT shows a LinkedIn handle "arcedo"; exact URL to be confirmed
  site: 'https://www.arcedo.net',
};

export type Office = { id: string; city: string; country: string; entity: string; lines: string[]; phone?: string; lat: number; lon: number; status: 'office' };
export const offices: Office[] = [
  { id: 'hyderabad', city: 'Hyderabad', country: 'India', entity: 'Arcedo Systems Pvt Ltd · head office', lines: ['Floors 3 and 6, Trendz Techpark', 'Plot 543, Kakatiya Hills, Madhapur', 'Hyderabad, Telangana 500081'], phone: '+91 844 844 8552', lat: 17.448, lon: 78.391, status: 'office' },
  { id: 'dubai', city: 'Dubai', country: 'UAE', entity: 'A S MENA SESI LLC', lines: ['Office # 15, One Space, The Green Community', 'Dubai Investment Park, Dubai, UAE'], lat: 24.985, lon: 55.165, status: 'office' },
  { id: 'raleigh', city: 'Raleigh', country: 'USA', entity: 'Solar Semi Microgrid LLC', lines: ['2905 Ashwell Court', 'Raleigh, NC 27603'], lat: 35.78, lon: -78.64, status: 'office' },
];

/** Countries with projects / clients (PPT slide 6: "Projects & clients across 5 countries"). */
export type Region = { id: string; name: string; lat: number; lon: number; note: string; status: 'office' | 'activity' };
export const regions: Region[] = [
  { id: 'india', name: 'India', lat: 20.6, lon: 78.9, status: 'office', note: 'Head office in Hyderabad. Projects across Maharashtra, Karnataka, Tamil Nadu, Telangana, Odisha, Kerala, Delhi NCR and more.' },
  { id: 'uae', name: 'UAE', lat: 24.4, lon: 54.4, status: 'office', note: 'Office in Dubai Investment Park, Dubai (A S MENA SESI LLC). Global expansion milestone, 2024.' },
  { id: 'oman', name: 'Oman', lat: 21.5, lon: 57.0, status: 'activity', note: 'Projects and clients in Oman.' },
  { id: 'ksa', name: 'Saudi Arabia', lat: 24.0, lon: 45.0, status: 'activity', note: 'Projects and clients, including a 130 kWp rooftop for Zedan Group and a 500 kWh + 350 kWp liquid-cooled BESS.' },
  { id: 'usa', name: 'USA', lat: 37.1, lon: -95.7, status: 'office', note: 'Office in Raleigh, North Carolina (Solar Semi Microgrid LLC).' },
];

/* ---------- India counter (home page): projects, energy generated and CO2 saved in India ----------
   Figures from Arcedo (29 Dec 2026). An entry whose value is null is not shown; the project count is still to come:
   fill its value (e.g. '120+') and it appears first. */
export const indiaCounter: { value: string | null; unit?: string; label: string }[] = [
  { value: null, label: 'Projects in India' },
  { value: '1.2K', unit: 'GWh', label: 'Green energy generated' },
  { value: '810K+', unit: 't', label: 'CO\u2082 emissions avoided (estimated)' },
];
export const indiaCounterShown = indiaCounter.filter((c) => !!c.value);
export const indiaCounterReady = indiaCounterShown.length > 0;

/* ---------- corporate scale (PPT slide 2) ---------- */
export type Stat = { value: number; prefix?: string; suffix: string; label: string; context: string };
export const stats: Stat[] = [
  { value: 500, suffix: 'MW+', label: 'Installed capacity', context: 'Solar delivered across rooftop, ground-mount, carport and floating plants' },
  { value: 650, suffix: 'MW+', label: 'Engineering consultancy', context: 'Portfolio advised as engineering consultant' },
  { value: 110, suffix: 'MW+', label: 'O&M portfolio', context: 'Assets under operations and maintenance' },
  { value: 10, suffix: '+ yrs', label: 'Experience', context: 'Building since 2016' },
  { value: 300, suffix: '+', label: 'Employees', context: 'Engineers, project teams and field technicians' },
  { value: 5, suffix: '', label: 'Countries', context: 'India, UAE, Oman, KSA and USA' },
];

/* ---------- solutions (Markdown IA, descriptions from PPT slides 8, 15–20) ---------- */
export type Solution = { id: string; name: string; group: 'Build' | 'Store & run' | 'Advise & finance'; text: string; facts: string[]; image?: AssetKey; route: string };
export const solutions: Solution[] = [
  { id: 'solar-epc', group: 'Build', name: 'C&I solar EPC', text: 'End-to-end solar for commercial and industrial sites: design and engineering, procurement, installation and commissioning, tailored to each facility.', facts: ['Dedicated in-house solar engineering team', 'System design, simulation and performance optimisation', 'Commissioning, testing and handover'], route: '/solutions/solar-epc/' },
  { id: 'rooftop', group: 'Build', name: 'Rooftop solar', text: 'Rooftop plants on RCC terraces, sheet roofs and campus buildings, engineered around structure, shading and load.', facts: ['RCC and sheet-roof systems', 'Campus-scale multi-building rollouts', 'From 20 kWp to multi-MWp'], route: '/solutions/solar-epc/rooftop-solar/' },
  { id: 'ground-mount', group: 'Build', name: 'Ground-mount and open access', text: 'Utility and captive ground-mount plants, including open-access projects and PMC & QC for third-party sites.', facts: ['Plants up to 44 MW in the credentials list', 'PMC & QC on 40 MWp', 'Authority and regulatory compliance'], route: '/solutions/solar-epc/ground-mount-open-access/' },
  { id: 'carports', group: 'Build', name: 'Solar carports and parking', text: 'Carport and multilevel car park structures that generate power above parking, ready for EV charging.', facts: ['Multilevel car park systems', 'Carports ready for EV charging', 'Ground-mount and rooftop carports'], route: '/solutions/solar-epc/solar-carports/' },
  { id: 'floating', group: 'Build', name: 'Floating solar', text: 'Floating plants on reservoirs and ponds that save land and keep modules cool.', facts: ['24 MWp floating plant, Tuticorin', '2 MWp for Akshaya Patra Foundation', 'Pond-scale systems from 15 kWp'], route: '/solutions/solar-epc/floating-solar/' },
  { id: 'bess', group: 'Store & run', name: 'Solar + battery storage', text: 'Battery systems for commercial, industrial and utility use: backup, DG replacement, peak-load management and solar integration.', facts: ['Liquid-cooled LFP, 261 kWh cabinets to 20 MWh', '3.5 MWh BESS with 3.6 MWp solar at a corporate IT campus', 'Lifecycle support from feasibility to O&M'], route: '/solutions/solar-battery-storage/' },
  { id: 'om', group: 'Store & run', name: 'Operations and maintenance', text: 'Certified engineers and field technicians, specialised equipment and an in-house centralised monitoring platform.', facts: ['24/7 real-time monitoring and analytics', 'Fault detection with instant alerts', 'Remote troubleshooting and rapid technician deployment'], route: '/solutions/operations-maintenance/' },
  { id: 'ev', group: 'Store & run', name: 'Solar EV charging', text: 'Solar carports with charging bays and DC fast chargers for workplaces, highways, cities and fleets.', facts: ['DC fast chargers, 60–240 kW', 'Solar EV charging dock delivered in Mumbai', 'Remote diagnostics, IP54 enclosures'], route: '/solutions/solar-ev-charging/' },
  { id: 'microgrids', group: 'Store & run', name: 'Microgrids', text: 'Integrated generation, storage and intelligent energy management for sites that need resilient, independent power.', facts: ['Integrated generation and storage', 'Intelligent energy management', 'Off-grid and isolated sites'], route: '/solutions/microgrids/' },
  { id: 'pmc', group: 'Advise & finance', name: 'Project management consulting', text: 'Permit coordination, project management and construction supervision, quality control and on-time delivery.', facts: ['650+ MW engineering consultancy portfolio', 'End-to-end permit and regulatory coordination', 'Commitment to on-time delivery, quality and safety'], route: '/solutions/project-management-consulting/' },
  { id: 'financing', group: 'Advise & finance', name: 'Financing and PPA', text: 'Solar financial modelling and ROI optimisation, with in-house financing and partnerships with financial institutions.', facts: ['Financial modelling and ROI optimisation', 'In-house financing backed by a reputable business group', 'Local, regional and international financing partners'], route: '/solutions/solar-financing/' },
];

/* ---------- journey (PPT slides 4–5). future: true = ambition, not achievement ---------- */
export type Milestone = { year: string; items: string[]; future?: boolean };
export const milestones: Milestone[] = [
  /* worded exactly as the home page journey in Arcedo Group.html */
  { year: '2016', items: ['Our journey started in Hyderabad, with one aim: to make clean power simple and reliable for businesses.'] },
  { year: '2019', items: ['Recognized as Best Rooftop Solar EPC.'] },
  { year: '2020', items: ['Named Consultants of the Year by Silicon India.'] },
  { year: '2022', items: ['Recognized as a Valuable Enterprise Partner by a multinational technology company.'] },
  { year: '2023', items: ['Top Solar Contractor in India, EPC Company of the Year (Commercial), CII certified and the BESS Excellence Award.'] },
  { year: '2024', items: ['We took our work global with an office in the UAE, and began developing and owning clean power plants.'] },
  { year: '2026', items: ['Our developer portfolio reached 5 MWp.'] },
  { year: '2028', items: ['Our next milestone: a 100 MWp developer portfolio.'], future: true },
];

/* ---------- advantage (PPT slides 13–16) ---------- */
export type Stage = { id: string; label: string; title: string; text: string; points: string[]; image?: AssetKey };
export const stages: Stage[] = [
  { id: 'design', label: '01 Design', title: 'Engineering and design', text: 'A dedicated in-house engineering team designs each system around the site, its load and the regulations it must meet.', points: ['Customised system design, simulation and performance optimisation', 'Compliance with authority regulations and international standards', 'Industry-leading solar design and modelling tools', 'Financial modelling and ROI optimisation'] },
  { id: 'build', label: '02 Deliver', title: 'Procurement and execution', text: 'In-house project management and construction supervision carry a project from permits to commissioning.', points: ['End-to-end permit coordination and regulatory approvals', 'Strategic partnerships with leading global solar manufacturers', 'Installation, testing and commissioning', 'On-time delivery, quality and safety'] },
  { id: 'operate', label: '03 Operate', title: 'Operations and lifecycle', text: 'Certified teams and a centralised monitoring platform keep plants performing for their whole life.', points: ['24/7 real-time monitoring and performance analytics', 'Intelligent fault detection and instant alerts', 'Centralised asset management and billing', 'Proactive optimisation and downtime reduction'] },
];

/* ---------- hero chapters: real Arcedo photography; captions describe the photo, nothing more ---------- */
export const heroChapters: { id: string; label: string; caption: string; image?: AssetKey; focus?: string }[] = [
  { id: 'epc', label: 'C&I solar EPC', caption: 'Capgemini campus, Mumbai · 5.8 MWp ground mount, rooftop and carport', focus: '50% 60%' },
  { id: 'ground', label: 'Ground-mount solar', caption: 'Ground-mount solar plant · Gadwal, Telangana', focus: '50% 70%' },
  { id: 'home', label: 'Home solar', caption: 'Elevated rooftop structure on a home · Hyderabad', focus: '55% 55%' },
  { id: 'om', label: 'Operations & maintenance', caption: 'Arcedo O&M technician cleaning ground-mount modules', focus: '45% 50%' },
];

/* ---------- ecosystem photo arc (real project photography unless kind is 'stock') ---------- */
export const ecosystemArc: { image?: AssetKey; top: string; bottom: string }[] = [
  { top: 'C&I rooftop', bottom: 'Karnataka' },
  { top: 'Home solar', bottom: 'Hyderabad' },
  { top: 'Ground mount', bottom: 'Gadwal, Telangana' },
  { top: 'Solar + BESS', bottom: 'Mumbai' },
  { top: 'EV carport', bottom: 'Mumbai' },
  { top: 'Floating solar', bottom: 'Tuticorin' },
  { top: 'Home solar', bottom: 'Karimnagar' },
  { top: 'O&M', bottom: 'Field service' },
  { top: 'Carport', bottom: 'Bhubaneswar' },
  { top: 'Campus rooftops', bottom: 'Mumbai' },
];
/** Group taglines from PPT slide 3, each spanning two companies of the ring. */
export const ecosystemTaglines = ['Powering businesses. Empowering homes.', 'Powering tomorrow. Storing the future.', 'Optimizing energy. Enabling mobility. Closing the loop.'];

/* ---------- credentials (PPT slides 21, 25, 26 + Markdown footer) ---------- */
/* ---------- certifications, empanelments, recognition (PPT V6 slides 24, 25, 52 and the milestones) ---------- */
const ASC = 'Arcedo Systems';
const ASM = 'A S MENA Solar Energy Systems Installation LLC';
/** ISO certificates (slide 25). `docs` are the certificate scans in /standards. */
export const certifications = [
  { name: 'ISO 9001:2015', note: 'Quality management system', holders: [ASC, ASM], docs: ['arcedo-iso9001', 'asmena-iso9001'] },
  { name: 'ISO 14001:2015', note: 'Environmental management system', holders: [ASC, ASM], docs: ['arcedo-iso14001', 'asmena-iso14001'] },
  { name: 'ISO 45001:2018', note: 'Occupational health and safety management system', holders: [ASC, ASM], docs: ['arcedo-iso45001', 'asmena-iso45001'] },
  { name: 'ISO 26000:2010', note: 'Guidance on social responsibility (certificate of compliance)', holders: [ASC], docs: ['arcedo-iso26000'] },
];
/** Empanelments (slide 24); logos in /empanelment. CII also appears in the 2023 milestones as a certified rooftop solar vendor. */
export const empanelments = [
  { id: 'ntpc', name: 'NTPC', full: 'NTPC Limited', note: 'Empanelled as an EPC vendor for up to 20 MW' },
  { id: 'seci', name: 'SECI', full: 'Solar Energy Corporation of India', note: 'Empanelled for government and PSU projects' },
  { id: 'tsredco', name: 'TSREDCO', full: 'Telangana State Renewable Energy Development Corporation', note: 'State government empanelment for subsidy projects under PM Surya Ghar' },
  { id: 'recpdcl', name: 'RECPDCL', full: 'REC Power Development and Consultancy Ltd', note: 'Empanelled for RECPDCL tender projects' },
  { id: 'cii', name: 'CII', full: 'Confederation of Indian Industry', note: 'Certified rooftop solar vendor, national (2023)' },
];
/** Recognition (milestones 2019–2023; photos from slide 52). CII is listed under empanelments, not repeated here. */
export const recognition: { year: string; title: string; detail?: string; photo?: string; logo?: string }[] = [
  { year: '2023', title: 'BESS Excellence Award, Solar Quarter', detail: 'Innovative Energy Storage Partnership, RE+Storage Excellence Awards 2023, New Delhi', photo: 'solarquarter-bess-2023', logo: '/journey/solar-quarter.webp' },
  { year: '2023', title: 'Top Solar Contractor in India', detail: 'Top Solar Contractors India 2023', photo: 'top-solar-contractors-2023' },
  { year: '2023', title: 'EPC Company of the Year (Commercial)' },
  { year: '2022', title: 'Valuable Enterprise Partner, recognized by a multinational technology company' },
  { year: '2020', title: 'Consultants of the Year, Silicon India', logo: '/journey/silicon-india.webp' },
  { year: '2019', title: 'Best Rooftop Solar EPC' },
];

export const clientLogos: { id: string; name: string }[] = [
  ['capgemini', 'Capgemini'], ['bosch', 'Bosch'], ['indian-oil', 'Indian Oil'], ['bhel', 'BHEL'],
  ['greenko', 'Greenko'], ['godrej-agrovet', 'Godrej Agrovet'], ['kirloskar', 'Kirloskar'], ['blue-star', 'Blue Star'], ['hindware', 'Hindware'], ['axis-bank', 'Axis Bank'],
  ['cbre', 'CBRE'], ['phoenix-contact', 'Phoenix Contact'], ['cyient-dlm', 'Cyient DLM'], ['bharat-electronics', 'Bharat Electronics'], ['bsnl', 'BSNL'], ['cpwd', 'CPWD'],
  ['iit-tirupati', 'IIT Tirupati'], ['akshaya-patra', 'Akshaya Patra'], ['nextpower', 'Nextpower'], ['zedan-group', 'Zedan Group'], ['dimo', 'DIMO'],
  ['sattva', 'Sattva'], ['edac', 'EDAC'], ['asian-fab-tec', 'Asian Fab Tec'], ['sk-metals', 'SK Metals Industries'], ['trinity-touch', 'Trinity Touch'], ['orb-energy', 'Orb Energy'],
['amrutha-constructions', 'Amrutha Constructions'], ['praneeth-group', 'Praneeth Group'], ['hare-krishna-golden-temple', 'Hare Krishna Golden Temple'], ['iihm', 'IIHM'],
].map(([id, name]) => ({ id, name }));

/* ---------- insights: DEMO entries, clearly labelled, replace with real articles ---------- */
export const insights: { tag: string; title: string; text: string; image?: AssetKey }[] = [
  { tag: 'Storage', title: 'When does battery storage pay back for a C&I site?', text: 'Sample article. Replace with a published Arcedo insight.' },
  { tag: 'Mobility', title: 'Designing carports for the EV fleet you will have in 5 years', text: 'Sample article. Replace with a published Arcedo insight.' },
  { tag: 'Circularity', title: 'What happens to a solar module at the end of its life', text: 'Sample article. Replace with a published Arcedo insight.' },
];

/* ---------- navigation (Arcedo Sitemap.html: main menu, mega menus and footer) ---------- */
export type MenuLink = { label: string; to: string; note?: string };
export const knowUsLinks: MenuLink[] = [
  { label: 'About Arcedo', to: '/know-us/', note: 'Our story, group companies and offices' },
  { label: 'Leadership', to: '/know-us/leadership/', note: 'The four engineers who lead the group' },
  { label: 'Sustainability and ESG', to: '/know-us/sustainability/', note: 'How we run our own business responsibly' },
  { label: 'Careers', to: '/know-us/careers/', note: 'Teams, locations and open roles' },
];
export const credentialLinks: MenuLink[] = [
  { label: 'Projects', to: '/credentials/' },
  { label: 'Certifications and awards', to: '/credentials/certifications/' },
];
export const nav = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'know', label: 'Know Us', to: '/know-us/', mega: 'know' as const },
  { id: 'business', label: 'Business Solutions', to: '/business-solutions/', mega: 'business' as const },
  { id: 'credentials', label: 'Credentials', to: '/credentials/', mega: 'credentials' as const },
  { id: 'news', label: 'News and Events', to: '/news-and-events/' },
  { id: 'investors', label: 'Investor Relations', to: '/investor-relations/' },
];
