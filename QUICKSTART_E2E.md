# 🚀 Quick Start: E2E Testing with Playwright

## Step 1: Install Dependencies

```bash
npm install -D @playwright/test
npx playwright install
```

## Step 2: Run Tests in Interactive UI Mode (Like YouTube!)

```bash
npm run test:e2e:ui
```

This opens a beautiful UI where you can:
- ✅ Watch tests run in real-time
- ✅ See browser clicks and typing
- ✅ Inspect elements
- ✅ Debug interactively
- ✅ View screenshots/videos of failures

## Step 3: Watch Tests Run Headed (Visible Browser)

```bash
npm run test:e2e:headed
```

## Step 4: Run All Tests (Fast, Headless)

```bash
npm run test:e2e
```

## Step 5: Debug Tests Step-by-Step

```bash
npm run test:e2e:debug
```

## Step 6: View HTML Report

```bash
npm run test:e2e:report
```

---

## 📁 What I Created For You

### 1. **Test Suite** (`tests/e2e/outboundgen-flow.spec.js`)
- ✅ First-time user onboarding
- ✅ Tone selection with custom tones
- ✅ All generation modes (Email, LinkedIn, Call Script, Cadence)
- ✅ Regeneration after initial generation
- ✅ Visual Storyboard mode
- ✅ Error handling and validation

### 2. **Configuration** (`playwright.config.js`)
- ✅ Auto-starts dev server before tests
- ✅ Takes screenshots on failures
- ✅ Records videos of test runs
- ✅ Runs on Chrome, Firefox, Safari

### 3. **NPM Scripts Added**
```bash
npm run test:e2e          # Run all tests
npm run test:e2e:ui       # Interactive UI (like YouTube!)
npm run test:e2e:headed   # Watch browser run
npm run test:e2e:debug    # Step-by-step debugging
npm run test:e2e:report   # HTML report
```

---

## 🎬 What You'll See (Like YouTube Video)

When you run `npm run test:e2e:ui`:

1. **Playwright Test UI opens** - Beautiful dark interface
2. **Tests listed on left** - All your test cases
3. **Click "Run"** - Watch browser automate:
   - Navigate to http://localhost:3000
   - Fill forms (you see typing!)
   - Click buttons (visual feedback)
   - Navigate between pages
   - Verify content appears
4. **Green checks** for passing tests
5. **Red X** for failures with screenshots

---

## 🧪 Example: Watch It Test Your App

```bash
npm run test:e2e:headed
```

You'll see:
1. Chrome browser opens
2. Goes to localhost:3000
3. Fills in "AI-powered supply chain automation platform"
4. Clicks "Save Settings"
5. Handles preset popup
6. Clicks "Generate"
7. Selects "Single Email"
8. Chooses "Conversational & Friendly" tone
9. Clicks "Use Selected Tone"
10. Verifies page2 displays with content!

All automatically! 🤖

---

## 📊 Create Your Own Tests

### Example: Test Specific Feature

```javascript
test('my custom test', async ({ page }) => {
  await page.goto('http://localhost:3000');

  // Enable dummy mode
  await page.evaluate(() => {
    localStorage.setItem('dummyMode', 'true');
  });
  await page.reload();

  // Fill form
  await page.fill('input[placeholder*="Product"]', 'My Test Product');

  // Click button
  await page.click('button:has-text("Save")');

  // Verify result
  await expect(page.locator('text=/Success/')).toBeVisible();
});
```

---

## 🤖 AI-Powered Testing (Advanced)

Want AI to find elements automatically?

```javascript
test('AI-powered testing', async ({ page }) => {
  await page.goto('http://localhost:3000');

  // AI finds the generate button by role
  const generateBtn = page.getByRole('button', { name: /generate/i });
  await generateBtn.click();

  // AI finds the Single Email card by text
  const emailCard = page.getByText('Single Email');
  await emailCard.click();

  // AI verifies tone selection appeared
  await expect(page.getByText('Select Tone')).toBeVisible();
});
```

---

## 🎯 Next Steps

1. **Install & Run**: `npm install -D @playwright/test && npx playwright install`
2. **Watch the Magic**: `npm run test:e2e:ui`
3. **Create Custom Tests**: Add to `tests/e2e/` folder
4. **CI/CD Integration**: Add to GitHub Actions for automated testing

---

## 📚 Resources

- **Playwright Docs**: https://playwright.dev
- **YouTube Videos**: Search "Playwright testing tutorial"
- **AI Testing**: Look into `playwright-expect` package

**That's it!** You now have the same automated testing setup you saw on YouTube! 🚀
