# PROJECT_CONTEXT.md — DIGITAL MATTER (Mohamed Zoraa Portfolio)

## 1. Project Overview & Purpose
**DIGITAL MATTER** is an interactive, dark-cinematic (`#030303`) 3D developer portfolio built for **Mohamed Zoraa — Full Stack Developer**.

- **Core Experience**: A continuous single-page scroll journey powered by a custom GPU 3D particle morphing engine (Three.js + React Three Fiber + GLSL + GSAP `ScrollTrigger` + Lenis) that transforms thousands of glowing white/violet particles through five scene formations — a 3D extruded **"ZM" ligature monogram** (double-line Z whose diagonal carries the M's double V and right legs) over a wave floor, a flat 2D halftone dot portrait of the owner (never rotates), a DNA double helix, a calm horizon floor and a gyroscope portal — as the visitor scrolls.
- **Content Architecture**: Unified with **Payload CMS 3** inside the same Next.js App Router codebase. Payload manages all portfolio copy, projects, skills, career/education history, media uploads, and SEO metadata; the frontend controls rendering and animation independently.
- **Template Heritage**: Initialized from the official Payload 3 Website Template. Unused template routes/collections (`Pages`, `Posts`, `Categories`, `Header`, `Footer`, `/posts`, `/search`, `/[slug]`) remain intact alongside the active `Portfolio` collections and globals.

---

## 2. Tech Stack
- **Frontend & SSR**: Next.js `16.4.6` (App Router, Turbopack, React Server Components), React `19.2.9`, TypeScript `5.7.3`
- **Styling & Fonts**: Tailwind CSS `4.1.18` (`@tailwindcss/postcss`, `@tailwindcss/typography`), `geist` (`GeistSans`, `GeistMono`), `lucide-react`
- **CMS & Database**: Payload CMS `3.94.1`, MongoDB (`@payloadcms/db-mongodb`), Lexical Rich Text (`@payloadcms/richtext-lexical`), `sharp@0.35.4`, `@payloadcms/plugin-seo`
- **3D WebGL & Animation**: `three@0.187.0`, `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`, custom GLSL shaders, `gsap@3.15.1` (`ScrollTrigger`), `lenis@1.3.28`
- **Testing & Linting**: Vitest `4.0.18` (Payload API integration tests), Playwright `1.63.0` (Chromium E2E + WebGL checks), ESLint `9` flat config

> Note: A Payload CMS reference skill is also available in `.claude/skills/payload/SKILL.md`.

---

## 3. Folder Structure & Key Files

```text
src/
├── payload.config.ts                 # Payload 3 config (MongoDB, collections, globals, plugins)
├── payload-types.ts                  # Auto-generated Payload TypeScript types (do not edit manually)
├── app/
│   ├── (frontend)/
│   │   ├── layout.tsx                # Root dark layout (#030303), fonts, skip-link, Payload AdminBar
│   │   ├── globals.css               # Design tokens, native <dialog> scroll containment, text halos, Lenis CSS
│   │   ├── page.tsx                  # Main portfolio RSC entry -> fetches CMS data -> <DigitalMatterExperience />
│   │   ├── projects/[slug]/page.tsx  # Standalone SSG/SSR project case study detail route
│   │   └── next/seed/route.ts        # Authenticated POST endpoint used by Admin Dashboard SeedButton
│   └── (payload)/                    # Payload Admin UI (/admin) & REST/GraphQL API routes (/api/*)
├── collections/
│   ├── Projects/index.ts             # Portfolio case studies (drafts/versions, gallery, tech, links, SEO)
│   ├── Skills.ts                     # Categorized technical stack items
│   ├── Experience.ts                 # Work history entries
│   ├── Education.ts                  # Academic entries
│   ├── Media.ts                      # Uploads -> public/media with focalPoint & responsive imageSizes
│   └── Users/index.ts                # Admin authentication
├── globals/
│   ├── SiteSettings.ts               # Identity, hero copy/CTAs, nav links, availability, social links
│   ├── About.ts                      # Bio (plain + Lexical), location, focus statement, approach pillars
│   └── Contact.ts                    # Closing headline, email, CTA label, availability note, socials
├── hooks/
│   └── revalidatePortfolio.ts        # afterChange/afterDelete hooks -> revalidateTag('portfolio-data') & revalidatePath
├── lib/portfolio/
│   ├── types.ts                      # Frontend-decoupled TypeScript interfaces (PortfolioData, etc.)
│   ├── defaults.ts                   # Default dataset (used for seeding and empty-DB fallback)
│   ├── queries.ts                    # Cached Local API fetchers (getPortfolioData, getProjectBySlug)
│   └── seedPortfolio.ts              # Seeds globals, 10 skills, 3 projects, experience & education
├── scripts/
│   └── seed.ts                       # CLI runner for `npm run seed`
└── experience/
    ├── DigitalMatterExperience.tsx   # Top-level portfolio shell assembling canvas, scroll, HUD, and 5 scenes
    ├── state/experienceStore.ts      # Mutable 60fps controller + minimal pub/sub for discrete UI state
    ├── scroll/
    │   ├── SmoothScrollProvider.tsx  # Lenis smooth scroll synced onto gsap.ticker
    │   ├── preHydrationScrollLock.ts # Inline <head> script: home page can't scroll before the app hydrates
    │   └── ScrollChoreographer.tsx   # GSAP ScrollTrigger mapping scroll -> formations, scenes & section opacity
    ├── transitions/
    │   └── projectTransition.ts      # Shared-image card ⇄ case-study page transitions (GSAP, fixed overlay copy)
    ├── particles/
    │   ├── ParticleBackdrop.tsx      # Dynamic client-only wrapper (`ssr: false`)
    │   ├── ParticleCanvas.tsx        # R3F <Canvas>, device GPU tiering, pointer tracking, WebGL fallback
    │   ├── DigitalMatterPoints.tsx   # Static geometry, scroll→timeline mapping, per-formation layout/rotation matrices
    │   ├── shaders/
    │   │   ├── particle.vert.ts      # Picks from/to formation by uniform, intro assembly, coherent staggered morph, DOF
    │   │   └── particle.frag.ts      # Additive radial glow (#FFFFFF core + #B8A6FF / #8066FF corona)
    │   └── formations/
    │       ├── index.ts              # Builds all 5 formations + spatially coherent particle assignment + intro offsets
    │       ├── monogram.ts           # 3D extrusion of the "ZM" ligature measured from the brand artwork (edges, faces, flares)
    │       ├── sceneFormations.ts    # monogram+floor, helix, horizon, portal generators
    │       ├── portrait.ts           # About: flat 2D halftone dot portrait sampled from portraitData
    │       ├── portraitData.ts       # 200x200 base64 map of the owner's photo with its background (unedited tones, generated offline)
    │       └── types.ts              # FormationPoints builder, PointKind packing, seededRandom
    └── components/
        ├── MonogramLogo.tsx          # "ZM" ligature SVG (silver gradient), paths generated from monogram.ts
        ├── NavigationBar.tsx         # Fixed header + native <dialog> mobile navigation drawer
        ├── ViewportHUD.tsx           # Left scene progress rail, availability dot, socials, motion pause button
        ├── HeroScene.tsx             # Scene 01 — Introduction (#hero)
        ├── AboutScene.tsx            # Scene 02 — About, Pillars, Experience & Education (#about)
        ├── ExpertiseScene.tsx        # Scene 03 — Typographic technical stack (#expertise)
        ├── ProjectsScene.tsx         # Scene 04 — Case study spreads; picture, title and CTA open the case-study page (#projects)
        ├── ProjectVisual.tsx         # Project picture (CMS cover or generative stage), shared by the card and the case-study hero
        ├── ProjectLink.tsx           # ProjectLink (card → page) and ProjectBackLink ("Back to Selected Works" → card)
        └── ContactScene.tsx          # Scene 05 — Contact CTA, copy-email & footer colophon (#contact)
```

---

## 4. How Payload CMS Manages Content
- **Admin Group**: All portfolio schemas appear under the **`Portfolio`** group at `/admin`:
  - **Globals**: `site-settings` (General Settings), `about` (About Section), `contact` (Contact Section).
  - **Collections**: `projects` (drafts/publish enabled via `_status`, ordered by `order`), `skills` (`frontend` | `backend` | `database` | `architecture`, ordered by `order`), `experience`, and `education`.
- **Data Flow & Caching**:
  - `src/lib/portfolio/queries.ts` queries Payload on the server using the Local API (`getPayload({ config })`) and maps raw Payload docs into clean `PortfolioData` objects.
  - Published reads are cached via `unstable_cache` with cache tag `'portfolio-data'`. When Next.js `draftMode()` is enabled, queries bypass the cache with `draft: true` and mount `<LivePreviewListener />`.
  - Editing or deleting any portfolio global/collection triggers `src/hooks/revalidatePortfolio.ts`, invalidating `'portfolio-data'`, `'/'`, and `'/projects/[slug]'` immediately without rebuilding.
  - If the database is completely unseeded, `queries.ts` falls back gracefully to `defaultPortfolioData` (`src/lib/portfolio/defaults.ts`).

---

## 5. How the Three.js 3D Particle System Works
1. **Zero-Re-Render State (`experienceStore.ts`)**: Continuous values (`scrollProgress`, `transitionWindows`, `sectionOpacityScale`, `pointerX/Y`, `scrollVelocity`) live on a mutable singleton (`experienceController.state`) read directly inside R3F's `useFrame` loop so scrolling and mouse movement cause zero React re-renders. `useSyncExternalStore` is used only when `activeScene`, `motionPaused`, or `reducedMotion` changes.
2. **Adaptive Particle Budget (`ParticleCanvas.tsx`)**: Renders `185×120` (`22,200`) particles on desktop, `160×85` (`13,600`) on mid-tier screens/laptops, and `96×64` (`6,144`) on mobile (`<768px`, `maxDpr: 1.5`). Falls back to a radial CSS aura if WebGL is unavailable. The canvas uses `frameloop="never"` and is advanced from `gsap.ticker` right after Lenis (Lenis registers with priority), so particles and DOM scroll update in the same frame.
3. **Static GPU Formations, No Buffer Swaps (`DigitalMatterPoints.tsx` + `shaders/`)**:
   - All five formations are uploaded once as `aF0..aF4` (`vec4`: xyz + `role + kind*2`). Changing scenes only changes the `uFrom` / `uTo` int uniforms, so there are no per-segment buffer uploads or hitches.
   - Point kinds: `World`, `Rigid` (moved by the formation's per-frame matrix `uMatFrom`/`uMatTo`: responsive anchor + scale + rotation from time, scroll and pointer), `Wave` (animated floor), `RigidAccent` (violet) and `Halftone` (rigid disc dots sized by tone via `uDotSize`). `role = 0` means the particle is unused in that formation and fades out/in in place.
   - Particle→point assignment (`formations/index.ts`) uses nested visibility priority + screen-space column/row ordering, so neighbouring particles stay neighbours across every formation and morphs flow coherently instead of criss-crossing.
   - The hero intro (`uIntro`, 3.4s linear clock started on the canvas' first rendered frame) draws the monogram strokes in order (`aIntroParam` = arc length: Z first, then the M) while the floor rises; a specular glint periodically sweeps across the logo.
4. **Scroll Choreography (`SmoothScrollProvider.tsx` & `ScrollChoreographer.tsx`)**:
   - Lenis runs with `autoRaf: false` on `gsap.ticker` (`lerp: 0.085`), bypassing `<dialog>` / `[data-lenis-prevent]` elements and yielding to native scroll when `prefers-reduced-motion: reduce` or `motionPaused` is active.
   - **Scroll lock** (`experienceController.lockScroll/unlockScroll`, named holders with safety timeouts): blocks wheel, touch and scroll keys (capture phase, ahead of Lenis; the scrollbar stays, so no layout shift). On the home page it is held from the first paint (inline `<head>` script) until the particle engine renders the formation for the current section, and, when opening on the hero, until the "ZM" intro has assembled (`HERO_FORMED_INTRO`); also held during project page transitions.
   - `ScrollChoreographer` measures the real section offsets (on refresh, resize and `#main-content` ResizeObserver) into `transitionWindows`: each morph runs while the next section's top travels from the bottom of the viewport to ~22% from the top, so each shape is fully formed while its section is read. The frame loop maps `window.scrollY` onto a continuous timeline `[0..4]`; the outgoing shape drifts up with the page while the next rises into place, and rigid shapes also rotate with scroll.
   - A scrubbed `ScrollTrigger` on `#expertise` attenuates `sectionOpacityScale` (`uOpacity`) to `0.42` via a cosine bell while inside that section.

---

## 6. Main Pages, Sections & Reusable UI
- **`/` (`src/app/(frontend)/page.tsx`)**: Renders `<DigitalMatterExperience />` containing:
  - `NavigationBar`: "ZM" ligature monogram (or CMS logo), scene-synced nav links (`Home`, `About`, `Expertise`, `Projects`, `Contact`), `Let's Talk` CTA, and native `<dialog closedby="any">` mobile drawer.
  - `ViewportHUD`: Desktop left telemetry rail (`01–05`), bottom availability badge, social icon buttons, and WCAG 2.2.2 **Pause/Play particle motion** toggle.
  - **Scene 01 (`HeroScene`)**: Orbital hairline arc, `"Turning Ideas Into Digital Reality"` headline, CTAs, and the 3D particle "ZM" ligature monogram over a wave floor. Desktop (`lg+`): two columns — copy left-aligned in the 1380px container, monogram + orbit ring centred in the right column (`HERO_STAGE_CENTER` = 73.5% of the container, shared by `HeroScene` and `DigitalMatterPoints`). Below `lg`: stacked, copy on top and monogram underneath. An "Assembling digital matter" loader with a 0–100 counter (`--dm-load`: CSS-only until hydration, then driven by the engine's `engineStage`; 100 only after its first frame) sits on the monogram's stage from the first paint, then fades as the intro starts; the HUD's "Scroll to explore" cue appears only once the scroll lock is released.
  - **Scene 02 (`AboutScene`)**: Left column narrative, Coordinates/Discipline strip, approach pillars, and CMS Experience/Education ledgers; right column open negative space framing the flat 2D halftone dot portrait (static, never rotates; dimmed on single-column layouts). The CMS `about.profileImage` is kept in data but intentionally not rendered here, so it doesn't cover the portrait.
  - **Scene 03 (`ExpertiseScene`)**: Dimmed DNA double helix (twists with scroll) behind typographic domain rows (`React`, `Next.js`, `TypeScript`, `JavaScript`, `Node.js`, `Express`, `Java`, `Spring Boot`, `PostgreSQL`, `MongoDB`) without skill cards or progress bars.
  - **Scene 04 (`ProjectsScene`)**: Alternating editorial spreads (`EventHive`, `Dev Blog`, `Promptobia`). Renders CMS `coverImage` via Payload `<Media />`, or a generative SVG wireframe stage when no image is uploaded yet. Clicking a project's picture, title or `"Inspect Case Study"` opens `/projects/[slug]` with a shared-image transition (`transitions/projectTransition.ts`): a fixed copy of the card's picture holds while the page fades to black and the route changes, then glides into the case-study page's hero (same `ProjectVisual`, 16:10) as the new page fades in. `<html data-project-transition>` hides the real card/hero meanwhile. "Back to Selected Works" runs it in reverse: the home page is scrolled so the card sits where it was when the visitor left (centred after a direct visit), and the hero flies back into the card once the particle engine is ready. Plain navigation for new-tab clicks and `prefers-reduced-motion`.
  - **Scene 05 (`ContactScene`)**: Gyroscope portal rings finale, `mailto:` CTA, one-click email copy with `aria-live="polite"` feedback, social links, and footer colophon.
- **`/projects/[slug]` (`src/app/(frontend)/projects/[slug]/page.tsx`)**: Statically generated (`generateStaticParams`) standalone case study view with Live Preview support.

---

## 7. Installation & Commands
The repository currently uses **`npm`** (`package-lock.json` is committed/present). Requires Node `>=22.23.5` (or Node 24) and a running MongoDB instance.

### Environment Variables (`.env`)
```env
DATABASE_URL=mongodb://<user>:<password>@127.0.0.1:27017/portfoliov2?authSource=admin
PAYLOAD_SECRET=<random-secret>
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
CRON_SECRET=<cron-secret>
PREVIEW_SECRET=<preview-secret>
```

### Common Commands
```bash
npm install                 # Install dependencies
npm run seed                # Seed MongoDB with starter portfolio globals, skills & projects
npm run dev                 # Start Next.js + Payload dev server on http://localhost:3000
npm run generate:types      # Regenerate src/payload-types.ts after schema edits
npm run generate:importmap  # Regenerate Payload Admin import map after custom admin component edits
npm run lint                # Run ESLint 9 flat config checks
npm run build               # Production Next.js build + sitemap generation
npm run test:int            # Run Vitest Payload Local API integration tests
npm run test:e2e            # Run Playwright Chromium E2E suite
```

---

## 8. Current Status & Remaining Work

### Completed & Verified
- Full 5-scene **DIGITAL MATTER** frontend, design system (`globals.css`), responsive mobile/desktop chrome, and Lenis + GSAP scroll choreography.
- Custom GLSL 3D particle morphing engine with 5 static GPU formations (3D "ZM" monogram, halftone portrait, DNA helix, horizon, portal), section-measured scroll sync, continuous depth/bokeh math, and section-based opacity attenuation in `#expertise`.
- Payload CMS collections (`Projects`, `Skills`, `Experience`, `Education`) and globals (`SiteSettings`, `About`, `Contact`), generated TypeScript types, tag-based cache revalidation hooks, and MongoDB seeded with starter data.
- Passing `tsc --noEmit`, `npm run lint` (0 errors), `npm run test:int` (3/3 passing), `npm run build`, and Playwright E2E tests.

### Unfinished / Next Steps for Production
1. **Real Portfolio Assets & Copy in CMS (`/admin`)**: Create the initial admin user at `/admin`, replace placeholder contact/social URLs (`contact@mohamedzoraa.dev`, demo Vercel/GitHub URLs), flesh out real career/education entries, and upload actual project screenshots/galleries for `EventHive`, `Dev Blog`, and `Promptobia` (currently using the built-in generative SVG stages because `coverImage` is `null`).
2. **Production Adapters (Deployment)**: Configure a cloud storage plugin (e.g., S3/Uploadthing/Vercel Blob) for `Media` if deploying to serverless hosting (currently writes to local `public/media`), and optionally configure an email adapter in `src/payload.config.ts`.
3. **Template Cleanup & Git Commit**: Decide whether to keep or remove unused Payload Website Template leftovers (`Pages`, `Posts`, `Categories`, `Header`, `Footer`, `/posts`, `/search`, `/[slug]`), and commit the newly added portfolio files to Git.

