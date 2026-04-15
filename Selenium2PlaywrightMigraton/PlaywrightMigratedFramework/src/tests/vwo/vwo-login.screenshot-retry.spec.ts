import { test, expect } from '../../fixtures';
import { VWOLoginModule } from '../../modules/VWOLoginModule';

/**
 * VWO Login Screenshot + Retry Test Suite
 * Migrated from: TestVWOLogin_05_TakeScreen_Retry_Prop_Improved_POM.java
 *
 * MIGRATION NOTES:
 * ─────────────────────────────────────────────────────────────
 * 1. @Listeners(ScreenshotListener.class) → playwright.config.ts `screenshot: 'only-on-failure'`
 *    Playwright auto-captures screenshots on failure — no custom listener needed.
 * 2. @Test(retryAnalyzer = RetryAnalyzer.class) → playwright.config.ts `retries: 3`
 * 3. getDriver().get("https://app.vwo.com") → page.goto()
 * 4. Assert.assertTrue(false) → expect(true).toBeFalsy()
 * 5. Assert.assertTrue(true) → expect(true).toBeTruthy()
 *
 * KEY DIFFERENCE FROM vwo-login.retry.spec.ts:
 *   Test 04 used TakeScreenShot utility manually.
 *   Test 05 used @Listeners(ScreenshotListener.class) for automatic screenshots.
 *   In Playwright, BOTH are handled by `screenshot: 'only-on-failure'` in config.
 * ─────────────────────────────────────────────────────────────
 */

test.describe('@P1 @Regression @VWO @Migration VWO Login - Screenshot + Retry', () => {
    let vwoLoginModule: VWOLoginModule;

    test.beforeEach(async ({ page }) => {
        vwoLoginModule = new VWOLoginModule(page);
    });

    /**
     * Migrated from: testFail()
     * Original: navigates to VWO, logs info, Assert.assertTrue(false)
     * Purpose: Validate retry + automatic screenshot capture on failure
     *
     * The ScreenshotListener.class is replaced by:
     *   playwright.config.ts → screenshot: 'only-on-failure'
     * Screenshots are auto-saved to test-results/ on failure
     */
    test('should retry on failure and auto-capture screenshot', async ({ page }) => {
        test.info().annotations.push(
            { type: 'owner', description: 'PRAMOD' },
            { type: 'description', description: 'Verify that invalid creds give error message' },
        );

        await test.step('Navigate to VWO login page', async () => {
            const vwoUrl = process.env.VWO_URL || 'https://app.vwo.com';
            await page.goto(vwoUrl);
        });

        await test.step('Force failure to trigger retry + screenshot', async () => {
            // Migrated from: Assert.assertTrue(false);
            // Playwright will:
            //   1. Auto-retry this test (retries: 3 in config)
            //   2. Auto-capture screenshot on each failure (screenshot: 'only-on-failure')
            expect(true).toBeFalsy();
        });
    });

    /**
     * Migrated from: testPass()
     * Original: navigates to VWO, logs info, Assert.assertTrue(true)
     */
    test('should pass without screenshot capture', async ({ page }) => {
        test.info().annotations.push(
            { type: 'owner', description: 'PRAMOD' },
            { type: 'description', description: 'Verify that invalid creds give error message' },
        );

        await test.step('Navigate to VWO login page', async () => {
            const vwoUrl = process.env.VWO_URL || 'https://app.vwo.com';
            await page.goto(vwoUrl);
        });

        await test.step('Assert test passes (no screenshot captured for passing tests)', async () => {
            // Migrated from: Assert.assertTrue(true);
            // Since screenshot: 'only-on-failure', no screenshot is saved for passing tests
            expect(true).toBeTruthy();
        });
    });
});
