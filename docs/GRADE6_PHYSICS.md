# Grade 6 Physics (6-sinf) — implementation report

Status: first version in PR 8 (branch `pr6`); the textbook changes below are local changes on top of it.

## Textbook verification

Checked on 2026-11-28 against the textbook used in schools: N. Sh. Turdiyev, *Fizika 6*, 3rd revised edition, Toshkent 2017
(notes: `docs/GRADE6_TEXTBOOK_NOTES.md`).

- Every topic in `src/data/grade6.ts` has its textbook topic number (`lesson`, "15-mavzu") and a status:
  `officialLab` for the book's 8 laboratory works, `officialDemo` for Archimedes' force (a demonstration in topic 27),
  `textbookTopic` for the other topics. Three topics from the book were added: molecule size (9), communicating vessels (25),
  concave and convex mirrors (52). The catalogue now has 55 topics.
- The Grade 6 tab shows "Checked against the textbook", and each card and experiment page shows the topic number and status.
- Experiments changed to follow the book's lab works:
  - **Density of a solid (17)**: beam balance with weights; part 1 blocks measured with a ruler (V = l₁·l₂·l₃), part 2 odd shapes
    (scissors, sharpener, …) in the measuring cylinder; density table from the book's Table 1.
  - **Dynamometer (22)**: part 2 friction (a board pulled steadily, loads 0–2 kg) and part 3 the elastic force of a rubber band
    (also folded in two).
  - **Thermometer (42)**: the lab work's steps: air t₀, 100 mL cold water t₁, 100 mL hot water t₂, the two mixed t₃.
- New experiment **Splitting light with a prism (56)** at `/physics/prism-spectrum`: projector, slit, prisms of three base widths
  and three glasses, screen distance, colour filters, Newton's second prism.

### Section A (Structure of matter) complete — 2026-11-28

Every topic of chapter I now has an experiment, in textbook order (all marked `officialDemo`, lab works `officialLab`):

| Topic | Experiment | URL |
|---|---|---|
| 9 | Molecules and their size: oil drop on water, d = V / S | `/physics/molecule-size` |
| 10 | Moving molecules: heated ball and ring, particle view | `/physics/molecular-motion` |
| 10 | Brownian motion: grains in water under a microscope (Einstein–Stokes) | `/physics/brownian-motion` |
| 11 | Diffusion in air, water and metal side by side, time-lapse | `/physics/diffusion-media` |
| 12 | Solids, liquids and gases: ice/water/steam particles; squeezing a closed syringe | `/physics/states-of-matter` |
| 13, 15, 17 | Diffusion in liquids, beam balance, density (lab works) | existing |

Engines: `src/engines/grade6/{moleculeSize,ballRing,brownian,diffusionMedia,statesOfMatter}.ts`, tests in `matter.test.ts`.

### Section B (Mechanical phenomena) complete — 2026-11-28

Every topic of chapter II now has an experiment, in textbook order (marked `officialDemo`; the dynamometer is `officialLab`):

| Topic | Experiment | URL |
|---|---|---|
| 18 | Mechanical motion and path: a point on a rolling wheel, two reference bodies | `/physics/trajectory` |
| 19 | Distance, time and speed: car and stopwatch | `/physics/distance-time-speed` |
| 20 | Uniform and non-uniform motion, average speed | `/physics/uniform-motion` |
| 23 | Pressure and area: brick on snow, sand, board | `/physics/pressure-area` |
| 24 | Pascal's ball and the hydraulic press | `/physics/pascal-law` |
| 25 | Pressure in liquids: depth, jets from holes | `/physics/liquid-pressure` |
| 25 | Communicating vessels, one and two liquids | `/physics/communicating-vessels` |
| 26 | Atmospheric pressure: Torricelli, altitude | `/physics/atmospheric-pressure` |
| 28 | Mechanical work: push, carry, hold | `/physics/mechanical-work` |
| 29 | Potential and kinetic energy: falling block and nail | `/physics/potential-kinetic-energy` |
| 29 | Power: motor lifting a load | `/physics/mechanical-power` |
| 22, 27 | Dynamometer (lab work), Archimedes' force | existing |

The 11 new pages share one layout, `experiments/grade6/shared/LabKit.tsx`. Engines: `src/engines/grade6/{motion,pressure,workEnergy}.ts`, tests in `mechanics.test.ts`. Texts: `src/i18n/locales/grade6/mechanics{Motion,Pressure,Work}.ts`. Quizzes: `src/data/quizzes.grade6mechanics.ts`. They add no new 3D models to `/equipment`.

### Sections C, D and E complete — 2026-11-28

Every topic of chapters III–V now has an experiment (lever and thermometer lab works were already there).

