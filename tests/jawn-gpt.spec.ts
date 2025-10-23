import { test, expect } from '@playwright/test'

test.describe('Jawn-GPT Application', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should load the main page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/Jawn-GPT/)
    await expect(page.locator('h1')).toContainText('JAWN-GPT')
  })

  test('should display welcome message with Philly personality', async ({ page }) => {
    await expect(page.locator('text=Welcome to Jawn-GPT!')).toBeVisible()
    await expect(page.locator('text=Yo, what\'s good?')).toBeVisible()
    await expect(page.locator('text=Go birds!')).toBeVisible()
  })

  test('should have voice controls in header', async ({ page }) => {
    // Check for voice toggle button
    await expect(page.locator('button[title*="voice responses"]')).toBeVisible()

    // Check for voice type indicator (Web Speech or ElevenLabs)
    await expect(page.locator('text=Web Speech').or(page.locator('text=ElevenLabs'))).toBeVisible()
  })

  test('should have input area with voice button', async ({ page }) => {
    // Check for textarea
    await expect(page.locator('textarea[placeholder*="Type your message"]')).toBeVisible()

    // Check for voice button (microphone)
    const voiceButton = page.locator('button').filter({ has: page.locator('svg.lucide-mic') })
    await expect(voiceButton.or(page.locator('button').filter({ has: page.locator('svg.lucide-mic-off') }))).toBeVisible()

    // Check for send button
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })

  test('should handle text input and send messages', async ({ page }) => {
    const textarea = page.locator('textarea')
    const sendButton = page.locator('button[type="submit"]')

    // Type a message
    await textarea.fill('Hello Jawn, what\'s the best cheesesteak spot?')

    // Send button should be enabled
    await expect(sendButton).toBeEnabled()

    // Submit the form
    await sendButton.click()

    // Should show loading state
    await expect(page.locator('text=Jawn is typing...')).toBeVisible({ timeout: 10000 })
  })

  test('should check console for errors', async ({ page }) => {
    // Listen for console errors
    const errors: string[] = []
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text())
      }
    })

    // Wait for page to fully load
    await page.waitForLoadState('networkidle')

    // Check if there are any console errors
    expect(errors).toHaveLength(0)
  })

  test('should test voice button accessibility', async ({ page }) => {
    const voiceButton = page.locator('button').filter({
      has: page.locator('svg.lucide-mic').or(page.locator('svg.lucide-mic-off'))
    })

    // Should have proper ARIA label
    await expect(voiceButton).toHaveAttribute('aria-label', /voice/i)

    // Should have tooltip
    await expect(voiceButton).toHaveAttribute('title')
  })

  test('should handle keyboard navigation', async ({ page }) => {
    // Tab to textarea
    await page.keyboard.press('Tab')
    await expect(page.locator('textarea')).toBeFocused()

    // Tab to voice button
    await page.keyboard.press('Tab')
    const voiceButton = page.locator('button').filter({
      has: page.locator('svg.lucide-mic').or(page.locator('svg.lucide-mic-off'))
    })
    await expect(voiceButton).toBeFocused()

    // Tab to send button
    await page.keyboard.press('Tab')
    await expect(page.locator('button[type="submit"]')).toBeFocused()
  })

  test('should check responsive design', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Header should still be visible
    await expect(page.locator('h1')).toBeVisible()

    // Input area should be accessible
    await expect(page.locator('textarea')).toBeVisible()

    // Voice button should be appropriately sized for mobile
    const voiceButton = page.locator('button').filter({
      has: page.locator('svg.lucide-mic').or(page.locator('svg.lucide-mic-off'))
    })
    const box = await voiceButton.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44) // Minimum touch target
  })

  test('should check for proper meta tags', async ({ page }) => {
    // Check viewport meta tag
    const viewport = await page.getAttribute('meta[name="viewport"]', 'content')
    expect(viewport).toContain('width=device-width')

    // Check theme color
    const themeColor = await page.getAttribute('meta[name="theme-color"]', 'content')
    expect(themeColor).toBe('#004C54') // Eagles green

    // Check description
    const description = await page.getAttribute('meta[name="description"]', 'content')
    expect(description).toContain('South Philly attitude')
  })

  test('should handle form submission with Enter key', async ({ page }) => {
    const textarea = page.locator('textarea')

    // Type a message
    await textarea.fill('Test message')

    // Press Enter (should submit)
    await textarea.press('Enter')

    // Should show typing indicator
    await expect(page.locator('text=Jawn is typing...')).toBeVisible({ timeout: 10000 })
  })
})
