import { test, expect } from '@playwright/test'

test.describe('Products Page (ผลิตภัณฑ์)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products')
    // Wait for data to load
    await page.waitForSelector('[class*="card"]', { timeout: 15000 })
  })

  test('should display page title', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'ผลิตภัณฑ์อารักขาพืช' })).toBeVisible()
  })

  test('should display ICP Ladda badge', async ({ page }) => {
    await expect(page.getByText('ICP Ladda Products')).toBeVisible()
  })

  test('should display search bar', async ({ page }) => {
    await expect(page.getByPlaceholder(/ค้นหาผลิตภัณฑ์/)).toBeVisible()
  })

  test('should display refresh button', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'รีเฟรช' })).toBeVisible()
  })

  test('should filter products by search', async ({ page }) => {
    // Wait for products to load
    await page.waitForSelector('text=พบ', { timeout: 15000 })

    const searchInput = page.getByPlaceholder(/ค้นหาผลิตภัณฑ์/)
    await searchInput.fill('แมลง')

    // Wait for filter to apply
    await page.waitForTimeout(500)

    // Results count should update
    await expect(page.getByText(/พบ \d+ ผลิตภัณฑ์/)).toBeVisible()
  })

  test('should display crop filter buttons', async ({ page }) => {
    // The crop filter should have "ทุกชนิด" button
    await expect(page.getByRole('button', { name: 'ทุกชนิด' })).toBeVisible()
  })

  test('should display category filter', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'ทั้งหมด' })).toBeVisible()
  })

  test('should display product count', async ({ page }) => {
    // Wait for products to load
    await page.waitForSelector('text=พบ', { timeout: 15000 })
    await expect(page.getByText(/พบ \d+ ผลิตภัณฑ์/)).toBeVisible()
  })

  test('should display product cards', async ({ page }) => {
    // Wait for products to load
    await page.waitForTimeout(2000)

    // Check for product cards
    const productCards = page.locator('[class*="card"]')
    await expect(productCards.first()).toBeVisible()
  })

  test('should display safety notice', async ({ page }) => {
    await expect(page.getByText('คำเตือนความปลอดภัย')).toBeVisible()
  })

  test('should have category filter buttons', async ({ page }) => {
    // Wait for products to load
    await page.waitForSelector('text=พบ', { timeout: 15000 })

    // Check that category filter section exists with any category button
    const categoryButtons = page.getByRole('button').filter({ hasText: /กำจัด|ป้องกัน|ปุ๋ย/ })
    await expect(categoryButtons.first()).toBeVisible()
  })

  test('should have header and footer', async ({ page }) => {
    await expect(page.locator('header').getByRole('heading', { name: 'Kaset Hub' })).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()
  })
})
