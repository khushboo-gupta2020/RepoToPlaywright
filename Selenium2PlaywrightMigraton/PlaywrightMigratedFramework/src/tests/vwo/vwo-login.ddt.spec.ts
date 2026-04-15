import { test, expect } from '../../fixtures';
import { VWOLoginModule } from '../../modules/VWOLoginModule';
import vwoUsersData from '../../testdata/vwo-users.json';
import { VWOUsersData } from '../../testdata/vwo-types';

/**
 * VWO Login Test Suite — Data Driven Testing
 * Migrated from: DataDrivenTesting.java
 *
 * MIGRATION NOTES:
 * ─────────────────────────────────────────────────────────────
 * 1. @DataProvider + Excel reading → Native JSON import (vwo-users.json)
 * 2. @Test(dataProvider="getData") → [].forEach() parameterized testing built into Playwright
 * ─────────────────────────────────────────────────────────────
 */

const typedVWOData = vwoUsersData as VWOUsersData;

test.describe('@P1 @Regression @VWO @Migration VWO Login - Data Driven Testing', () => {
    let vwoLoginModule: VWOLoginModule;

    test.beforeEach(async ({ page }) => {
        vwoLoginModule = new VWOLoginModule(page);
    });

    /**
     * Migrated Data Driven flow for Invalid Logins
     */
    for (const invalidUser of typedVWOData.invalidUsers) {
        test(`should show error message for invalid user: ${invalidUser.username}`, async () => {
            test.info().annotations.push(
                { type: 'owner', description: 'PRAMOD' },
                { type: 'description', description: 'Data Driven Testing: Verify invalid credentials' },
            );

            const errorMsg = await test.step('Login with invalid credentials', async () => {
                return await vwoLoginModule.attemptInvalidLogin(
                    invalidUser.username,
                    invalidUser.password,
                );
            });

            await test.step('Assert error message', async () => {
                expect(errorMsg).toBeTruthy();
                expect(errorMsg.trim().length).toBeGreaterThan(0);
                expect(errorMsg).toContain(invalidUser.expectedError);
            });
        });
    }

    /**
     * Data Driven flow for Valid Logins
     */
    for (const validUser of typedVWOData.validUsers) {
        test(`should login successfully and verify dashboard for user: ${validUser.username}`, async () => {
            test.info().annotations.push(
                { type: 'owner', description: 'PRAMOD' },
                { type: 'description', description: 'Data Driven Testing: Verify valid credentials' },
            );

            await test.step('Login with valid credentials', async () => {
                await vwoLoginModule.doLogin(
                    validUser.username,
                    validUser.password,
                );
            });

            await test.step('Verify dashboard shows logged in username', async () => {
                await vwoLoginModule.verifyLoggedIn(validUser.expectedUsername);
            });
        });
    }
});
