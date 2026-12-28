import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const widths = [320, 375, 390, 768, 1024, 1440, 1920]

// Fails the test on any error in the browser console, which includes blocked content and hydration mismatches.
const watch = (page: Page) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  return errors
}

test('loads and reports no errors', async ({ page }) => {
  const errors = watch(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('I build it.')
  await expect(page.locator('.stage img')).toBeVisible()
  await expect(page.locator('details.console')).toBeAttached()
  expect(errors).toEqual([])
})

test('every project can be read without JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  await page.goto('/')
  await expect(page.locator('#all-projects .area > ul > li').last()).toBeVisible()
  expect(await page.locator('#all-projects .area > ul > li').count()).toBeGreaterThan(40)
})

test('the menu, project areas and project details work', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation').first().getByRole('link', { name: 'Research' }).click()
  await expect(page.locator('#research h2').first()).toBeInViewport({ timeout: 20_000 }) // A long smooth scroll, slow without a graphics chip.
  const area = page.getByRole('group', { name: 'Project areas' }).getByRole('button', { name: /Cybersecurity/ })
  await area.click()
  await expect(area).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#all-projects .area:visible')).toHaveCount(1)
  const first = page.locator('#all-projects .wall:visible > li').first()
  await first.locator('summary').click()
  await expect(first.locator('.facts')).toBeVisible()
})

test('the page works when GitHub data and 3D both fail', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await page.route('**/github.json', (r) => r.abort())
  await page.goto('/')
  await expect(page.locator('.stage img')).toBeVisible()
  await expect(page.locator('#github').getByRole('link').first()).toBeVisible()
  await expect(page.locator('#contact').getByRole('link', { name: 'Email me' })).toBeVisible()
})

// Slow without a graphics chip, so these two run in one browser.
test('the hero starts, shows a topic and closes it with the keyboard @chromium', async ({ page }) => {
  const errors = watch(page)
  await page.goto('/')
  await page.mouse.move(300, 300)
  await expect(page.locator('.stage')).toHaveAttribute('data-live', 'true', { timeout: 45_000 })
  for (const topic of await page.getByRole('group', { name: 'What I work on' }).getByRole('button').all()) {
    await topic.press('Enter')
    await expect(topic).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.note a')).toBeVisible()
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('.note')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'CLOUD & DISTRIBUTED SYSTEMS' })).toBeFocused()
  expect(errors).toEqual([])
})

test('the brain opens, names its parts and closes again @chromium', async ({ page }) => {
  await page.goto('/')
  const brain = page.locator('.m-brain'), canvas = brain.locator('canvas')
  await brain.scrollIntoViewIfNeeded()
  await expect(canvas).toHaveAttribute('data-phase', 'idle', { timeout: 60_000 })
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  await brain.getByRole('button', { name: 'Look inside' }).click()
  await expect(canvas).toHaveAttribute('data-phase', 'inspecting', { timeout: 60_000 })
  for (const part of await brain.getByRole('group', { name: 'Parts' }).getByRole('button').all()) await part.click()
  await brain.getByRole('button', { name: 'Close and reset' }).click()
  await expect(canvas).toHaveAttribute('data-phase', 'idle', { timeout: 60_000 })
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height)
})

for (const width of widths)
  test(`fits and looks the same at ${width} pixels @chromium`, async ({ browser }) => {
    // Without the 3D room the still picture stays, so two runs can be compared.
    const page = await browser.newPage({ viewport: { width, height: width < 700 ? 800 : 900 }, reducedMotion: 'reduce' })
    await page.route(/\/room-[^/]+\.js$/, (r) => r.abort())
    await page.goto('/')
    await expect(page.locator('.stage img')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await expect(page).toHaveScreenshot(`top-${width}.png`)
    await page.locator('#contact').scrollIntoViewIfNeeded()
    await page.close()
  })

for (const width of [390, 1440])
  test(`passes the automatic accessibility rules at ${width} pixels`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    for (const path of ['/', '/work/xtreme/', '/notes/leaky-heart-disease-score/']) {
      const errors = watch(page)
      await page.goto(path)
      // Open every fold, so its text is checked too.
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true }))
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map((v) => `${path} ${v.id}: ${v.nodes[0].target}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      expect(errors).toEqual([])
    }
  })

test('links to other sites open in a new tab', async ({ page }) => {
  for (const path of ['/', '/work/clausewright/']) {
    await page.goto(path)
    const links = page.locator('a[href^="http"]')
    await expect(links.first()).toBeAttached()
    expect(await links.evaluateAll((all) => all.filter((a) => a.getAttribute('target') !== '_blank' || a.getAttribute('rel') !== 'noopener noreferrer').map((a) => a.outerHTML))).toEqual([])
  }
})
