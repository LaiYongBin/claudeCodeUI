import { test, expect } from '@playwright/test'

test.describe('Application Boot', () => {
  test('should load the application', async ({ page }) => {
    await page.goto('/')
    // Should redirect to login or main app
    await expect(page).toHaveTitle(/Claude Code UI/)
  })

  test('should show login page when not authenticated', async ({ page }) => {
    await page.goto('/')
    // Without auth token, should show login
    await expect(page.locator('[data-testid="login-page"]')).toBeVisible({ timeout: 5000 })
  })
})
