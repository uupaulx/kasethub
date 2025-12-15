import { test, expect } from '@playwright/test'

test.describe('Auth Page (เข้าสู่ระบบ)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth')
  })

  test('should display login form by default', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Kaset Hub' })).toBeVisible()
    await expect(page.getByText('เข้าสู่ระบบเพื่อใช้งาน')).toBeVisible()
  })

  test('should display email input', async ({ page }) => {
    await expect(page.getByLabel('อีเมล')).toBeVisible()
    await expect(page.getByPlaceholder('your@email.com')).toBeVisible()
  })

  test('should display password input', async ({ page }) => {
    await expect(page.getByLabel('รหัสผ่าน')).toBeVisible()
    await expect(page.getByPlaceholder('••••••••')).toBeVisible()
  })

  test('should display login button', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ' })).toBeVisible()
  })

  test('should toggle to register form', async ({ page }) => {
    await page.getByText('ยังไม่มีบัญชี? สมัครสมาชิก').click()
    await expect(page.getByText('สมัครสมาชิกฟรี')).toBeVisible()
    await expect(page.getByRole('button', { name: 'สมัครสมาชิก' })).toBeVisible()
    await expect(page.getByText('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')).toBeVisible()
  })

  test('should toggle back to login form', async ({ page }) => {
    // Go to register
    await page.getByText('ยังไม่มีบัญชี? สมัครสมาชิก').click()
    // Go back to login
    await page.getByText('มีบัญชีแล้ว? เข้าสู่ระบบ').click()
    await expect(page.getByText('เข้าสู่ระบบเพื่อใช้งาน')).toBeVisible()
  })

  test('should require email field', async ({ page }) => {
    const emailInput = page.getByLabel('อีเมล')
    await expect(emailInput).toHaveAttribute('required')
  })

  test('should require password field', async ({ page }) => {
    const passwordInput = page.getByLabel('รหัสผ่าน')
    await expect(passwordInput).toHaveAttribute('required')
  })

  test('should show password min length on register', async ({ page }) => {
    await page.getByText('ยังไม่มีบัญชี? สมัครสมาชิก').click()
    const passwordInput = page.getByLabel('รหัสผ่าน')
    await expect(passwordInput).toHaveAttribute('minLength', '6')
  })

  test('should display terms notice', async ({ page }) => {
    await expect(page.getByText(/ข้อกำหนดการใช้งาน/)).toBeVisible()
    await expect(page.getByText(/นโยบายความเป็นส่วนตัว/)).toBeVisible()
  })

  test('should allow entering credentials', async ({ page }) => {
    await page.getByLabel('อีเมล').fill('test@example.com')
    await page.getByLabel('รหัสผ่าน').fill('password123')

    await expect(page.getByLabel('อีเมล')).toHaveValue('test@example.com')
    await expect(page.getByLabel('รหัสผ่าน')).toHaveValue('password123')
  })
})
