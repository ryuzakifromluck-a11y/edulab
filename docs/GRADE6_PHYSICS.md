# Grade 6 Physics (6-sinf) — implementation report

Status: local changes only (nothing committed, pushed or merged).

## Textbook verification

The 2026/2027 Uzbekistan Grade 6 Physics textbook was **not available** (not in the repository or the project files).
So nothing has been checked against the textbook:

- every topic in `src/data/grade6.ts` has `textbook: 'unverified'`;
- the Grade 6 tab shows a warning saying so, plus the status legend;
- each experiment page shows the "Not yet checked against the textbook" badge.

When the textbook is available, set each topic's `textbook` to `officialLab`, `officialDemo` or `additional` and fill in `chapter`.
The badges and legend then update by themselves. Also check the topic names against the book's own wording.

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
- The other 44 catalogue topics are planned and not built.
- `/physics/grade-6` is not prerendered or in the sitemap (same as `/physics/lab`). Add it if it should be indexed.
