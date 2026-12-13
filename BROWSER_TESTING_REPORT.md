# EduLab browser testing report (Phase 1, roadmap C3)

**Result: 126 of 126 Playwright tests pass. All 34 experiments open, render their 3D scene, fall back to a working 2D view without WebGL, and update their readings when a control changes. No unexpected browser errors were seen.** The suite was run 3 times in full with no retries: 126/126 each time and 0 flaky tests.

Nothing is committed or pushed. All changes are in the working tree of branch `claude/project-thread-vwre92`, which matches `main` at `06dbe81`. PR 8 was not touched and nothing was deployed.

## 1. What was there before

| Area | Before |
| --- | --- |
| Unit tests | Vitest 5, 67 files, 702 passing (7 skipped, they need PostgreSQL). Picks up `src/**/*.test.ts`, `server/**`, `scripts/**` and root `*.test.ts`. |
| Browser / E2E tests | None. |
| CI | `ci.yml` (every push: lint, typecheck, test, build, then deploy from `main`), `pr.yml` (pull requests: one job, results posted as a comment), `uptime.yml` (hourly smoke test of the live site). |
| Lint | 0 errors, 411 warnings. |
| Roadmap C3 | "Browser smoke test in CI (Playwright): open every experiment in 3D and 2D, nudge a control, assert readings change and no console errors." Priority P0. |

## 2. Where Playwright plugs in

- **Separate folder and runner.** Tests live in `e2e/*.spec.ts`. Vitest's include patterns never match that folder, and Playwright only matches `*.spec.ts`, so the two runners cannot pick up each other's files. The Vitest count is unchanged (702).
- **Tests the production build.** Playwright starts `vite preview` on `dist/`. That way the tests see the same bundles, code splitting and CSP that students get.
- **No app changes.** No test ids, no engine changes, no UI changes. Selectors use the accessible names the app already has (roles, labels, `aria-label`s). The English strings come from `src/i18n/locales/en.ts`, and the experiment list comes from `src/data/experiments.ts`, so a new experiment is tested automatically. A renamed label also doesn't break a selector.
- **Type-checked and linted.** `tsconfig.e2e.json` is a new project reference, so `npm run typecheck` (`tsc -b`) also checks the tests. ESLint already covers `**/*.ts`.

## 3. Files added or changed

| File | What |
| --- | --- |
| `playwright.config.ts` | One Chromium project (1366×900, `en-US`, UTC, light theme). Uses SwiftShader WebGL so local and CI rendering match. Service workers are blocked. Screenshots and traces are kept on failure. Writes HTML and JSON reports. Starts `vite preview`. |
| `e2e/fixtures.ts` | An automatic fixture that fails a test on browser errors (see §5). It also stubs `/api/*`. |
| `e2e/helpers.ts` | Opens an experiment and skips the hypothesis prompt, finds the view, toolbar, readings and parameter panel, simulates "no WebGL", pauses and waits for the readings to settle, and changes controls with the keyboard. |
| `e2e/recipes.ts` | An experiment-specific controls check for DNA extraction (see §4). |
| `e2e/experiments.spec.ts` | Three tests per experiment, plus a check that the catalogue has 34 experiments. |
| `e2e/routes.spec.ts` | The main pages, subject listings, lab equipment page, account redirect and 404 pages. |
| `e2e/navigation.spec.ts` | Navigation inside the app, scene swaps, back/forward and reload. |
| `scripts/e2e-summary.mjs` | Turns the JSON report into the Markdown tables below. In CI it also writes them to the job summary. |
| `.github/workflows/e2e.yml` | **New** reusable workflow that runs the browser tests. |
| `.github/workflows/ci.yml` | Runs `e2e` on pushes to `main` (and by hand). **The production deploy now also waits for `e2e`.** |
| `.github/workflows/pr.yml` | Runs `e2e` on every pull request, as its own check. |
| `package.json`, `package-lock.json` | `@playwright/test` pinned to exactly `1.63.0`. New scripts: `test:e2e`, `test:e2e:report`, `test:e2e:summary`. |
| `tsconfig.json`, `tsconfig.e2e.json` | Type-check the tests. |
| `.gitignore` | `test-results`, `playwright-report`, `blob-report`, `e2e-results`. |

## 4. What each test checks

**For each of the 34 experiments** (the list is read from the catalogue):

