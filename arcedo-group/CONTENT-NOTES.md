# Content notes: sources, conflicts, client confirmations

## Sources used

- **Arcedo Group Profile-Options-V6-India v6.pptx** (55 slides). Slides 1–25 are flattened images and were read visually; slides 26–55 were read as text.
- **Arcedo Group (1).md.** Navigation, footer, offices, contact details and certification list. The Markdown has no homepage body copy.
- **Brand colours** were extracted from the PPT XML by frequency: `#1D75B9` (466 uses), `#FE9732` (401), `#0B79BF` (223), `#0262A6`, `#99C0F9` and `#EF9033`. The theme dark-2 colour is `#0E2841`.

Every figure on the page traces back to one of these files. Nothing was invented.

## Conflicts in the source material (flagged, not resolved)

| Topic | Source A | Source B | Used on site |
|---|---|---|---|
| Hyderabad address | MD: Plot 543 … Hyderabad **500081** | PPT slide 55: … **500 014** | MD version |
| Capgemini Mumbai C&I | Slide 27: **5.8 MWp** (ground, rooftop, carport) | Slide 28: **4 MWp**, Oct 2022 | 5.8 MWp, no date |
| Capgemini Mumbai BESS | Slide 32: 3.6 MWp + **3.5 MWh**, May 2023 | Slide 35: **4 MWh**, Feb 2023 | Slide 32 |
| 24 MWp floating, Tuticorin | Slide 29: client **Southern Petroleum Industrial Corp.**, Dec 2019 | Slide 35: **EDAC Engineering Ltd**, Oct 2019 | Slide 29 |
| Greenko 25 MWp | Slide 30: Apr 2018 | Slide 35: operational Feb 2018 | Apr 2018 |
| Infosys car park | Slide 34: Bhubaneswar **650 kWp**, Nov 2019 | Slide 40: BBSR **700 kWp**, Dec 2018; Hyderabad MLPL 650 kWp, Oct 2018 | Slide 34 |
| Founding vs. credentials | Founded **2016** | Credentials list Infosys Trivandrum 200 kWp "Sep **2011**" and Capgemini Talwade 100 kWp "Dec **2015**" | Not shown |
| Countries | "Projects & clients across 5 countries: India, UAE, Oman, KSA, USA" | Credentials include DIMO, **Sri Lanka**, 1 MWp | 5 countries. Sri Lanka is mentioned only in the project-credentials line |
| Office count | Slide 6: "Office locations **8**" | Only 3 addresses supplied | 3 offices shown. "8" not used |
| Group structure | MD: **6** companies | Slide 3 wheel also shows **A S MENA SESI LLC**; slide 20 shows **Enerlynx** (SCADA/monitoring) | 6 companies. A S MENA SESI shown as the Dubai office entity. Enerlynx not shown |
| Storen descriptor | Slide 12 card under the Storen logo reads "Residential Solar System Provider" (appears copied from Suryon) | Slide 16: "Smart energy storage. Reliable power." | Slide 16 |

## Needs client confirmation

1. Alt+ details. Slide 13 is marked "Data awaited from client side".
2. Official logo files for Suryon, Alt+, Storen, Vigor EV and EcoLoop.
3. UAE phone number (Markdown has a TBC).
4. LinkedIn URL. The PPT shows a handle "arcedo" but no URL, so it isn't linked yet.
5. Which awarding body gave "Best Rooftop Solar EPC" (2019) and "EPC Company of the Year (Commercial)" (2023).
6. The 2026 milestone ("5 MWp accelerating growth", "Developer portfolio target achievement"): achieved or target? The site currently labels it **Target · not yet achieved**, together with 2028 (100 MWp developer portfolio, IPO ambition).
7. Oman: which projects or clients?
8. ISO 26000:2010 appears in the PPT as a "certificate of compliance". ISO 26000 is guidance and isn't certifiable, so it's left off. Only ISO 9001, 14001 and 45001 are shown.
9. Permission to show each client logo publicly (35 logos from slide 26).
10. Insights: the three entries are labelled demo content. They need real articles, or the section should be hidden before launch.
11. Inner pages (company pages, solution pages, project library, careers, privacy, terms) don't exist yet. Those links are either in-page or marked "page to be added".

## Client decisions applied (24 Nov 2026)

- India profile is the primary authority; Arcedo is the main brand; India and UAE prioritised.
- EnerLynx is not shown on the India website.
- Microsoft, Infosys (and the Infosys Foundation mark) and MAX Infra logos removed from the client wall. Capgemini stays.
- Alt+ is presented with its PPA and financing role.
- EcoLoop is labelled a **planned initiative** (recycling / R&D). Its ecosystem photo is a stock image marked "Illustrative".
- Group company logos (Arcedo Systems, Suryon, Alt+, Storen, Vigor EV, EcoLoop) are extracted from the V6 PPT slides (`public/brands/`). They come from 1920px slide renders, so supply the original vector/PNG files for sharper results.
- The PPT ecosystem wheel also shows **A S MENA SESI LLC**. It is treated as the Dubai office entity, not a seventh group company. Confirm.

## Project credentials section (added 27 Nov 2026)

- `src/data/credentials.ts` is a transcription of PPT slides 35–51 (99 entries). Wording is kept as in the PPT; only spacing, casing and "Srilanka" → "Sri Lanka" were tidied.
- The list repeats the conflicts noted above. Examples: 24 MWp floating appears as **EDAC Engineering Limited** (the featured card says Southern Petroleum Industrial Corporation), Greenko as Feb 2018, and Infosys BBSR as 700 kWp.
- Some "operational since" values are future years (2026) or ranges ("2023–2026"); seven Capgemini Mumbai SEZ rows have no date and show "—". Confirm whether future-dated rows are ongoing or contracted.
- Client names appear as plain text, including MAX Infra and Infosys (the logo restriction applies to the logo wall).
- Category tags (rooftop, ground, carport, floating, storage) are derived from the "System Type" text; Cyient DLM ("PCBA manufacturing facility plant") has no type and appears only under All.
