import type { ComponentType } from 'react';
import { AboutPage, CareersPage, LeadershipPage, SustainabilityPage } from './KnowUs';
import { BusinessesPage, CleanPowerPage, EvPage, RecyclingPage, ResidentialPage, SolarEpcPage, StoragePage } from './Business';
import { CertificationsPage, ContactPage, InvestorRelationsPage, NewsPage, NotFoundPage, PrivacyPage, ProjectsPage, TermsPage, ThankYouPage } from './Other';

/** Inner pages from the sitemap ("Arcedo Sitemap.html"), with the titles and descriptions from the draft. The home page is App's own. */
export type Route = { title: string; desc: string; Page: ComponentType; noindex?: boolean };
export const routes: Record<string, Route> = {
  '/know-us/': { Page: AboutPage, title: 'About Arcedo Group: Clean Energy Since 2016', desc: 'Arcedo Group is a clean energy group of seven companies working across India, the UAE, Oman, Saudi Arabia and the USA. 500+ MW installed since 2016.' },
  '/know-us/leadership/': { Page: LeadershipPage, title: 'Leadership | Arcedo Group', desc: 'Meet the four engineers who founded and lead Arcedo Group. Each brings around 15 years in solar and clean energy, and stays close to the projects we deliver.' },
  '/know-us/sustainability/': { Page: SustainabilityPage, title: 'Sustainability and ESG | Arcedo Group', desc: 'How Arcedo Group runs its own business responsibly: ISO-certified environmental, safety and quality management, end-of-life recycling and the impact of our clean energy projects.' },
  '/know-us/careers/': { Page: CareersPage, title: 'Careers in Clean Energy | Arcedo Group', desc: 'Build a career in clean energy with Arcedo Group. Join engineers, project teams and specialists delivering solar, storage and EV charging in India, the Middle East and the USA.' },
  '/business-solutions/': { Page: BusinessesPage, title: 'Our Businesses: Clean Energy Solutions | Arcedo Group', desc: 'Seven companies, one clean energy group: Arcedo Systems, Alt+, Suryon, Storen, A S MENA, Vigor EV and EcoLoop. Solar, storage, EV charging and recycling for business.' },
  '/business-solutions/solar-epc/': { Page: SolarEpcPage, title: 'Arcedo Systems | Solar EPC, Consultancy and O&M', desc: 'Arcedo Systems designs, builds and maintains rooftop, ground-mounted, carport and floating solar plants, and acts as owner\'s engineer. 500+ MW installed.' },
  '/business-solutions/clean-power/': { Page: CleanPowerPage, title: 'Clean Power and Solar PPAs | Alt+ by Arcedo Group', desc: 'Alt+ develops, finances, owns and runs solar plants, so businesses can buy clean power without investing in a plant of their own.' },
  '/business-solutions/residential-solar/': { Page: ResidentialPage, title: 'Rooftop Solar for Homes | Suryon by Arcedo Group', desc: 'Suryon installs rooftop solar for homes and residential communities in India, from a free home check to installation, subsidy support and monitoring.' },
  '/business-solutions/energy-storage/': { Page: StoragePage, title: 'Battery Energy Storage Systems | Storen by Arcedo', desc: 'Storen builds LFP battery energy storage for utilities, industry and commercial sites: peak shaving, grid stability, solar integration, backup and microgrids.' },
  '/business-solutions/ev-charging/': { Page: EvPage, title: 'DC Fast EV Charging | Vigor EV by Arcedo Group', desc: 'Vigor EV designs, makes and runs DC fast EV chargers from 60 to 240 kW for highways, city hubs, workplaces and fleets, with solar-powered charging.' },
  '/business-solutions/recycling/': { Page: RecyclingPage, title: 'Solar Panel and Battery Recycling | EcoLoop by Arcedo', desc: 'EcoLoop recycles end-of-life solar panels and lithium-ion batteries, recovering valuable materials and keeping hazardous waste out of landfill.' },
  '/credentials/': { Page: ProjectsPage, title: 'Projects and Credentials | Arcedo Group', desc: '500+ MW of solar, storage and EV charging delivered for corporations, manufacturers and utilities in India, the UAE, Oman, Saudi Arabia and the USA.' },
  '/credentials/projects/': { Page: ProjectsPage, title: 'Projects and Credentials | Arcedo Group', desc: '500+ MW of solar, storage and EV charging delivered for corporations, manufacturers and utilities in India, the UAE, Oman, Saudi Arabia and the USA.' },
  '/credentials/certifications/': { Page: CertificationsPage, title: 'Certifications, Approvals and Awards | Arcedo Group', desc: 'ISO 9001, 14001 and 45001 certified, approved by Indian public-sector bodies including NTPC and SECI, and recognized with industry awards since 2019.' },
  '/news-and-events/': { Page: NewsPage, title: 'News and Events | Arcedo Group', desc: 'The latest from Arcedo Group: projects, awards, new markets and the events where you can meet our team.' },
  '/investor-relations/': { Page: InvestorRelationsPage, title: 'Investor Relations | Arcedo Group', desc: 'Investor information for Arcedo Group.' },
  '/contact-us/': { Page: ContactPage, title: 'Contact Arcedo Group: India, UAE and USA', desc: 'Talk to Arcedo Group about solar, energy storage, EV charging or clean power. Offices in Hyderabad, Dubai and Raleigh. Email info@arcedo.net.' },
  '/privacy-policy/': { Page: PrivacyPage, title: 'Privacy policy | Arcedo Group', desc: 'How Arcedo Group handles personal data collected through this website.' },
  '/terms/': { Page: TermsPage, title: 'Terms of use | Arcedo Group', desc: 'The terms of use for the Arcedo Group website.' },
  '/thank-you/': { Page: ThankYouPage, title: 'Thank you | Arcedo Group', desc: 'Thank you for your inquiry.', noindex: true },
};
export const notFound: Route = { Page: NotFoundPage, title: 'Page not found | Arcedo Group', desc: 'This page has moved.', noindex: true };
export const HOME = { title: 'Arcedo Group: Clean Energy for a Net Zero Future', desc: 'Arcedo Group designs, builds, finances and runs solar, energy storage and EV charging, helping organizations decarbonize. 500+ MW installed since 2016.' };
