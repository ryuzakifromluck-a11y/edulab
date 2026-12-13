import type { Locator, Page } from '@playwright/test'
import { expect, test } from './fixtures'
import {
  AVAILABLE_EXPERIMENTS,
  disableWebGL,
  findControlThatChangesReadings,
  openExperiment,
  pauseAndSettle,
  readingsRegion,
  simToolbar,
  t,
  threeCanvas,
  titleOf,
  viewport,
} from './helpers'
import { CONTROL_RECIPES } from './recipes'

/**
 * Counts the distinct colours in a screenshot of an element, decoding the PNG in the page itself
 * (no image library needed). A cleared WebGL canvas is one flat colour; a rendered scene with
 * lighting, shadows and anti-aliasing has many.
 */
async function distinctColours(page: Page, element: Locator): Promise<number> {
  const png = await element.screenshot({ animations: 'disabled' })
  return page.evaluate(async (b64) => {
    const img = new Image()
    img.src = `data:image/png;base64,${b64}`
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    const ctx = c.getContext('2d')!
    ctx.drawImage(img, 0, 0)
    const { data } = ctx.getImageData(0, 0, c.width, c.height)
    const seen = new Set<number>()
    // Quantise to 5 bits per channel so compression noise does not count as a colour.
    for (let i = 0; i < data.length; i += 4) seen.add(((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3))
    return seen.size
  }, png.toString('base64'))
}

/** A cleared canvas has 1 colour; the simplest scene in the catalogue renders hundreds. */
const MIN_SCENE_COLOURS = 24

/** The 2D view is an SVG drawing (or canvas) inside the experiment view with real content. */
async function expect2DDrawing(page: Page) {
  const view = viewport(page)
  await expect(threeCanvas(page)).toHaveCount(0)
  const drawing = view.locator('svg, canvas').first()
  await expect(drawing).toBeVisible()
  const box = await drawing.boundingBox()
  expect(box, '2D drawing has a size').not.toBeNull()
  expect(box!.width).toBeGreaterThan(100)
  expect(box!.height).toBeGreaterThan(100)
  // A real drawing, not an empty <svg>: it has shapes or text in it.
  const shapes = await view.locator('svg :is(path, rect, circle, ellipse, line, polyline, polygon, text)').count()
  const canvases = await view.locator('canvas').count()
  expect(shapes + canvases, '2D view draws something').toBeGreaterThan(3)
}

test('the catalogue lists exactly 34 available experiments', () => {
  // If this fails, an experiment was added or removed: update the count and the report.
  expect(AVAILABLE_EXPERIMENTS).toHaveLength(34)
})

for (const e of AVAILABLE_EXPERIMENTS) {
  test.describe(`${e.subject}/${e.id}`, () => {
    test('opens and renders its 3D scene', async ({ page }) => {
      await openExperiment(page, e)
      expect(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')), 'WebGL is available in the test browser').toBe(true)

      const canvas = threeCanvas(page)
      await expect(canvas).toHaveCount(1)
      await expect(canvas).toBeVisible()
      // 3D mode controls are present (and no "3D not supported" notice).
      await expect(simToolbar(page).getByRole('button', { name: t.lab.resetCamera })).toBeVisible()
      await expect(page.getByText(t.lab.noWebgl)).toHaveCount(0)
      // The scene actually drew geometry, not just its background colour.
      let colours = 0
      await expect
        .poll(async () => (colours = await distinctColours(page, canvas)), { message: '3D canvas shows a rendered scene', timeout: 20_000 })
        .toBeGreaterThan(MIN_SCENE_COLOURS)
      test.info().annotations.push({ type: 'colours', description: String(colours) })

      // Switching to 2D and back works without errors.
      await simToolbar(page).getByRole('button', { name: t.lab.switchTo2d }).click()
      await expect2DDrawing(page)
      await simToolbar(page).getByRole('button', { name: t.lab.switchTo3d }).click()
      await expect(threeCanvas(page)).toBeVisible()
    })

    test('falls back to its 2D view when WebGL is unavailable', async ({ page }) => {
      await disableWebGL(page)
      await openExperiment(page, e)
      await expect(page.getByText(t.lab.noWebgl)).toBeVisible()
      await expect(simToolbar(page).getByRole('button', { name: t.lab.switchTo3d })).toHaveCount(0)
      await expect2DDrawing(page)
      await expect(readingsRegion(page).locator('dd').first()).not.toBeEmpty()
    })

    test('controls update the readings', async ({ page }, testInfo) => {
      await openExperiment(page, e)
      const { paused } = await pauseAndSettle(page)
      const recipe = CONTROL_RECIPES[e.id]
      const attempts = recipe ? await recipe(page) : await findControlThatChangesReadings(page)
      const summary = attempts.map((a) => `${a.readingsChanged ? 'CHANGED' : 'no change'}  ${a.control}`).join('\n')
      await testInfo.attach('controls.txt', { body: `paused first: ${paused}\nrecipe: ${recipe ? 'yes' : 'no (generic)'}\n${summary}`, contentType: 'text/plain' })
      testInfo.annotations.push({ type: 'control', description: attempts.find((a) => a.readingsChanged)?.control ?? 'none' })
      expect(attempts.some((a) => a.readingsChanged), `No control changed the readings of ${titleOf(e)}:\n${summary}`).toBe(true)
    })
  })
}

