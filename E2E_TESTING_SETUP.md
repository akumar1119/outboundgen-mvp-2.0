# E2E Testing Setup for OutboundGen

## Option 1: Playwright (Recommended)

### Installation
```bash
npm install -D @playwright/test
npx playwright install
```

### Basic Test Example
```javascript
// tests/e2e/complete-flow.spec.js
import { test, expect } from '@playwright/test';

test.describe('OutboundGen Complete Flow', () => {
  test('first-time user signup and content generation', async ({ page }) => {
    // Navigate to app
    await page.goto('http://localhost:3000');

    // Wait for first-time settings popup
    await expect(page.locator('text=/First-Time Setup Required/')).toBeVisible();

    // Fill Research Criteria
    await page.fill('[placeholder="Product Solution"]', 'AI-powered supply chain optimization');
    await page.fill('[placeholder="Target Personas"]', 'Supply Chain Managers, Operations Directors');
    await page.fill('[placeholder="Value Focus"]', 'Reduce processing time by 65%');
    await page.fill('[placeholder="Competitive Context"]', 'Traditional EDI solutions');

    // Fill Persona
    await page.fill('[placeholder="Your Name"]', 'John Doe');
    await page.fill('[placeholder="Your Company"]', 'TechSolutions Inc');
    await page.fill('[placeholder="Your Role"]', 'Sales Director');

    // Save Settings
    await page.click('button:has-text("Save Settings")');

    // Handle preset save popup
    await expect(page.locator('text=/Save Preset/')).toBeVisible();
    await page.fill('input[placeholder*="preset name"]', 'My First Preset');
    await page.click('button:has-text("Save Preset")');

    // Wait for success overlay
    await expect(page.locator('text=/Settings Successfully Saved/')).toBeVisible();

    // Generate content
    await page.click('button:has-text("Generate")');

    // Select mode
    await page.click('text=Single Email');

    // Select tone
    await page.click('text=Conversational & Friendly');

    // Confirm tone
    await page.click('button:has-text("Use Selected Tone")');

    // Verify page2 displays with content
    await expect(page).toHaveURL(/.*page2/);
    await expect(page.locator('text=/Exploring.*Supply Chain/')).toBeVisible();
  });
});
```

### Run Tests
```bash
npx playwright test
npx playwright test --headed  # Watch browser run
npx playwright test --debug    # Interactive debugging
```

---

## Option 2: Cypress (Alternative)

### Installation
```bash
npm install -D cypress
npx cypress open
```

### Example Test
```javascript
// cypress/e2e/complete-flow.cy.js
describe('OutboundGen Flow', () => {
  it('generates content with dummy data', () => {
    cy.visit('http://localhost:3000');

    // Enable dummy mode
    cy.window().then((win) => {
      win.localStorage.setItem('dummyMode', 'true');
    });

    // Reload to apply dummy mode
    cy.reload();

    // Fill and save settings
    cy.get('[placeholder="Product Solution"]').type('AI analytics platform');
    cy.contains('Save Settings').click();

    // Handle preset
    cy.get('input[placeholder*="preset"]').type('Test Preset');
    cy.contains('Save Preset').click();

    // Generate content
    cy.contains('Generate').click();
    cy.contains('Single Email').click();
    cy.contains('Direct & Concise').click();
    cy.contains('Use Selected Tone').click();

    // Verify content
    cy.contains('Exploring').should('be.visible');
  });
});
```

---

## Option 3: AI-Powered Testing Agent (Like YouTube Video)

### Custom Agent with Playwright + AI

```javascript
// tests/ai-agent/autonomous-tester.js
import { test } from '@playwright/test';

class AutonomousTester {
  constructor(page) {
    this.page = page;
    this.actions = [];
  }

  async describeTestPlan(goal) {
    // Use AI to generate test plan
    const prompt = `
      Generate test steps for: "${goal}"

      App: OutboundGen B2B content generation
      Features: Settings, Research Criteria, Persona, Tone Selection, Content Generation

      Output JSON format:
      {
        "steps": [
          {"action": "navigate", "target": "url"},
          {"action": "fill", "selector": "css", "value": "text"},
          {"action": "click", "selector": "css"},
          {"action": "verify", "expected": "text"}
        ]
      }
    `;

    // Call OpenAI API to get test plan
    const plan = await this.generateTestPlanWithAI(prompt);
    return plan;
  }

  async executePlan(plan) {
    for (const step of plan.steps) {
      await this.executeStep(step);
      await this.page.waitForTimeout(1000); // Brief pause
    }
  }

  async executeStep(step) {
    switch (step.action) {
      case 'navigate':
        await this.page.goto(step.target);
        break;
      case 'fill':
        await this.page.fill(step.selector, step.value);
        break;
      case 'click':
        await this.page.click(step.selector);
        break;
      case 'verify':
        await expect(this.page.locator('body')).toContainText(step.expected);
        break;
    }
  }
}

// Usage
test('AI-generated test', async ({ page }) => {
  const tester = new AutonomousTester(page);

  const goal = "Test complete user flow from signup to content generation";
  const plan = await tester.describeTestPlan(goal);

  await tester.executePlan(plan);
});
```

---

## Option 4: Visual Regression Testing

### Using Playwright Screenshots

```javascript
test('visual regression test', async ({ page }) => {
  await page.goto('http://localhost:3000');

  // Take screenshot
  await page.screenshot({
    path: 'screenshots/settings-page.png',
    fullPage: true
  });

  // Compare with baseline (automatically done by Playwright)
  expect(await page.screenshot()).toMatchSnapshot('settings-page.png');
});
```

---

## Quick Start for Your Project

### Step 1: Install Playwright
```bash
npm install -D @playwright/test
npx playwright install
```

### Step 2: Create Test File
Create `tests/e2e/outboundgen.spec.js` with examples above

### Step 3: Add to package.json
```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:headed": "playwright test --headed"
  }
}
```

### Step 4: Run Tests
```bash
npm run test:e2e:ui  # Interactive UI mode
```

---

## Advanced: AI Vision Testing (Like YouTube Video)

```javascript
test('AI vision-based testing', async ({ page }) => {
  await page.goto('http://localhost:3000');

  // Use AI to find and click elements by description
  const button = await page.getByRole('button', {
    name: /Generate/i
  });
  await button.click();

  // Verify using AI
  await expect(page.getByText(/Select Mode/i)).toBeVisible();

  // Auto-select using AI
  const modeCard = page.locator('div').filter({ hasText: /Single Email/i });
  await modeCard.click();
});
```

---

## Recommended Setup for OutboundGen

```bash
# Install dependencies
npm install -D @playwright/test

# Create test structure
mkdir -p tests/e2e
mkdir -p tests/fixtures
mkdir -p screenshots

# Initialize Playwright
npx playwright init

# Run your first test
npx playwright test --ui
```

The Playwright UI mode is what you likely saw on YouTube - it shows the browser running tests in real-time with a visual interface! 🚀