**C. Equilibrium and simple machines**

| Topic | Experiment | URL |
|---|---|---|
| 30 | Centre of mass | `/physics/centre-of-mass` |
| 30 | Kinds of equilibrium, tipping box | `/physics/equilibrium-types` |
| 33 | Fixed and movable pulleys | `/physics/pulleys` |
| 33 | Inclined plane | `/physics/inclined-plane` |
| 34 | Golden rule: lever, ramp, winch | `/physics/golden-rule` |
| 35 | Efficiency of a ramp | `/physics/machine-efficiency` |

**D. Thermal phenomena**

| Topic | Experiment | URL |
|---|---|---|
| 36 | Sources of heat | `/physics/heat-sources` |
| 37 | Thermal expansion, bimetal strip | `/physics/thermal-expansion` |
| 38 | Conduction: matches on rods | `/physics/heat-conduction` |
| 38 | Convection | `/physics/convection` |
| 39 | Radiation | `/physics/heat-radiation` |

**E. Electrical phenomena**

| Topic | Experiment | URL |
|---|---|---|
| 43 | Charging by rubbing | `/physics/electrification` |
| 43 | Electric charges | `/physics/electric-charges` |
| 44 | Current sources and conductors | `/physics/current-sources` |
| 45 | Simple circuits | `/physics/simple-circuit` |
| 46 | Electricity at home | `/physics/energy-saving` |

Same layout as section B (`shared/LabKit.tsx`). Engines: `src/engines/grade6/{machines,heat,electricity}.ts`, tests in `sectionsCde.test.ts`. Texts: `src/i18n/locales/grade6/section{C,D,E}.ts`. Quizzes: `src/data/quizzes.grade6cde.ts`. Illustrative (not measured) values are named in each page's "Model and assumptions" note.

### Sections F and G complete — 2026-11-28

Every topic in the catalogue (A–G) now has an experiment. Plane mirror and prism (lab works) were already in F.

**F. Light**

| Topic | Experiment | URL |
|---|---|---|
| 47 | Sources of light | `/physics/light-sources` |
| 48 | Straight-line travel: pinhole camera | `/physics/light-straight-line` |
| 48 | Shadows and half-shadows | `/physics/shadows` |
| 49 | Solar and lunar eclipses | `/physics/eclipses` |
| 50 | Reflection, mirror and paper | `/physics/light-reflection` |
| 50 | Refraction, total reflection | `/physics/light-refraction` |
| 52 | Concave and convex mirrors | `/physics/spherical-mirrors` |
| 53 | Lenses | `/physics/lenses` |
| 54 | Rainbow | `/physics/rainbow` |

**G. Sound**

| Topic | Experiment | URL |
|---|---|---|
| 57 | Sources: vibrating ruler | `/physics/sound-sources` |
| 58 | Travel through air, water, iron, vacuum | `/physics/sound-propagation` |
| 59 | Pitch, loudness, timbre | `/physics/sound-pitch-loudness` |
| 60 | Echo and echo sounder | `/physics/echo` |
| 61 | Music, noise, absorption | `/physics/music-noise` |

Engines: `src/engines/grade6/{light,sound}.ts`, tests in `sectionsFg.test.ts`. Texts: `src/i18n/locales/grade6/section{F,G}.ts`. Quizzes: `src/data/quizzes.grade6fg.ts`. Mirrors and lenses share `shared/ImageLab.tsx`. Three sound pages have a Listen button (`shared/Tone.tsx`, Web Audio); what it sounds like has not been checked by ear.

## What was built

- **"6-sinf" tab** on the Physics page (`/physics/grade-6`). It lists 52 topics in sections A–G. Ready experiments are links, the rest are marked "coming later", and related existing experiments are linked "for older students".
- **8 complete experiments**. Each has its own physics engine, 3D scene, 2D fallback, controls, live measurements, two charts, a formula or rule panel, a hypothesis stage, a 3-question quiz, guide and conclusions, a social card, and Presentation Mode. All text is in uz, ru and en.

