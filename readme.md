# Jonathan Shulgach — Research & Making

Research-first portfolio built with Astro, React, and TypeScript. Black backgrounds, cyan lighting, verified project demos, research publications, creative work, and a career timeline.

## Develop

Use Node.js 24 and pnpm 11.25.0:

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm test
pnpm build
pnpm check:links
```

Astro prints the development URL. The production build is in `dist/`. GitHub Actions runs the same checks on pushes and pull requests.

## Hosting

Vercel is the hosting target. Import this repository as an Astro project, using `npm run build` and `dist` as the output directory. Set `SITE_URL` to the public deployment origin for canonical and social links. `vercel.json` configures the news/publication endpoint and daily refresh.

The existing Vercel preview is [jonathan-shulgach-portfolio-preview.vercel.app](https://jonathan-shulgach-portfolio-preview.vercel.app/). `scripts/prepare-preview.mjs` stages a built static site plus its API for the separate preview project. GitHub Pages hosting is not reconfigured by this source migration; its legacy Jekyll files remain as historical content.

## Content and design

- `src/components/AppleHome.astro`: main homepage and shared Apple preview.
- `src/layouts/HomeStudy.astro`, `src/styles/home-studies.css`, `src/styles/portfolio-pages.css`: homepage, Research, and About design.
- `src/layouts/Base.astro`: other pages and the project fieldbook.
- `src/data/profile.ts`: biography, links, and career timeline. Education dates are inherited from the previous site and still need owner review.
- `src/content/projects/`: project descriptions, categories, and repository links.
- `src/data/project-presentation.json`: fieldbook order, guides, roles, and demo selection.
- `public/`: published images, videos, icons, licenses, and CV.

Research and About use the homepage's type scale, generous spacing, and cyan frames. Older career entries expand on demand. The project fieldbook supports touch, keyboard navigation, filtering, and a grid view. Historical homepage alternatives remain under `/preview/` and `/cinematic/`.

## Demo media and attribution

Eight demos are allowlisted in `src/data/demo-provenance.json`. Sources and excerpts are recorded in `public/demos/sources.json`. `src/data/project-provenance.json` records project contributions, shared work, credits, and limitations. The build checks original media hashes, local-render manifests, and project attribution before publishing.

`pnpm media:prepare` regenerates web MP4s and posters using the bundled FFmpeg package. Original inputs are preserved in `assets/demo-sources/` or the historical image directory. Do not introduce unrelated clips or substitute illustrations for application captures. Source figures and render inputs have their own checked audit records.

MyoHand is an offline replay of saved transforms and fitted exoskeleton CAD, with MyoSuite/MuJoCo/shared-hardware credits. Mini-Arm is a kinematic animation of historical registered meshes using the repaired URDF; it is not hardware footage or dynamics validation. ArUco uses synthetic camera input. MAVIS shows actual annotated output on prerecorded input. Grounded Stream's existing clip is historical; current Studio/browser-window recordings remain pending.

Automatic playback is muted, inline, disabled by reduced-motion/data-saving preferences, and paused offscreen or in hidden tabs. Mini-Arm and ArUco loop in the fieldbook; other project clips retain native playback controls. No-JavaScript playback controls and project links remain available.

### Mini-Arm rendering

Install `scripts/miniarm-render-requirements.txt` in an isolated Python environment. `scripts/render-miniarm-cinematic.py` builds the static Blender scene from the Mini-Arm checkout. `scripts/render-miniarm-motion.py` composes URDF transforms for every motion frame, using the periodic trajectory in `scripts/miniarm_motion.py`.

```sh
python scripts/render-miniarm-motion.py --repo ../Mini-Arm --scene assets/demo-sources/miniarm-motion-scene.blend --output tmp/miniarm-motion-final-frames
node scripts/prepare-miniarm-motion.mjs
```

Use `--preview --width 640 --samples 4` for four inspection poses. The manifest pins scene, URDF, helper, trajectory, renderer, and video hashes, plus joint limits, velocity, framing, and loop-closure checks. `.gitattributes` preserves these byte-verified inputs across checkouts.

## News, publications, and metrics

`lib/updates.mjs` checks configured CMU, PyData Pittsburgh, Pittsburgh Startup News, and reviewed archive sources for full-name matches and valid original dates. PubMed matching uses the full author name. `/api/updates/` provides live updates with a six-hour cache and a daily Vercel refresh. Source failures retain the server-rendered snapshot. It does not search the entire web.

```sh
pnpm updates:refresh
pnpm stats
pnpm stats:pypi
```

GitHub totals cover Jshulgach and Neuro-Mechatronics-Interfaces, excluding forks/private repositories and deduplicating repository IDs. Shared organization activity is not sole authorship. PyPI totals come from the saved Pepy snapshot; GitHub release-asset downloads are a separate statistic. See `src/data/github-accounts.json` and the optional settings in `.env.example`.

## Maintenance

[PROJECT_POLISH.md](PROJECT_POLISH.md) tracks current evidence gaps and follow-up work. `pnpm audit:projects` saves a new read-only repository/README audit for review. Archived Jekyll sources in `_pages/`, `_projects/`, and `assets/` are migration references; Astro renders `src/` and `public/`.

The legacy importer overwrites migrated content and should not be rerun over the curated site. Do not commit `.env`, `node_modules`, `dist`, cached tools, raw recordings, or working render frames. Biographical, film, and outreach claims inherited from the personal site are self-reported; repository checks do not independently verify them.
