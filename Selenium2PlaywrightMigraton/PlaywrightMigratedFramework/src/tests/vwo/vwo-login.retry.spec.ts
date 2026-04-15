import { test, expect } from '../../fixtures';
import { VWOLoginModule } from '../../modules/VWOLoginModule';
import vwoUsersData from '../../testdata/vwo-users.json';
import { VWOUsersData } from '../../testdata/vwo-types';

/**
 * VWO Login Retry Test Suite
 * Migrated from: TestVWOLogin_04_Retry_Prop_Improved_POM.java
 * TestNG XML:    testng_vwo_retry_prop_improved_pom_part4.xml
 *
 * MIGRATION NOTES:
 * ─────────────────────────────────────────────────────────────
 * 1. RetryAnalyzer.java (maxRetryCount=3) → playwright.config.ts `retries: 3`
 * 2. RetryListener.java (IAnnotationTransformer) → NOT NEEDED (built-in)
 * 3. CommonToAllTest @BeforeMethod/@AfterMethod → NOT NEEDED (Playwright auto-manages browser)
 * 4. DriverManager.init()/down() → NOT NEEDED (Playwright fixture isolation)
 * 5. TakeScreenShot → page.screenshot() + config `screenshot: 'only-on-failure'`
 * 6. Log4j Logger → Framework Logger utility
 * 7. Assert.assertTrue(false) → expect(true).toBeFalsy()
 * 8. Assert.assertTrue(true) → expect(true).toBeTruthy()
 * 9. Allure @Owner/@Description → test.info().annotations
 * ─────────────────────────────────────────────────────────────
 */

const typedVWOData = vwoUsersData as VWOUsersData;

test.describe('@P1 @Regression @VWO @Migration VWO Login - Retry Mechanism', () => {
    let vwoLoginModule: VWOLoginModule;

    test.beforeEach(async ({ page }) => {
        vwoLoginModule = new VWOLoginModule(page);
    });

    /**
     * Migrated from: testFail()
     * Original: navigates to VWO, then Assert.assertTrue(false) to force failure
     * Purpose: Validate that the retry mechanism triggers on test failure
     *
     * The retries count is configured in playwright.config.ts (retries: 3)
     * replacing the need for RetryAnalyzer.java (maxRetryCount=3)
     */
    test('should retry on forced failure - validates retry mechanism', async ({ page }) => {
        test.info().annotations.push(
            { type: 'owner', description: 'PRAMOD' },
            { type: 'description', description: 'Verify that the retry mechanism triggers on test failure' },
        );

        await test.step('Navigate to VWO login page', async () => {
            const vwoUrl = process.env.VWO_URL || 'https://app.vwo.com';
            await page.goto(vwoUrl);
        });

        await test.step('Force failure to trigger retry', async () => {
            // Migrated from: Assert.assertTrue(false);
            // This test intentionally fails to validate that Playwright retries it
            expect(true).toBeFalsy();
        });
    });

    /**
     * Migrated from: testPass()
     * Original: navigates to VWO, takes screenshot, Assert.assertTrue(true)
     * Purpose: Validate that passing tests execute normally alongside retry config
     */
    test('should pass and capture screenshot on VWO login page', async ({ page }) => {
        test.info().annotations.push(
            { type: 'owner', description: 'PRAMOD' },
            { type: 'description', description: 'Verify that passing test executes and captures screenshot' },
        );

        await test.step('Navigate to VWO login page', async () => {
            const vwoUrl = process.env.VWO_URL || 'https://app.vwo.com';
            await page.goto(vwoUrl);
        });

        await test.step('Capture screenshot', async () => {
            // Migrated from: new TakeScreenShot().takeScreenshot("testPass_1")
            await vwoLoginModule.captureScreenshot('testPass_1');
        });

        await test.step('Assert test passes', async () => {
            // Migrated from: Assert.assertTrue(true);
            expect(true).toBeTruthy();
        });
    });
});
