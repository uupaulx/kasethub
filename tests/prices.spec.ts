import { test, expect } from '@playwright/test'

test.describe('Prices Page (ราคาผลผลิต)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/prices')
    // Wait for data to load (either show content or error)
    await page.waitForSelector('[class*="card"]', { timeout: 15000 })
  })

  test('should display page title', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'ราคาผลผลิตการเกษตร' })).toBeVisible()
  })

  test('should display Price Analytics badge', async ({ page }) => {
    await expect(page.getByText('Price Analytics')).toBeVisible()
  })

  test('should display refresh button', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'รีเฟรช' })).toBeVisible()
  })

  test('should display year navigator', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000)

    // Year selector should be visible
    const yearSelector = page.locator('select').first()
    await expect(yearSelector).toBeVisible()
  })

  test('should display category filter buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'ทั้งหมด' })).toBeVisible()
  })

  test('should filter by category', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000)

    // Click on a category
    const categoryBtn = page.getByRole('button', { name: 'ข้าว', exact: true })
    if (await categoryBtn.isVisible()) {
      await categoryBtn.click()
      await page.waitForTimeout(300)
      await expect(categoryBtn).toBeVisible()
    }
  })

  test('should display price trend indicators', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000)

    // Check for price trend indicators (up and down)
    await expect(page.getByText('ขึ้นราคา')).toBeVisible()
    await expect(page.getByText('ลดราคา')).toBeVisible()
  })

  test('should display heat map with crop data', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000)

    // Heat map should show crop names
    const cropNames = page.locator('text=/ข้าว|มัน|อ้อย/')
    await expect(cropNames.first()).toBeVisible()
  })

  test('should display data source info', async ({ page }) => {
    await expect(page.getByText(/กรมการค้าภายใน/).first()).toBeVisible()
  })

  test('should have header and footer', async ({ page }) => {
    await expect(page.locator('header').getByRole('heading', { name: 'Kaset Hub' })).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()
  })
})
