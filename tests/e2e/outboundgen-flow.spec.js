// tests/e2e/outboundgen-flow.spec.js
import { test, expect } from '@playwright/test';

test.describe('OutboundGen MVP - Complete User Flows', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to app interface (not landing page)
    await page.goto('http://localhost:3000/app');
    // Enable dummy mode for faster testing
    await page.evaluate(() => {
      localStorage.setItem('dummyMode', 'true');
    });
  });

  test('first-time user onboarding and content generation', async ({ page }) => {
    // Reload to apply dummy mode
    await page.reload();

    // Wait for first-time settings popup
    await expect(page.locator('text=/First-Time Setup Required/')).toBeVisible({ timeout: 5000 });

    // Fill 4-Field Research Criteria
    await page.fill('input[placeholder*="Product Solution"]', 'AI-powered supply chain automation platform');
    await page.fill('input[placeholder*="Target Personas"]', 'Supply Chain Directors, Operations Managers');
    await page.fill('input[placeholder*="Value Focus"]', 'Reduce processing time by 65%, improve partner onboarding');
    await page.fill('input[placeholder*="Competitive Context"]', 'Legacy EDI systems, manual order processing');

    // Fill Persona Configuration
    await page.fill('input[placeholder*="Your Name"]', 'Sarah Johnson');
    await page.fill('input[placeholder*="Your Company"]', 'TechFlow Solutions');
    await page.fill('input[placeholder*="Your Role"]', 'Enterprise Account Executive');

    // Save Settings
    await page.click('button:has-text("Save Settings")');

    // Handle preset save popover
    await expect(page.locator('text=/Save Preset/')).toBeVisible();
    await page.fill('input[placeholder="Enter preset name..."]', 'My First Preset');
    await page.click('button:has-text("Save Preset")');

    // Verify success overlay
    await expect(page.locator('text=/Settings Successfully Saved/')).toBeVisible();
    await page.waitForTimeout(2000); // Wait for overlay to close

    // Generate content
    await page.click('button:has-text("Generate")');

    // Select mode
    await page.click('text=Single Email');

    // Select tone with example
    await page.click('text=Conversational & Friendly');

    // Confirm tone selection
    await page.click('button:has-text("Use Selected Tone")');

    // Verify page2 displays with generated content
    await expect(page).toHaveURL(/.*page2/, { timeout: 5000 });
    await expect(page.locator('text=/Exploring.*Supply Chain/')).toBeVisible();
    await expect(page.locator('text=/Hi there/')).toBeVisible();
  });

  test('tone selection with custom tone', async ({ page }) => {
    await page.reload();

    // Skip first-time setup by creating preset
    await page.evaluate(() => {
      localStorage.setItem('hasPresetsThisSession', 'true');
    });

    // Quick settings fill
    await page.fill('input[placeholder*="Product Solution"]', 'Test product');
    await page.fill('input[placeholder*="Target Personas"]', 'Test persona');
    await page.click('button:has-text("Save Settings")');
    await page.click('button:has-text("Cancel")'); // Skip preset save

    // Generate and test custom tone
    await page.click('button:has-text("Generate")');
    await page.click('text=Single Email');
    await page.click('text=Create Custom Tone');

    // Fill custom tone
    const customTone = 'Write like a friendly startup founder who uses occasional emojis and keeps things conversational yet professional. Focus on building relationships first, selling second.';
    await page.fill('textarea[placeholder*="Describe your desired tone"]', customTone);

    // Verify word count
    await expect(page.locator('text=/2[0-9] \/ 50 words/')).toBeVisible();

    // Confirm and generate
    await page.click('button:has-text("Use Selected Tone")');

    // Verify generation
    await expect(page).toHaveURL(/.*page2/);
    await expect(page.locator('text=/Generated Content/')).toBeVisible();
  });

  test('all generation modes work', async ({ page }) => {
    await page.reload();

    // Minimal setup
    await page.fill('input[placeholder*="Product Solution"]', 'Test product');
    await page.fill('input[placeholder*="Target Personas"]', 'Test persona');
    await page.click('button:has-text("Save Settings")');
    await page.click('button:has-text("Cancel")');

    const modes = ['Single Email', 'LinkedIn', 'Call Script', 'Cadence'];

    for (const mode of modes) {
      // Generate content for each mode
      await page.click('button:has-text("Generate")');
      await page.click(`text=${mode}`);
      await page.click('text=Direct & Concise');
      await page.click('button:has-text("Use Selected Tone")');

      // Verify page2
      await expect(page).toHaveURL(/.*page2/);

      // Go back to page1 for next test
      await page.evaluate(() => {
        window.history.back();
      });
      await page.waitForTimeout(1000);
    }
  });

  test('regeneration after initial generation', async ({ page }) => {
    await page.reload();

    // Setup
    await page.fill('input[placeholder*="Product Solution"]', 'Test product');
    await page.fill('input[placeholder*="Target Personas"]', 'Test persona');
    await page.click('button:has-text("Save Settings")');
    await page.click('button:has-text("Cancel")');

    // First generation
    await page.click('button:has-text("Generate")');
    await page.click('text=Single Email');
    await page.click('text=Professional & Formal');
    await page.click('button:has-text("Use Selected Tone")');

    // Verify first generation
    await expect(page).toHaveURL(/.*page2/);
    const firstContent = await page.locator('body').textContent();

    // Test regeneration
    await page.click('button:has-text("Regenerate")');

    // Verify new content
    await page.waitForTimeout(2000);
    const secondContent = await page.locator('body').textContent();
    expect(secondContent).not.toBe(firstContent);
  });

  test('Visual Storyboard mode skips tone selection', async ({ page }) => {
    await page.reload();

    // Setup
    await page.fill('input[placeholder*="Product Solution"]', 'Test product');
    await page.fill('input[placeholder*="Target Personas"]', 'Test persona');
    await page.click('button:has-text("Save Settings")');
    await page.click('button:has-text("Cancel")');

    // Generate with Visual Storyboard
    await page.click('button:has-text("Generate")');
    await page.click('text=Visual Storyboard');

    // Should go directly to page2 without tone selection
    await expect(page).toHaveURL(/.*page2/);
    await expect(page.locator('text=/Visual Storyboard.*coming soon/')).toBeVisible();
  });

  test('dummy mode indicator works', async ({ page }) => {
    await page.reload();

    // Check dummy mode toggle is visible
    await page.click('button:has-text("Settings")');
    await expect(page.locator('text=/Dummy Data Mode/')).toBeVisible();
    await expect(page.locator('button:has-text("Disabled")')).toBeVisible();

    // Enable dummy mode
    await page.click('button:has-text("Disabled")');

    // Verify enabled state
    await expect(page.locator('button:has-text("Enabled")')).toBeVisible();
  });
});

test.describe('OutboundGen MVP - Error Handling', () => {
  test('handles empty form validation', async ({ page }) => {
    await page.goto('http://localhost:3000/app');
    await page.reload();

    // Try to save without filling fields
    await page.click('button:has-text("Save Settings")');

    // Should show first-time setup guidance
    await expect(page.locator('text=/First-Time Setup Required/')).toBeVisible();
  });

  test('handles preset name validation', async ({ page }) => {
    await page.goto('http://localhost:3000/app');
    await page.reload();

    // Fill fields
    await page.fill('input[placeholder*="Product Solution"]', 'Test product');
    await page.fill('input[placeholder*="Target Personas"]', 'Test persona');
    await page.click('button:has-text("Save Settings")');

    // Verify button is disabled with empty name
    const savePresetBtn = page.locator('button:has-text("Save Preset")');
    await expect(savePresetBtn).toBeDisabled();

    // Enter name and save
    await page.fill('input[placeholder="Enter preset name..."]', 'Valid Preset Name');
    await page.click('button:has-text("Save Preset")');

    // Verify success
    await expect(page.locator('text=/Settings Successfully Saved/')).toBeVisible();
  });
});
