import type { Locator, Page } from '@playwright/test'
import { EXPERIMENTS, experimentPath, type Experiment } from '../src/data/experiments'
import en from '../src/i18n/locales/en'
import { expect } from './fixtures'

/** The app's own catalogue is the source of truth: every "available" experiment is tested. */
export const AVAILABLE_EXPERIMENTS: Experiment[] = EXPERIMENTS.filter((e) => e.status === 'available')

/** English UI strings, read from the app's locale so a reworded label does not break selectors. */
export const t = en

export const titleOf = (e: Pick<Experiment, 'id'>) => (en.catalog as Record<string, { title: string }>)[e.id].title

/**
 * Makes WebGL unavailable before any page script runs, the way it is on old phones,
 * school PCs with blocklisted GPUs, or browsers with hardware acceleration turned off.
 * Only the test's browser changes; the app code is untouched.
 */
export async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: any[]) {
      if (/webgl/i.test(type)) return null
      return original.call(this, type as '2d', ...rest)
    } as typeof original
  })
}

/**
 * Opens an experiment page and waits until it is ready to use: the title is shown, the
 * hypothesis prompt (shown on entry for experiments that have one) is skipped, and the
 * measurements are on screen.
 */
export async function openExperiment(page: Page, e: Experiment) {
  await page.goto(experimentPath(e))
  await expect(page.getByRole('heading', { level: 1, name: titleOf(e), exact: true })).toBeVisible()
  if (e.hasHypothesis) {
    const dialog = page.getByRole('dialog', { name: t.hypothesis.title })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: t.hypothesis.skip, exact: true }).click()
    await expect(dialog).toBeHidden()
  } else {
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await expect(readingsRegion(page)).toBeVisible()
  await expect(readingsRegion(page).locator('dd').first()).not.toBeEmpty()
}

export const viewport = (page: Page) => page.getByRole('group', { name: t.lab.viewportLabel })
export const simToolbar = (page: Page) => page.getByRole('toolbar', { name: t.lab.simulationControls })
export const readingsRegion = (page: Page) => page.getByRole('region', { name: t.lab.measurements, exact: true })
export const parametersPanel = (page: Page) =>
  page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: t.lab.parameters, exact: true }) })

/** The three.js canvas inside the experiment view (three.js tags its canvas with data-engine). */
export const threeCanvas = (page: Page) => viewport(page).locator('canvas[data-engine^="three.js"]')

/** Current text of every measurement card, e.g. "Period|2.01|s". */
export async function readReadings(page: Page): Promise<string> {
  return readingsRegion(page)
    .locator('dl > div')
    .evaluateAll((cards) => cards.map((c) => (c as HTMLElement).innerText.replace(/\s+/g, ' ').trim()).join(' | '))
}

/**
 * Pauses the simulation if it is running, then waits until the readings stop changing, so a
 * later change can only come from a control. Polls instead of sleeping for a fixed time.
 */
export async function pauseAndSettle(page: Page): Promise<{ paused: boolean }> {
  const pause = simToolbar(page).getByRole('button', { name: t.lab.pause, exact: true })
  let paused = false
  if (await pause.isVisible()) {
    await pause.click()
    await expect(simToolbar(page).getByRole('button', { name: t.lab.play, exact: true })).toBeVisible()
    paused = true
  }
  let previous = ''
  await expect
    .poll(
      async () => {
        const current = await readReadings(page)
        const stable = current === previous
        previous = current
        return stable
      },
      { message: 'readings never settled', intervals: [300], timeout: 15_000 },
    )
    .toBe(true)
  return { paused }
}

export interface ControlAttempt {
  control: string
  readingsChanged: boolean
}

/**
 * The controls in the Parameters panel, in on-screen order. Keyboard and selectOption are
 * used instead of mouse clicks so the result does not depend on where floating UI sits.
 */
async function listControls(panel: Locator) {
  const handles = panel.locator(
    'input[type="range"]:not([disabled]), select:not([disabled]), [role="radiogroup"], [role="switch"]:not([disabled])',
  )
  return handles.all()
}

async function describe(control: Locator): Promise<string> {
  return control.evaluate((el) => {
    const byId = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent : null
    const name = el.getAttribute('aria-label') || byId || el.tagName.toLowerCase()
    const kind = el.getAttribute('role') || (el as HTMLInputElement).type || el.tagName.toLowerCase()
    return `${kind}: ${name}`.trim()
  })
}

/** Changes one control to a clearly different value. Returns false if it could not be changed. */
async function nudge(control: Locator): Promise<boolean> {
  const kind = await control.evaluate((el) => el.getAttribute('role') || el.tagName.toLowerCase())
  if (kind === 'input') {
    const before = await control.inputValue()
    const atMax = await control.evaluate((el) => {
      const i = el as HTMLInputElement
      return Number(i.value) >= Number(i.max)
    })
    await control.focus()
    await control.press(atMax ? 'Home' : 'End')
    return (await control.inputValue()) !== before
  }
  if (kind === 'select') {
    const before = await control.inputValue()
    const values = await control.locator('option:not([disabled])').evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value))
    const next = values.find((v) => v !== before)
    if (next === undefined) return false
    await control.selectOption(next)
    return (await control.inputValue()) !== before
  }
  if (kind === 'radiogroup') {
    const radios = control.getByRole('radio')
    const count = await radios.count()
    for (let i = 0; i < count; i++) {
      const radio = radios.nth(i)
      if ((await radio.getAttribute('aria-checked')) !== 'true' && (await radio.isEnabled())) {
        await radio.focus()
        await radio.press('Space')
        await expect(radio).toHaveAttribute('aria-checked', 'true')
        return true
      }
    }
    return false
  }
  if (kind === 'switch') {
    const before = await control.getAttribute('aria-checked')
    await control.focus()
    await control.press('Space')
    await expect(control).not.toHaveAttribute('aria-checked', before ?? '')
    return true
  }
  return false
}

/**
 * Tries the panel's controls one by one until one visibly changes the readings.
 * Returns every attempt so the report can show which control moved which experiment.
 */
export async function findControlThatChangesReadings(page: Page): Promise<ControlAttempt[]> {
  const attempts: ControlAttempt[] = []
  for (const control of await listControls(parametersPanel(page))) {
    if (!(await control.isVisible())) continue
    const name = await describe(control)
    const before = await readReadings(page)
    if (!(await nudge(control))) {
      attempts.push({ control: `${name} (could not change)`, readingsChanged: false })
      continue
    }
    const changed = await expect
      .poll(() => readReadings(page), { intervals: [100, 200, 300], timeout: 3_000 })
      .not.toBe(before)
      .then(() => true)
      .catch(() => false)
    attempts.push({ control: name, readingsChanged: changed })
    if (changed) break
  }
  return attempts
}
