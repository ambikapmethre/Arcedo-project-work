# Arcedo Group: homepage (React + Three.js)

Group-level homepage for Arcedo Group (six companies). Built separately from the earlier static Arcedo Systems page in the parent folder, which is untouched.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/ on http://localhost:4173
```

> This machine's Windows Application Control blocks native `.node` binaries, so `package.json` overrides Rollup and esbuild with their WebAssembly builds (`@rollup/wasm-node`, `esbuild-wasm`). On a normal machine or CI you can delete the `overrides` block for faster builds.

## Stack

React 18 · TypeScript · Vite 5 · Three.js r169 · React Three Fiber 8 · drei 9 · GSAP 3 + ScrollTrigger · Lenis · Tailwind 3 · lucide-react · world-atlas (Natural Earth land, for the globe).

## Structure

```
src/
  data/          content.ts, companies.ts, projects.ts, assets.ts   ← all editable content + image manifest
  styles/        global.css: design tokens (CSS variables), type, buttons, reveal system
  hooks/         media queries, reveal, in-view, quality tier, count-up
  components/
    motion/      SmoothScroll: the single scroll controller (Lenis → GSAP ticker → ScrollTrigger)
    navigation/  Header with Companies / Solutions mega menus + mobile menu
    three/       SceneCanvas (shared WebGL host), materials, parts (PV rows, BESS, carport, ...),
                 HeroScene, EcosystemScene, GlobeScene
    ui/          Button, RevealHeading, Reveal, SectionLabel, Img
    layout/      Footer
  sections/      Hero, EnergyEcosystem, CorporateScale, Solutions, Projects, Timeline,
                 GlobalPresence, WhyArcedo, Credentials, Insights, Contact
```

## Replacing images

All photos go through `src/data/assets.ts`. Two ways to swap one:

1. **Same name:** overwrite the file in `public/media/` (e.g. `public/media/stock-engineer.webp`). No code change.
2. **New file:** add it to `public/media/` and change the `src` for that key in `assets.ts`. Set `kind: 'project'` for real Arcedo photography. Items marked `kind: 'stock'` show a "Placeholder image" tag on the page until replaced.

Current placeholder (`kind: 'stock'`): `microgrids` only. Real photography supplied on 24 Nov 2026 (`assets/O & M…`, `assets/residential…`, `assets/Gadwal…`) now covers ground-mount, O&M, financing, the deliver/operate stages, the contact background, one insight card and the Suryon panel. The other photos are extracted from the V6 company profile PPT. Several of those are low resolution (500–900 px), so supply originals where possible.

Client logos live in `public/logos/<id>.webp` and are listed in `clientLogos` in `content.ts`.

Group company logos (Suryon, Alt+, Storen, Vigor EV, EcoLoop) exist only inside flattened PPT slides, so the site sets the names in type. Add official SVG/PNG files and render them in `EnergyEcosystem.tsx` and the mega menu when available.

## 3D notes

- Every scene is procedural geometry with instancing (PV tables, posts, trees, skyline). No external models or HDR downloads.
- `SceneCanvas` mounts a canvas the first time its section nears the viewport and stops the render loop off-screen. It caps DPR (1.75 desktop, 1.4 mobile), enables shadows only on capable devices, and falls back to a photo on no-WebGL, context loss or runtime error.
- Reduced motion: no Lenis, no pinning, camera cuts instead of moves, timeline as a list, count-ups show final values.
- Mobile: the ecosystem and timeline are not pinned. The ecosystem uses tabs with previous and next buttons.
