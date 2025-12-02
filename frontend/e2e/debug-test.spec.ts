import { test, expect } from '@playwright/test';

test('Debug - Check page content', async ({ page }) => {
  await page.goto('http://localhost:5173');

  // Wait for page to load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Get page title
  const title = await page.title();
  console.log('Page title:', title);

  // Get page content
  const bodyText = await page.locator('body').textContent();
  console.log('Body text length:', bodyText?.length);
  console.log('Body text preview:', bodyText?.substring(0, 500));

  // Check if specific elements exist
  const h1 = await page.locator('h1').first().textContent().catch(() => 'No h1 found');
  console.log('H1 content:', h1);

  // Check for nav
  const navLinks = await page.locator('nav a').count();
  console.log('Nav links count:', navLinks);

  // Check HTML structure
  const html = await page.content();
  console.log('HTML length:', html.length);
  console.log('Has root div:', html.includes('id="root"'));

  // Take screenshot with different settings
  await page.screenshot({
    path: 'e2e/screenshots/debug-full.png',
    fullPage: true,
  });

  // Check for any console errors
  page.on('console', msg => console.log('Browser console:', msg.type(), msg.text()));

  // Verify something renders
  expect(bodyText?.length).toBeGreaterThan(0);
});
