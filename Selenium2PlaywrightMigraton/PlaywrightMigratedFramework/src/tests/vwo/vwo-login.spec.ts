import { test, expect } from '../../fixtures';
import { VWOLoginModule } from '../../modules/VWOLoginModule';
import vwoUsersData from '../../testdata/vwo-users.json';
import { VWOUsersData } from '../../testdata/vwo-types';

/**
 * VWO Login Test Suite — Core Login Flows
 * Migrated from (all converge to same logic):
 *   - TestVWOLogin_01_Normal_POM.java       (raw WebDriver, no base class)
 *   - TestVWOLogin_02_Prop_POM.java         (extends CommonToAllTest, uses DriverManager)
 *   - TestVWOLogin_03_Prop_Improved_POM.java (extends CommonToAllTest, uses improved_POM pages)
 *   - TestVWOLogin_PF.java                  (Page Factory pattern — no Playwright equivalent)
 *
 * MIGRATION NOTES:
 * ─────────────────────────────────────────────────────────────
 * 1. WebDriver driver = new ChromeDriver()  → NOT NEEDED (Playwright fixture)
 * 2. CommonToAllTest @BeforeMethod/@AfterMethod → NOT NEEDED (fixture isolation)
 * 3. DriverManager.getDriver() → `page` fixture injected automatically
 * 4. PageFactory.initElements() → NOT NEEDED (Playwright has no stale elements)
 * 5. PropertiesReader.readKey() → process.env + JSON test data
 * 6. assertThat().isNotNull().isNotBlank() → expect().toBeTruthy() with string checks
 * 7. Assert.assertEquals() → expect().toBe() or .toContainText()
 * 8. driver.quit() → NOT NEEDED (auto-cleanup by Playwright)
 * 9. Log4j logger → Framework Logger utility
 * ─────────────────────────────────────────────────────────────
 */

const typedVWOData = vwoUsersData as VWOUsersData;

test.describe('@P1 @Regression @VWO @Migration VWO Login - Core Flows', () => {
    let vwoLoginModule: VWOLoginModule;

    test.beforeEach(async ({ page }) => {
        vwoLoginModule = new VWOLoginModule(page);
    });

    /**
     * Migrated from: test_negative_vwo_login() (Tests 01/02/03 + TestVWOLogin_PF)
     *
     * Original flow:
     *   LoginPage loginPage = new LoginPage(driver);
     *   String error_msg = loginPage.loginToVWOLoginInvalidCreds(
     *       PropertiesReader.readKey("invalid_username"),
     *       PropertiesReader.readKey("invalid_password")
     *   );
     *   assertThat(error_msg).isNotNull().isNotBlank().isNotEmpty();
     *   Assert.assertEquals(error_msg, PropertiesReader.readKey("error_message"));
     */
    test('should show error message with invalid credentials', async () => {
        test.info().annotations.push(
            { type: 'owner', description: 'PRAMOD' },
            { type: 'description', description: 'Verify that with invalid email, pass, error message is shown on the app.vwo.com' },
        );

        const invalidUser = typedVWOData.invalidUsers[0];

        const errorMsg = await test.step('Login with invalid credentials', async () => {
            return await vwoLoginModule.attemptInvalidLogin(
                invalidUser.username,
                invalidUser.password,
            );
        });

        await test.step('Assert error message is not empty', async () => {
            // Migrated from: assertThat(error_msg).isNotNull().isNotBlank().isNotEmpty()
            expect(errorMsg).toBeTruthy();
            expect(errorMsg.trim().length).toBeGreaterThan(0);
        });

        await test.step('Assert error message matches expected text', async () => {
            // Migrated from: Assert.assertEquals(error_msg, PropertiesReader.readKey("error_message"))
            expect(errorMsg).toContain(invalidUser.expectedError);
        });
    });

    /**
     * Migrated from: testLoginPositiveVWO() (Tests 01/02/03)
     *
     * Original flow:
     *   LoginPage loginPage = new LoginPage(driver);
     *   loginPage.loginToVWOLoginValidCreds(
     *       PropertiesReader.readKey("username"),
     *       PropertiesReader.readKey("password")
     *   );
     *   DashBoardPage dashBoardPage = new DashBoardPage(driver);
     *   String usernameLoggedIn = dashBoardPage.loggedInUserName();
     *   assertThat(usernameLoggedIn).isNotBlank().isNotNull().isNotEmpty();
     *   Assert.assertEquals(usernameLoggedIn, PropertiesReader.readKey("expected_username"));
     */
    test('should login with valid credentials and verify dashboard', async () => {
        test.info().annotations.push(
            { type: 'owner', description: 'PRAMOD' },
            { type: 'description', description: 'TC#2-Verify that valid creds dashboard page is loaded' },
        );

        const validUser = typedVWOData.validUsers[0];

        await test.step('Login with valid credentials', async () => {
            await vwoLoginModule.doLogin(
                validUser.username,
                validUser.password,
            );
        });

        await test.step('Verify dashboard shows logged in username', async () => {
            // Migrated from:
            //   String usernameLoggedIn = dashBoardPage.loggedInUserName();
            //   assertThat(usernameLoggedIn).isNotBlank().isNotNull().isNotEmpty();
            //   Assert.assertEquals(usernameLoggedIn, PropertiesReader.readKey("expected_username"));
            await vwoLoginModule.verifyLoggedIn(validUser.expectedUsername);
        });
    });
});
