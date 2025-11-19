import { test, expect } from '@playwright/test';

test.describe('MCP Playwright Integration', () => {
  test('should navigate to a page and take screenshot', async ({ page }) => {
    // Navigate to the test page
    await page.goto('https://example.com');

    // Verify page title
    await expect(page).toHaveTitle(/Example Domain/);

    // Take a screenshot
    await page.screenshot({ path: 'screenshots/example-page.png' });
  });

  test('should interact with page elements', async ({ page }) => {
    await page.goto('https://example.com');

    // Find and interact with elements
    const h1 = await page.locator('h1');
    await expect(h1).toHaveText('Example Domain');

    // Test form input (if applicable)
    const searchInput = page.locator('input[type="text"], input[type="search"]').first();
    if (await searchInput.count() > 0) {
      await searchInput.fill('test search');
      await expect(searchInput).toHaveValue('test search');
    }
  });

  test('should handle JavaScript interactions', async ({ page }) => {
    await page.goto('https://example.com');

    // Check if JavaScript is enabled
    const jsEnabled = await page.evaluate(() => {
      return typeof window !== 'undefined';
    });

    expect(jsEnabled).toBe(true);
  });

  test('should work with different viewports', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('https://example.com');

    const screenshot = await page.screenshot();
    expect(screenshot).toBeTruthy();

    // Test desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.reload();

    const desktopScreenshot = await page.screenshot();
    expect(desktopScreenshot).toBeTruthy();
  });
});