| Experiment | URL | Physics model |
|---|---|---|
| Diffusion in liquids | `/physics/diffusion-liquids` | Seeded random walk, ⟨r²⟩ = 6Dt; D(T) from Stokes–Einstein with water viscosity (Vogel). Time-lapse. Two beakers, cold and hot. |
| Measuring mass with a balance | `/physics/mass-balance` | Equal-arm beam: torque g[(m₁−m₂)L cosθ − M d sinθ], damped, stops at ±12°. Real weight set from 100 g to 0.1 g. |
| Density of a solid | `/physics/solid-density` | Electronic scale (0.1 g) plus measuring cylinder (1 mL); ρ = m/(V₂−V₁). Reuses `densityMeasurement.ts`. |
| Force with a dynamometer | `/physics/force-dynamometer` | Hooke spring m x″ = mg − kx − cx′; 4 N and 10 N scales; overload stop; Earth and Moon. |
| Archimedes' force | `/physics/archimedes-force` | F = P₁ − P₂ measured, compared with ρgV. Reuses `archimedesPrinciple.ts` with g = 9.8. Floating wood. |
| Lever equilibrium | `/physics/lever-equilibrium` | 8 holes × 5 cm, 1 N loads; tilt from the moment difference; F₁l₁ = F₂l₂. |
| Measuring temperature | `/physics/temperature-thermometer` | Water heating (P/mc) and Newton cooling, boiling at 100 °C; first-order thermometer lag τ; division value; out-of-range warning. |
| Plane mirror reflection | `/physics/plane-mirror-reflection` | r = d − 2(d·n)n; mirror turn δ gives a 2δ turn of the ray; virtual image at equal distance. |

Each experiment's limits are written in its "Model and assumptions" note, for example the diffusion time-lapse and still water.

## Files

**New**
- `src/engines/grade6/` — `common.ts`, `diffusion.ts`, `balance.ts`, `solidDensity.ts`, `dynamometer.ts`, `archimedesForce.ts`, `lever.ts`, `thermometer.ts`, `planeMirror.ts`, `grade6.test.ts` (30 tests)
- `src/experiments/grade6/<experiment>/` — hook, scene, page (8 folders)
- `src/experiments/grade6/shared/` — `Grade6Lesson.tsx` (goals, key terms, equipment with a 3D viewer, conclusion list, hints) and `Stand.tsx`
- `src/components/grade6/Grade6Catalog.tsx`
- `src/components/equipment/models/Grade6Instruments.tsx` — new library models: pan balance, electronic scale, dynamometer, lab lever, measuring cylinder, beaker
- `src/components/equipment/models/parts.tsx` and `ScalePlate.tsx` — shared parts and canvas-drawn scales
- `src/data/grade6.ts`, `src/data/hypotheses.grade6.ts`, `src/data/quizzes.grade6.ts`
- `src/i18n/locales/grade6/{uz,ru,en}.ts`
- `public/og/<8 experiments>.png`

**Modified**
- `src/data/experiments.ts` — new `grade` field and 8 entries
- `src/data/equipment.ts` and its test — 6 new items and the `propertiesOfMatter` category
- `src/components/equipment/models/EquipmentModel.tsx` — parts moved out; `Thermometer` and `PlaneMirror` take props; new cases
- `src/components/equipment/EquipmentThumbnail.tsx` — 6 drawings
- `src/components/lab/ExperimentShell.tsx` — optional `lesson` slot
- `src/pages/SubjectPage.tsx`, `src/App.tsx`, `src/pages/ExperimentRoute.tsx` — Grade 6 tab, route and simulations
- `src/seo/meta.ts` — `/physics/grade-6` meta
- `src/data/hypotheses.ts`, `src/data/quizzes.ts` — register the Grade 6 specs and quizzes
- `src/i18n/locales/{en,uz,ru}.ts` — merge the Grade 6 modules and add the `subject.tabs.grade6` label
- `src/seo/og-manifest.json`

## Equipment reused

Thermometer (diffusion, thermometer), plane mirror (mirror), spring, pulley, calorimeter, glass prism and convex lens (equipment lists).
The new instruments are added to the shared `/equipment` library, which now has 18 items. They are the same models the simulations drive.

## Tests

- `tsc -b`: clean.
- `vitest`: 778 passed, 1 failed. The failure is the known Windows-only `scripts/deploy/headers.test.ts`, not caused by this work. Locale completeness, quiz and hypothesis catalogue checks and the social-card checks pass.
- `eslint`: 0 errors. The warnings are the same `react-hooks/refs` pattern the existing experiments use.
- `vite build`: OK.
- Headless Chrome run of all 8 experiments in uz, ru and en, plus phone width (375 px) and Presentation Mode: no console errors, no horizontal scroll. Scripted student actions gave the expected results: balancing an 18.4 g eraser, lever 2 N·15 cm = 3 N·10 cm, steel 7.85 g/cm³, wood floats, dynamometer overload, boiling, image distance = object distance.

## Remaining

- Get the textbook, verify statuses, chapters and wording, and mark official labs.
- Have a native speaker and a 6th-grade teacher review the Uzbek and Russian texts.
- `/physics/grade-6` is not prerendered or in the sitemap (same as `/physics/lab`). Add it if it should be indexed.
