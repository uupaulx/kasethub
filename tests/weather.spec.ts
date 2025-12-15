import { test, expect } from '@playwright/test'

test.describe('Weather Page (สภาพอากาศ)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/weather')
  })

  test('should display page title', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'สภาพอากาศวันนี้' })).toBeVisible()
  })

  test('should display location in hero', async ({ page }) => {
    // Location should be shown in the hero section
    await expect(page.getByText('กรุงเทพมหานคร')).toBeVisible()
  })

  test('should have refresh button', async ({ page }) => {
    // Refresh button with icon
    await expect(page.locator('button[title="รีเฟรช"]')).toBeVisible()
  })

  test('should have location detection button', async ({ page }) => {
    await expect(page.locator('button[title="ตรวจจับตำแหน่ง"]')).toBeVisible()
  })

  test('should display forecast info', async ({ page }) => {
    // Should show พยากรณ์อากาศ text
    await expect(page.getByText('พยากรณ์อากาศ')).toBeVisible()
  })

  test('should have header and footer', async ({ page }) => {
    await expect(page.locator('header').getByRole('heading', { name: 'Kaset Hub' })).toBeVisible()
    await expect(page.locator('footer')).toBeVisible()
  })

  test('should display weather data when loaded', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000)

    // Should show temperature or loading indicator
    const hasTemp = await page.locator('text=/°C/').count() > 0
    const hasLoading = await page.locator('.animate-spin').count() > 0
    expect(hasTemp || hasLoading).toBeTruthy()
  })

  test('should display current date', async ({ page }) => {
    // Should show current date in Thai format
    const dateText = await page.locator('text=/พ.ศ.|ค.ศ.|2567|2568|2569/').count()
    expect(dateText).toBeGreaterThan(0)
  })
})
