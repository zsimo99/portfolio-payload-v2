import { test, expect } from '@playwright/test'

const SCREENSHOT_DIR = process.env.PORTFOLIO_SCREENSHOT_DIR || ''

test.describe('DIGITAL MATTER Portfolio Experience', () => {
  test('renders all 5 scroll-driven scenes, WebGL canvas, case study page, and CMS content', async ({
    page,
  }) => {
    // Full 5-scene journey under SwiftShader (software WebGL) takes ~40s
    test.setTimeout(90_000)

    const pageErrors: string[] = []
    page.on('pageerror', (err) => pageErrors.push(err.message))

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    await expect(page).toHaveTitle(/Mohamed Zoraa/)
    await expect(page.locator('html')).toHaveClass(/lenis/)

    // Wait for the WebGL 3D monogram intro assembly
    await page.waitForTimeout(3500)

    const heading = page.locator('h1').first()
    await expect(heading).toContainText('Turning Ideas')
    await expect(heading).toContainText('Digital Reality')
    await expect(page.getByText('Available for new opportunities')).toBeVisible()

    // Verify WebGL canvas exists and gets sized (slow under software GL in CI/dev mode)
    await expect
      .poll(async () => (await page.locator('canvas').first().boundingBox())?.width ?? 0, {
        timeout: 20000,
      })
      .toBeGreaterThan(800)

    if (SCREENSHOT_DIR) {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/scene_01_hero.png` })
    }

    // Scene 02: About
    await page.locator('#about').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200)
    await expect(
      page.getByRole('heading', { name: /Engineering scalable systems/i }),
    ).toBeVisible()
    if (SCREENSHOT_DIR) {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/scene_02_about.png` })
    }

    // Scene 03: Expertise (all 10 CMS-seeded skills)
    await page.locator('#expertise').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200)
    for (const tech of [
      'React',
      'Next.js',
      'TypeScript',
      'JavaScript',
      'Node.js',
      'Express',
      'Java',
      'Spring Boot',
      'PostgreSQL',
      'MongoDB',
    ]) {
      await expect(page.locator('#expertise').getByText(tech, { exact: true })).toBeVisible()
    }
    await page.locator('#expertise').getByText('React', { exact: true }).hover()
    await page.waitForTimeout(500)
    if (SCREENSHOT_DIR) {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/scene_03_expertise.png` })
    }

    // Scene 04: Selected Projects & shared-image transition to the case-study page
    await page.locator('#projects').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200)
    await expect(page.getByRole('heading', { name: 'EventHive' })).toBeVisible()
    if (SCREENSHOT_DIR) {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/scene_04_projects.png` })
    }
    await page.getByRole('heading', { name: 'Dev Blog' }).scrollIntoViewIfNeeded()
    await expect(page.getByRole('heading', { name: 'Dev Blog' })).toBeVisible()
    await page.getByRole('heading', { name: 'Promptobia' }).scrollIntoViewIfNeeded()
    await expect(page.getByRole('heading', { name: 'Promptobia' })).toBeVisible()
    await page.getByRole('heading', { name: 'EventHive' }).scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)

    await page.getByRole('link', { name: /Inspect EventHive case study/i }).click()
    await expect(page).toHaveURL(/\/projects\/eventhive$/)
    await expect(page.locator('h1')).toHaveText('EventHive')
    // The flying copy hands over to the real hero and is removed
    await expect(page.locator('[data-project-hero="eventhive"]')).toBeVisible()
    await expect(page.locator('html')).not.toHaveAttribute('data-project-transition', /.*/)
    if (SCREENSHOT_DIR) {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/scene_04b_case_study_page.png` })
    }
    // Back link flies the hero back into its card in Selected Works
    await page.getByRole('link', { name: /Back to Selected Works/i }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('html')).not.toHaveAttribute('data-project-transition', /.*/, {
      timeout: 15000,
    })
    await expect(page.locator('#projects [data-project-visual="eventhive"]')).toBeInViewport()

    // Scene 05: Contact
    await page.locator('#contact').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200)
    await expect(
      page.getByRole('heading', { name: /Let's Build Something Extraordinary/i }),
    ).toBeVisible()
    if (SCREENSHOT_DIR) {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/scene_05_contact.png` })
    }

    // Accessible motion pause/play toggle
    const pauseBtn = page.getByRole('button', { name: 'Pause particle motion' })
    await pauseBtn.click()
    await expect(page.getByRole('button', { name: 'Play particle motion' })).toBeVisible()

    // Standalone project route
    await page.goto('/projects/eventhive')
    await expect(page.locator('h1')).toHaveText('EventHive')

    // Mobile responsive layout & drawer
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.waitForTimeout(1500)
    if (SCREENSHOT_DIR) {
      await page.screenshot({ path: `${SCREENSHOT_DIR}/scene_06_mobile_hero.png` })
    }
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await expect(page.locator('#mobile-nav-dialog[open]')).toBeVisible()
    await page.getByRole('button', { name: 'Close navigation menu' }).click()
    await expect(page.locator('#mobile-nav-dialog[open]')).toBeHidden()

    // Payload CMS Admin route
    const adminRes = await page.goto('/admin')
    expect(adminRes?.status()).toBeLessThan(400)

    expect(pageErrors).toEqual([])
  })
})
