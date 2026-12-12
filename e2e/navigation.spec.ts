import type { Page } from '@playwright/test'
import { findExperiment, type Experiment } from '../src/data/experiments'
import { expect, test } from './fixtures'
import { openExperiment, t, threeCanvas, titleOf } from './helpers'

const pendulum = findExperiment('physics', 'pendulum')!
const titration = findExperiment('chemistry', 'titration')!
const pcr = findExperiment('biology', 'pcr')!

/** Marks the current document so a test can tell client-side navigation from a full reload. */
async function markDocument(page: Page) {
  await page.evaluate(() => ((window as unknown as { __e2eDocument: boolean }).__e2eDocument = true))
}
async function expectSameDocument(page: Page) {
  expect(await page.evaluate(() => (window as unknown as { __e2eDocument?: boolean }).__e2eDocument), 'navigated without a full page reload').toBe(true)
}

async function openFromSubjectPage(page: Page, e: Experiment, skipped: Set<string>) {
  await page.getByRole('banner').getByRole('link', { name: t.nav[e.subject], exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`/${e.subject}$`))
  await expect(page.getByRole('heading', { level: 1, name: t.subject[e.subject].title })).toBeVisible()
  await page.getByRole('main').locator(`a[href="/${e.subject}/${e.id}"]`).first().click()
  await expect(page).toHaveURL(new RegExp(`/${e.subject}/${e.id}$`))
  await expect(page.getByRole('heading', { level: 1, name: titleOf(e), exact: true })).toBeVisible()
  // The hypothesis prompt shows on the first visit only; once skipped it stays skipped for the tab.
  if (e.hasHypothesis && !skipped.has(e.id)) {
    skipped.add(e.id)
    const dialog = page.getByRole('dialog', { name: t.hypothesis.title })
    await dialog.getByRole('button', { name: t.hypothesis.skip, exact: true }).click()
    await expect(dialog).toBeHidden()
  }
}

test('home → subject → experiment → breadcrumb back to the subject', async ({ page }) => {
  await page.goto('/')
  await markDocument(page)
  await openFromSubjectPage(page, pendulum, new Set())
  await expect(threeCanvas(page)).toBeVisible()
  await page.getByRole('navigation', { name: t.lab.breadcrumb }).getByRole('link', { name: t.nav.physics, exact: true }).click()
  await expect(page).toHaveURL(/\/physics$/)
  await expect(page.getByRole('heading', { level: 1, name: t.subject.physics.title })).toBeVisible()
  await expectSameDocument(page)
})

test('moving between experiments of different subjects swaps the scene cleanly', async ({ page }) => {
  await openExperiment(page, pendulum)
  await markDocument(page)
  const skipped = new Set([pendulum.id])
  for (const e of [titration, pcr, pendulum]) {
    await openFromSubjectPage(page, e, skipped)
    // Exactly one 3D scene: the previous experiment's canvas was unmounted.
    await expect(threeCanvas(page)).toHaveCount(1)
    await expect(threeCanvas(page)).toBeVisible()
  }
  await expectSameDocument(page)
})

test('browser back and forward move between experiments', async ({ page }) => {
  await openExperiment(page, pendulum)
  await openFromSubjectPage(page, titration, new Set([pendulum.id]))
  await page.goBack() // subject list
  await expect(page).toHaveURL(/\/chemistry$/)
  await page.goBack() // pendulum
  await expect(page.getByRole('heading', { level: 1, name: titleOf(pendulum), exact: true })).toBeVisible()
  await expect(threeCanvas(page)).toHaveCount(1)
  await page.goForward()
  await page.goForward()
  await expect(page.getByRole('heading', { level: 1, name: titleOf(titration), exact: true })).toBeVisible()
  await expect(threeCanvas(page)).toHaveCount(1)
})

test('reloading an experiment URL opens the same experiment', async ({ page }) => {
  await openExperiment(page, titration)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: titleOf(titration), exact: true })).toBeVisible()
})
