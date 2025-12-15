import { test, expect } from '@playwright/test'

test.describe('Responsive Design - Desktop', () => {
  test.use({ viewport: { width: 1280, height: 720 } })

  test('Index page should display desktop layout', async ({ page }) => {
    await page.goto('/')

    // Desktop nav should be visible
    await expect(page.locator('nav.hidden.lg\\:flex')).toBeVisible()

    // Header should have Kaset Hub logo
    await expect(page.locator('header').getByRole('heading', { name: 'Kaset Hub' })).toBeVisible()
  })

  test('Weather page should load on desktop', async ({ page }) => {
    await page.goto('/weather')

    // Page should render with title
    await expect(page.getByRole('heading', { name: 'สภาพอากาศวันนี้' })).toBeVisible()
    await expect(page.getByText('พยากรณ์อากาศ')).toBeVisible()
  })

  test('Products page should show grid layout', async ({ page }) => {
    await page.goto('/products')

    // Wait for content
    await page.waitForTimeout(2000)

    // Page should have product cards
    const cards = page.locator('[class*="card"]')
    await expect(cards.first()).toBeVisible()
  })

  test('Prices page should load on desktop', async ({ page }) => {
    await page.goto('/prices')

    // Wait for content
    await page.waitForTimeout(2000)

    // Title should be visible
    await expect(page.getByRole('heading', { name: 'ราคาผลผลิตการเกษตร' })).toBeVisible()
  })
})

test.describe('Responsive Design - Tablet', () => {
  test.use({ viewport: { width: 768, height: 1024 } })

  test('Index page should adapt to tablet', async ({ page }) => {
    await page.goto('/')

    // Page should load without errors
    await expect(page.locator('header').getByRole('heading', { name: 'Kaset Hub' })).toBeVisible()
  })

  test('Weather page should adapt to tablet', async ({ page }) => {
    await page.goto('/weather')

    // Page should render with title
    await expect(page.getByRole('heading', { name: 'สภาพอากาศวันนี้' })).toBeVisible()
  })
})

test.describe('Responsive Design - Mobile', () => {
  test.use({ viewport: { width: 375, height: 667 } })

  test('Index page should show mobile layout', async ({ page }) => {
    await page.goto('/')

    // Header should be visible
    await expect(page.locator('header').getByRole('heading', { name: 'Kaset Hub' })).toBeVisible()

    // Desktop nav should be hidden
    await expect(page.locator('nav.hidden.lg\\:flex')).not.toBeVisible()
  })

  test('Hero section should be readable on mobile', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByText('รอบรู้ด้านเกษตร')).toBeVisible()
    await expect(page.getByRole('button', { name: 'เริ่มใช้งาน' })).toBeVisible()
  })

  test('Auth page should be centered on mobile', async ({ page }) => {
    await page.goto('/auth')

    await expect(page.getByLabel('อีเมล')).toBeVisible()
    await expect(page.getByLabel('รหัสผ่าน')).toBeVisible()
    await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ' })).toBeVisible()
  })

  test('Weather page should load on mobile', async ({ page }) => {
    await page.goto('/weather')

    // Page should render with title
    await expect(page.getByRole('heading', { name: 'สภาพอากาศวันนี้' })).toBeVisible()
  })

  test('Prices page should load on mobile', async ({ page }) => {
    await page.goto('/prices')

    // Wait for content
    await page.waitForTimeout(2000)

    await expect(page.getByRole('heading', { name: 'ราคาผลผลิตการเกษตร' })).toBeVisible()
  })

  test('Products page should load on mobile', async ({ page }) => {
    await page.goto('/products')

    // Wait for content
    await page.waitForTimeout(2000)

    await expect(page.getByRole('heading', { name: 'ผลิตภัณฑ์อารักขาพืช' })).toBeVisible()
  })
})