1. **Opens and renders its 3D scene.**
   - The page title (h1) appears.
   - The hypothesis prompt appears for experiments that have one, and can be skipped. Experiments without one show no dialog.
   - The readings are shown.
   - WebGL is available, and exactly one three.js canvas (`canvas[data-engine^="three.js"]`) is visible in the view. The 3D-only "Reset camera" button is there, and there's no "3D not supported" notice.
   - **The scene really drew something.** The test takes a screenshot of the canvas, decodes it in the browser and counts its distinct colours. A cleared canvas has 1 colour. The test needs more than 24. The real scenes have 178 (titration) to 1,161 (Diels–Alder).
   - "Switch to 2D view" shows the 2D drawing, and "Switch to 3D view" brings the canvas back.
2. **Falls back to 2D without WebGL.**
   - An init script makes `getContext('webgl'|'webgl2')` return `null` before the app loads. This is like a PC whose GPU is blocklisted. The app code is not touched.
   - The test expects the "3D is not supported" notice, no 3D toggle and no three.js canvas.
   - It expects an SVG or canvas drawing larger than 100×100 px with real shapes in it, and readings on screen.
3. **Controls update the readings.**
   - The test pauses the simulation if it's running. Then it polls until the readings stop changing, so any later change can only come from a control.
   - It goes through the Parameters panel (sliders, selects, segmented buttons, switches) in order. It sets each one to a clearly different value until the readings change.
   - Keyboard input (`End`/`Home`, `Space`) and `selectOption` are used instead of mouse clicks. The result therefore doesn't depend on floating UI (see the tutor button note in §8).
   - The control that changed the readings is recorded in the report.
   - **DNA extraction** needs its own check. Before the buffer is added, every reading is 0 or "—", and any setting change restarts the procedure. The check works like a student would: mash, then add buffer, with the default detergent. Then it sets detergent to 0 and runs it again. "Cells broken open" must differ, and it does: 75 % → 0 %.

**Pages and navigation:**

- These pages load with their h1, `main` and header, and a page title: `/`, `/physics`, `/chemistry`, `/biology`, `/chemistry/items` (lab equipment), `/about`, `/impact`, `/login`, `/signup`, `/teacher/remote`, `/student/remote`.
- Each subject page links to every one of its experiments.
- The lab equipment tab shows the catalogue (more than 20 items). Search narrows the list and clearing it restores the list. Switching between the Experiments and Lab equipment tabs works both ways.
- `/account` sends a signed-out visitor to sign in. Unknown pages and unknown experiments show the not-found page.
- Home → subject → experiment → breadcrumb back to the subject, with no full page reload.
- Pendulum → titration → PCR → pendulum through the menus: there's always exactly one 3D canvas, so the old scene is unmounted.
- Browser back and forward between experiments work, and reloading an experiment URL opens the same experiment.

## 5. Console and error policy

Every test fails if any of these happen:

- An uncaught exception or unhandled rejection (`pageerror`).
- Any `console.error`. This covers React errors and the 3D crash boundary's "3D scene failed, showing 2D fallback".
- The app's own error monitoring tries to send a report to `/api/errors`.
- A same-origin asset fails, answers ≥ 400, or is missing. `vite preview` answers a missing file with `index.html`, so the fixture treats "HTML where a script, style, image or font was expected" as missing.

The list of allowed console errors is **empty**. Warnings are recorded in each failure's `browser-console.txt` attachment but don't fail a test. The warnings seen are three.js's `THREE.Clock` deprecation (roadmap P6), SwiftShader driver notices, and "Service worker registration failed", which is caused by the test blocking service workers.

**The site is tested without a backend.** `/api/analytics/*` and `/api/errors` get `204`. Every other `/api/*` request gets `503 {"error":"server"}`, which is how the app sees an API that can't be reached. The browser's "Failed to load resource" message for those stubbed calls is ignored. Nothing else is.

**The guards were checked against deliberate failures.** In temporary tests that were then removed, a `console.error`, an uncaught exception, a missing JS chunk, a missing image, and "3D expected but WebGL off" each made the test fail as intended.

## 6. Avoiding flaky tests

