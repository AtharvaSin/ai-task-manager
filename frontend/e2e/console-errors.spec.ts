import { test, expect } from '@playwright/test';

test('Capture browser console errors', async ({ page }) => {
  const errors: string[] = [];
  const logs: string[] = [];

  // Listen to console events BEFORE navigating
  page.on('console', msg => {
    const text = `[${msg.type()}] ${msg.text()}`;
    logs.push(text);
    if (msg.type() === 'error') {
      errors.push(text);
    }
  });

  page.on('pageerror', err => {
    errors.push(`[pageerror] ${err.message}`);
  });

  // Navigate
  await page.goto('http://localhost:5173');

  // Wait for potential errors
  await page.waitForTimeout(5000);

  // Log all console output
  console.log('=== All Console Logs ===');
  logs.forEach(log => console.log(log));

  console.log('\n=== Errors Only ===');
  errors.forEach(err => console.log(err));

  // Get the HTML
  const html = await page.content();
  console.log('\n=== HTML Length ===', html.length);

  // Check if root has content
  const rootContent = await page.locator('#root').innerHTML().catch(() => 'No #root found');
  console.log('\n=== Root Content ===');
  console.log(rootContent.substring(0, 1000));

  // Screenshot
  await page.screenshot({ path: 'e2e/screenshots/console-debug.png', fullPage: true });

  // If there are errors, fail the test and show them
  if (errors.length > 0) {
    console.log('\n=== TEST FAILING DUE TO ERRORS ===');
  }

  expect(errors.length).toBe(0);
});
