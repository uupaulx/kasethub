import { test, expect } from '@playwright/test'

test.describe('Index Page (หน้าแรก)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display header with logo', async ({ page }) => {
    // Logo and brand name (visible on all devices)
    await expect(page.locator('header').getByRole('heading', { name: 'Kaset Hub' })).toBeVisible()
    await expect(page.locator('header').getByText('เกษตรฮับ')).toBeVisible()
  })

  test('should display hero section with correct content', async ({ page }) => {
    await expect(page.getByText('แพลตฟอร์มเกษตรครบวงจร')).toBeVisible()
    await expect(page.getByText('รอบรู้ด้านเกษตร')).toBeVisible()
    await expect(page.getByText('อยู่ในมือคุณ')).toBeVisible()
    await expect(page.getByRole('button', { name: 'เริ่มใช้งาน' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'AI ผู้ช่วยเกษตร' })).toBeVisible()
  })

  test('should display live weather card in hero', async ({ page }) => {
    // Weather card should be visible
    const weatherCard = page.locator('.backdrop-blur-md').first()
    await expect(weatherCard).toBeVisible()
  })

  test('should display features section', async ({ page }) => {
    // Features should be present
    const featuresSection = page.locator('section').filter({ hasText: /สภาพอากาศ|ราคาผลผลิต/i })
    await expect(featuresSection.first()).toBeVisible()
  })

  test('should display footer', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible()
  })

  // Note: Login button is currently hidden in Header - skip this test
  test.skip('should have login button in header', async ({ page }) => {
    await expect(page.locator('header').getByRole('link', { name: 'เข้าสู่ระบบ' })).toBeVisible()
  })

  // Note: Login button is hidden - skip this test
  test.skip('should navigate to auth page when clicking login', async ({ page }) => {
    await page.locator('header').getByRole('link', { name: 'เข้าสู่ระบบ' }).click()
    await expect(page).toHaveURL('/auth')
  })
})
