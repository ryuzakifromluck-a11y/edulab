import { expect, test } from './fixtures'
import { AVAILABLE_EXPERIMENTS, t } from './helpers'

/** Important pages: each must load with its heading and without browser errors. */
const PAGES: { path: string; heading: string }[] = [
  { path: '/', heading: t.home.hero.title },
  { path: '/physics', heading: t.subject.physics.title },
  { path: '/chemistry', heading: t.subject.chemistry.title },
  { path: '/biology', heading: t.subject.biology.title },
  { path: '/chemistry/items', heading: t.subject.chemistry.title },
  { path: '/about', heading: t.about.title },
  { path: '/impact', heading: t.impact.title },
  { path: '/login', heading: t.auth.loginTitle },
  { path: '/signup', heading: t.auth.signupTitle },
  { path: '/teacher/remote', heading: t.remote.teacher.title },
  { path: '/student/remote', heading: t.remote.student.title },
]

for (const { path, heading } of PAGES) {
  test(`page ${path} loads`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status(), 'HTTP status').toBeLessThan(400)
    await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page).toHaveTitle(/\S/)
  })
}

test('home page links to every subject', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('banner')
  for (const subject of ['physics', 'chemistry', 'biology'] as const) {
    await expect(nav.getByRole('link', { name: t.nav[subject], exact: true })).toHaveAttribute('href', `/${subject}`)
  }
})

for (const subject of ['physics', 'chemistry', 'biology'] as const) {
  test(`${subject} page lists a link to each of its experiments`, async ({ page }) => {
    await page.goto(`/${subject}`)
    const panel = page.getByRole('main')
    for (const e of AVAILABLE_EXPERIMENTS.filter((x) => x.subject === subject)) {
      await expect(panel.locator(`a[href="/${subject}/${e.id}"]`).first(), e.id).toBeAttached()
    }
  })
}

test('lab equipment page shows the catalogue and its search filters it', async ({ page }) => {
  await page.goto('/chemistry/items')
  await expect(page.getByRole('tab', { name: t.subject.tabs.items })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('heading', { level: 2, name: t.chemItems.title })).toBeVisible()
  const grid = page.getByRole('list', { name: t.chemItems.gridLabel })
  const items = grid.getByRole('listitem')
  await expect(items.first()).toBeVisible()
  const total = await items.count()
  expect(total, 'catalogue has items').toBeGreaterThan(20)
  const search = page.getByRole('searchbox', { name: t.chemItems.search })
  await search.fill('beaker')
  await expect.poll(() => items.count(), { message: 'search narrows the catalogue' }).toBeLessThan(total)
  await expect(items.first()).toContainText(/beaker/i)
  await search.fill('')
  await expect.poll(() => items.count()).toBe(total)
  // Switching tabs keeps working in both directions.
  await page.getByRole('tab', { name: t.subject.tabs.experiments }).click()
  await expect(page).toHaveURL(/\/chemistry$/)
  await page.getByRole('tab', { name: t.subject.tabs.items }).click()
  await expect(page).toHaveURL(/\/chemistry\/items$/)
  await expect(page.getByRole('heading', { level: 2, name: t.chemItems.title })).toBeVisible()
})

test('account page asks a signed-out visitor to sign in', async ({ page }) => {
  // No backend in these tests: the session check fails, so the visitor counts as signed out.
  await page.goto('/account')
  await expect(page.getByRole('heading', { level: 1, name: t.auth.loginTitle, exact: true })).toBeVisible()
})

test('unknown pages show the not-found page', async ({ page }) => {
  await page.goto('/this-page-does-not-exist')
  await expect(page.getByRole('heading', { level: 1, name: t.notFound.title, exact: true })).toBeVisible()
})

test('unknown experiments show the not-found page', async ({ page }) => {
  await page.goto('/physics/not-a-real-experiment')
  await expect(page.getByRole('heading', { level: 1, name: t.notFound.title, exact: true })).toBeVisible()
})