- There's no `waitForTimeout` anywhere. Every wait is a web-first assertion or `expect.poll`. "Readings settled" is checked with a 300 ms poll interval, not a fixed sleep.
- Pinned versions: `@playwright/test` is exactly 1.63.0 and CI uses the `mcr.microsoft.com/playwright:v1.63.0-noble` image. The workflow fails early if the two versions ever differ. WebGL is always SwiftShader, so a GPU difference can't change the result.
- Fixed viewport, locale, timezone and colour scheme. Service workers are blocked so a cached bundle can't hide a broken one. Each test gets a new browser context.
- CI allows one retry, and Playwright still reports any test that passed only on retry as **flaky** in the summary. Locally there are no retries.
- The suite ran 3 full times locally (4 CPU cores, Playwright's default of 2 workers): 126/126 every time, 0 flaky, about 3.2–3.6 minutes per run.

## 7. Verification results (this working tree)

| Check | Command | Result |
| --- | --- | --- |
| Vitest | `npm test` | ✅ 67 files, **702 passed**, 7 skipped (same as before) |
| TypeScript | `npm run typecheck` | ✅ 0 errors (now also checks `e2e/` and `playwright.config.ts`) |
| Lint | `npm run lint` | ✅ 0 errors, 411 warnings (same as before; the new files add none) |
| Production build | `npm run build` | ✅ built, service worker precache OK |
| Playwright | `npm run test:e2e` | ✅ **126 passed**, 0 failed, 0 flaky (3 full runs) |

### Experiments (34 of 34 pass)

| Experiment | Opens + 3D scene | 2D fallback (no WebGL) | Controls → readings | Control that moved the readings |
| --- | --- | --- | --- | --- |
| `biology/dna-extraction` | ✅ | ✅ | ✅ | range: Detergent in buffer (two lysis runs: "Cells broken open 75 % Releases DNA into the buffer" → "Cells broken open 0 % Releases DNA into the buffer") |
| `biology/gel-electrophoresis` | ✅ | ✅ | ✅ | range: Voltage |
| `biology/pcr` | ✅ | ✅ | ✅ | range: Number of cycles |
| `chemistry/chemical-equilibrium` | ✅ | ✅ | ✅ | range: Temperature |
| `chemistry/diels-alder-reaction` | ✅ | ✅ | ✅ | select-one: Diene |
| `chemistry/dilution` | ✅ | ✅ | ✅ | range: Stock concentration c₁ |
| `chemistry/electrolysis-water` | ✅ | ✅ | ✅ | select-one: Electrolyte |
| `chemistry/exo-endo` | ✅ | ✅ | ✅ | select-one: Solid to dissolve |
| `chemistry/flame-test` | ✅ | ✅ | ✅ | select-one: Salt sample |
| `chemistry/gc-ms-analysis` | ✅ | ✅ | ✅ | range: Helium flow |
| `chemistry/ph-indicators` | ✅ | ✅ | ✅ | select-one: Sample |
| `chemistry/reaction-rate` | ✅ | ✅ | ✅ | range: Sodium thiosulfate concentration |
| `chemistry/sodium-water` | ✅ | ✅ | ✅ | range: Mass of metal |
| `chemistry/solubility` | ✅ | ✅ | ✅ | select-one: Salt |
| `chemistry/synthesis-of-aspirin` | ✅ | ✅ | ✅ | range: Salicylic acid |
| `chemistry/titration` | ✅ | ✅ | ✅ | range: HCl concentration |
| `chemistry/weak-base-strong-acid-titration` | ✅ | ✅ | ✅ | range: NH₃ concentration (flask) |
| `physics/archimedes-principle` | ✅ | ✅ | ✅ | select-one: Object |
| `physics/ballistic-pendulum` | ✅ | ✅ | ✅ | range: Mass of the catcher M |
| `physics/density-measurement` | ✅ | ✅ | ✅ | radiogroup: Sample type |
| `physics/electromagnetic-induction` | ✅ | ✅ | ✅ | range: Magnet movement (in and out per second) |
| `physics/energy-conservation` | ✅ | ✅ | ✅ | range: Release height |
| `physics/heat-transfer` | ✅ | ✅ | ✅ | select-one: Rod 1 |
| `physics/hookes-law` | ✅ | ✅ | ✅ | radiogroup: Spring |
| `physics/joules-experiment` | ✅ | ✅ | ✅ | radiogroup: Method |
| `physics/newtons-laws` | ✅ | ✅ | ✅ | range: Applied force |
| `physics/ohms-law` | ✅ | ✅ | ✅ | range: Battery voltage |
| `physics/pendulum` | ✅ | ✅ | ✅ | range: Pendulum length |
| `physics/projectile-motion` | ✅ | ✅ | ✅ | range: Launch speed |
| `physics/rc-circuit-charging` | ✅ | ✅ | ✅ | range: Resistance R |
| `physics/rc-circuit-discharging` | ✅ | ✅ | ✅ | range: Charging voltage V₀ |
| `physics/refraction-reflection` | ✅ | ✅ | ✅ | range: Angle of incidence |
| `physics/simple-harmonic-motion` | ✅ | ✅ | ✅ | range: Mass |
| `physics/zeeman-effect` | ✅ | ✅ | ✅ | range: Magnetic field B |

### Pages and navigation (24 of 24 pass)

| Test | Result |
| --- | --- |
| the catalogue lists exactly 34 available experiments | ✅ |
| home → subject → experiment → breadcrumb back to the subject | ✅ |
| moving between experiments of different subjects swaps the scene cleanly | ✅ |
| browser back and forward move between experiments | ✅ |
| reloading an experiment URL opens the same experiment | ✅ |
| page / loads | ✅ |
| page /physics loads | ✅ |
| page /chemistry loads | ✅ |
| page /biology loads | ✅ |
| page /chemistry/items loads | ✅ |
| page /about loads | ✅ |
| page /impact loads | ✅ |
| page /login loads | ✅ |
| page /signup loads | ✅ |
| page /teacher/remote loads | ✅ |
| page /student/remote loads | ✅ |
| home page links to every subject | ✅ |
| physics page lists a link to each of its experiments | ✅ |
| chemistry page lists a link to each of its experiments | ✅ |
| biology page lists a link to each of its experiments | ✅ |
| lab equipment page shows the catalogue and its search filters it | ✅ |
| account page asks a signed-out visitor to sign in | ✅ |
| unknown pages show the not-found page | ✅ |
| unknown experiments show the not-found page | ✅ |

## 8. Notes and limitations

- **CI hasn't run yet.** Nothing was pushed, so the new workflow has only been checked statically (`actionlint` and YAML parse) and the suite has only run locally. The first PR will be its first real run. Expect it to take about 5–8 minutes on a 2-core runner.
- **Deploys are now gated on the browser tests.** That's the point of C3: a broken lab shouldn't reach students. If you'd rather not gate deploys yet, remove `e2e` from `deploy.needs` in `ci.yml`.
- **The PR comment doesn't include the browser tests.** The existing `pr.yml` comment table still covers lint, typecheck, test and build only. The browser tests show as their own PR check, with the HTML report, the per-experiment summary, and screenshots and traces of failures attached to the run. Adding a row to the comment would mean restructuring `pr.yml`, so I left it alone.
- **Only Chromium is tested.** Firefox and WebKit can be added later as extra projects in `playwright.config.ts`.
- **Tutor button overlap (roadmap C5).** The controls check uses the keyboard, so the "Ask the tutor" button covering the bottom of the settings panel doesn't affect results. The overlap is still there and isn't tested here. It's a UI fix for C5.
- **Service worker and offline mode** aren't covered, because service workers are blocked on purpose for isolation. A separate test could cover them later.
- **The DNA extraction check is specific to that experiment** (`e2e/recipes.ts`). A future procedure-style lab whose readings only appear mid-run will need a similar small recipe, and the generic check fails clearly until it has one.
- **Local parallelism is capped at 2 workers.** The first Windows run used Playwright's default of 8 browsers at once. Because every browser renders 3D in software, the PC was overloaded, and 29 tests timed out waiting for pages to load. The failures were spread across random experiments and weren't app errors. Run with `--workers=N` to use more on a fast machine.
- **The catalogue count is a guard.** If an experiment is added or removed, the "exactly 34" test fails on purpose. Update the number when that happens.

## 9. How to run locally

```bash
npm ci
npx playwright install chromium   # once; not needed in the Playwright Docker image
npm run build                     # the tests run against dist/
npm run test:e2e                  # whole suite
npx playwright test -g "physics/pendulum"   # one experiment
npm run test:e2e:report           # open the HTML report (screenshots, traces)
npm run test:e2e:summary          # print the Markdown tables above
```
