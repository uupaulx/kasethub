import { test, expect } from '@playwright/test'

test.describe('AI Chat - ลุงเกษม', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ai-chat')
  })

  test('should display ลุงเกษม title and branding', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'ลุงเกษม' })).toBeVisible()
    await expect(page.getByText('นักวิชาการเกษตร 40+ ปี')).toBeVisible()
  })

  test('should display hero section with AI badge', async ({ page }) => {
    await expect(page.getByText('AI ผู้เชี่ยวชาญด้านเกษตร')).toBeVisible()
  })

  test('should display chat interface', async ({ page }) => {
    // Chat input should be visible
    await expect(page.getByPlaceholder('พิมพ์คำถามเกี่ยวกับการเกษตรได้เลยครับ...')).toBeVisible()
    // Send button should be visible
    await expect(page.getByRole('main').locator('button[type="submit"]')).toBeVisible()
  })

  test('should have chat input field', async ({ page }) => {
    await expect(page.getByPlaceholder('พิมพ์คำถามเกี่ยวกับการเกษตรได้เลยครับ...')).toBeVisible()
  })

  test('should have send button', async ({ page }) => {
    // The send button is in the main form area
    await expect(page.getByRole('main').locator('button[type="submit"]')).toBeVisible()
  })

  test('should display welcome message', async ({ page }) => {
    // Welcome message from ลุงเกษม
    await expect(page.getByText(/สวัสดีครับ! ผมลุงเกษม/)).toBeVisible()
  })

  test('should display Gemini credit', async ({ page }) => {
    await expect(page.getByText(/Gemini 2.0 Flash/)).toBeVisible()
  })

  test('should have header and footer', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Kaset Hub/i })).toBeVisible()
    await expect(page.getByText(/สงวนลิขสิทธิ์/)).toBeVisible()
  })

  test('should display knowledge info in hero', async ({ page }) => {
    // Check for text in hero section
    await expect(page.getByText('ข้อมูลที่ลุงเกษมรู้')).toBeVisible()
  })

  test('should display stats in hero', async ({ page }) => {
    // Check for stats numbers using exact match and first() to avoid multiple matches
    await expect(page.getByText('233+', { exact: true }).first()).toBeVisible()
    await expect(page.getByText('77', { exact: true }).first()).toBeVisible()
  })
})
