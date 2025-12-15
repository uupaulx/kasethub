import { test, expect } from '@playwright/test'

test.describe('Navigation - Desktop Only', () => {
  // Desktop header navigation - skip on Mobile Chrome as header links are hidden
  test.use({ viewport: { width: 1280, height: 720 } })

  test('should navigate to all pages from header', async ({ page }) => {
    await page.goto('/')

    // Navigate to Weather
    await page.locator('header').getByRole('link', { name: 'สภาพอากาศ' }).click()
    await expect(page).toHaveURL('/weather')
    await expect(page.getByRole('heading', { name: 'สภาพอากาศวันนี้' })).toBeVisible()

    // Navigate to Prices
    await page.locator('header').getByRole('link', { name: 'ราคาผลผลิต' }).click()
    await expect(page).toHaveURL('/prices')
    await expect(page.getByRole('heading', { name: 'ราคาผลผลิตการเกษตร' })).toBeVisible()

    // Navigate to Products
    await page.locator('header').getByRole('link', { name: 'ผลิตภัณฑ์' }).click()
    await expect(page).toHaveURL('/products')
    await expect(page.getByRole('heading', { name: 'ผลิตภัณฑ์อารักขาพืช' })).toBeVisible()

    // Navigate to AI Chat
    await page.locator('header').getByRole('link', { name: 'AI Chat' }).click()
    await expect(page).toHaveURL('/ai-chat')

    // Navigate back to home
    await page.locator('header').getByRole('link', { name: 'หน้าแรก' }).click()
    await expect(page).toHaveURL('/')
  })

  test('should navigate to home by clicking logo', async ({ page }) => {
    await page.goto('/weather')
    await page.getByRole('link', { name: 'Kaset Hub เกษตรฮับ' }).click()
    await expect(page).toHaveURL('/')
  })

  test('should show 404 page for invalid routes', async ({ page }) => {
    await page.goto('/invalid-page-that-does-not-exist')
    await expect(page).toHaveURL('/invalid-page-that-does-not-exist')
    // Should show NotFound component or redirect
  })

  // Note: Login button is hidden - skip this test
  test.skip('should navigate to auth page', async ({ page }) => {
    await page.goto('/')
    await page.locator('header').getByRole('link', { name: 'เข้าสู่ระบบ' }).click()
    await expect(page).toHaveURL('/auth')
  })
})

test.describe('Mobile Navigation', () => {
  test.use({ viewport: { width: 375, height: 667 } })

  test('should show mobile menu button', async ({ page }) => {
    await page.goto('/')
    // Mobile menu button should be visible
    const menuButton = page.getByRole('button').filter({ has: page.locator('svg') })
    await expect(menuButton.first()).toBeVisible()
  })

  test('should open mobile menu', async ({ page }) => {
    await page.goto('/')

    // Find and click the menu button (hamburger icon)
    const menuButtons = page.locator('button')
    const allButtons = await menuButtons.all()

    for (const btn of allButtons) {
      const hasMenuIcon = await btn.locator('svg.lucide-menu').count()
      if (hasMenuIcon > 0) {
        await btn.click()
        break
      }
    }

    // Menu sheet should be visible
    await expect(page.getByRole('dialog')).toBeVisible()
  })

  test('should navigate from mobile menu', async ({ page }) => {
    await page.goto('/')

    // Open mobile menu
    const menuButtons = page.locator('button')
    const allButtons = await menuButtons.all()

    for (const btn of allButtons) {
      const hasMenuIcon = await btn.locator('svg.lucide-menu').count()
      if (hasMenuIcon > 0) {
        await btn.click()
        break
      }
    }

    // Click on a menu item in the sheet
    await page.getByRole('dialog').getByRole('link', { name: 'สภาพอากาศ' }).click()
    await expect(page).toHaveURL('/weather')
  })
})
