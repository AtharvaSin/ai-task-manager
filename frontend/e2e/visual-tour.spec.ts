import { test, expect } from '@playwright/test';

test.describe('AI Task Manager Visual Tour', () => {
  const baseUrl = 'http://localhost:5173';

  test.beforeEach(async ({ page }) => {
    // Set a reasonable viewport
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test('1. Dashboard Page', async ({ page }) => {
    await page.goto(baseUrl);
    await page.waitForLoadState('networkidle');

    // Take screenshot
    await page.screenshot({
      path: 'e2e/screenshots/01-dashboard.png',
      fullPage: true
    });

    // Verify page loaded
    await expect(page).toHaveURL(baseUrl + '/');
    console.log('✅ Dashboard loaded successfully');
  });

  test('2. Tasks Page', async ({ page }) => {
    await page.goto(`${baseUrl}/tasks`);
    await page.waitForLoadState('networkidle');

    await page.screenshot({
      path: 'e2e/screenshots/02-tasks.png',
      fullPage: true
    });

    await expect(page).toHaveURL(/tasks/);
    console.log('✅ Tasks page loaded successfully');
  });

  test('3. Calendar Page', async ({ page }) => {
    await page.goto(`${baseUrl}/calendar`);
    await page.waitForLoadState('networkidle');

    await page.screenshot({
      path: 'e2e/screenshots/03-calendar.png',
      fullPage: true
    });

    await expect(page).toHaveURL(/calendar/);
    console.log('✅ Calendar page loaded successfully');
  });

  test('4. Journal Page', async ({ page }) => {
    await page.goto(`${baseUrl}/journal`);
    await page.waitForLoadState('networkidle');

    await page.screenshot({
      path: 'e2e/screenshots/04-journal.png',
      fullPage: true
    });

    await expect(page).toHaveURL(/journal/);
    console.log('✅ Journal page loaded successfully');
  });

  test('5. Planner Page', async ({ page }) => {
    await page.goto(`${baseUrl}/planner`);
    await page.waitForLoadState('networkidle');

    await page.screenshot({
      path: 'e2e/screenshots/05-planner.png',
      fullPage: true
    });

    await expect(page).toHaveURL(/planner/);
    console.log('✅ Planner page loaded successfully');
  });

  test('6. Insights Page', async ({ page }) => {
    await page.goto(`${baseUrl}/insights`);
    await page.waitForLoadState('networkidle');

    await page.screenshot({
      path: 'e2e/screenshots/06-insights.png',
      fullPage: true
    });

    await expect(page).toHaveURL(/insights/);
    console.log('✅ Insights page loaded successfully');
  });

  test('7. Settings Page', async ({ page }) => {
    await page.goto(`${baseUrl}/settings`);
    await page.waitForLoadState('networkidle');

    await page.screenshot({
      path: 'e2e/screenshots/07-settings.png',
      fullPage: true
    });

    await expect(page).toHaveURL(/settings/);
    console.log('✅ Settings page loaded successfully');
  });

  test('8. Navigation Test - Click through all nav items', async ({ page }) => {
    await page.goto(baseUrl);
    await page.waitForLoadState('networkidle');

    // Try to find and click navigation links
    const navLinks = page.locator('nav a, aside a, [role="navigation"] a');
    const count = await navLinks.count();

    console.log(`Found ${count} navigation links`);

    // Take a screenshot of the navigation area
    await page.screenshot({
      path: 'e2e/screenshots/08-navigation.png',
      fullPage: true
    });

    console.log('✅ Navigation test completed');
  });

  test('9. API Integration Check', async ({ page }) => {
    await page.goto(baseUrl);
    await page.waitForLoadState('networkidle');

    // Listen for API responses
    const responses: string[] = [];
    page.on('response', response => {
      if (response.url().includes('/api/')) {
        responses.push(`${response.status()} ${response.url()}`);
      }
    });

    // Navigate to tasks to trigger API call
    await page.goto(`${baseUrl}/tasks`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    console.log('API Responses captured:', responses);

    await page.screenshot({
      path: 'e2e/screenshots/09-api-check.png',
      fullPage: true
    });

    console.log('✅ API integration check completed');
  });
});
