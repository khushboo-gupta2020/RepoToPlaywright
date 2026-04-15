import { Page } from '@playwright/test';
import { VWOLoginPage } from '../pages/vwo/VWOLoginPage';
import { VWODashboardPage } from '../pages/vwo/VWODashboardPage';
import { Logger } from '../utils/Logger';

/**
 * VWO Login Module — orchestrates multi-step login workflows
 * Migrated from: TestVWOLogin_04_Retry_Prop_Improved_POM.java (inline logic)
 *               + LoginPage.java (loginToVWOLoginInvalidCreds / loginToVWOLoginValidCreds)
 *
 * Pattern: Module accepts Page in constructor, composes Page Objects internally.
 */
export class VWOLoginModule {
    private page: Page;
    private loginPage: VWOLoginPage;
    private dashboardPage: VWODashboardPage;
    private logger: Logger;

    constructor(page: Page) {
        this.page = page;
        this.loginPage = new VWOLoginPage(page);
        this.dashboardPage = new VWODashboardPage(page);
        this.logger = Logger.create('VWOLoginModule');
    }

    /**
     * Navigate to VWO and perform login with valid credentials
     * Migrated from: LoginPage.loginToVWOLoginValidCreds()
     * NOTE: Removed Thread.sleep(5000) — Playwright auto-waits
     */
    async doLogin(username: string, password: string): Promise<void> {
        this.logger.step(1, 'Navigate to VWO login page');
        await this.loginPage.navigate();

        this.logger.step(2, 'Enter username');
        await this.loginPage.enterUsername(username);

        this.logger.step(3, 'Enter password');
        await this.loginPage.enterPassword(password);

        this.logger.step(4, 'Click Sign In button');
        await this.loginPage.clickSignIn();

        this.logger.info('Login action completed');
    }

    /**
     * Attempt login with invalid credentials and return the error message
     * Migrated from: LoginPage.loginToVWOLoginInvalidCreds()
     */
    async attemptInvalidLogin(username: string, password: string): Promise<string> {
        this.logger.step(1, 'Navigate to VWO login page');
        await this.loginPage.navigate();

        this.logger.step(2, 'Enter invalid username');
        await this.loginPage.enterUsername(username);

        this.logger.step(3, 'Enter invalid password');
        await this.loginPage.enterPassword(password);

        this.logger.step(4, 'Click Sign In button');
        await this.loginPage.clickSignIn();

        this.logger.step(5, 'Wait for error message');
        await this.loginPage.expectErrorVisible();

        const errorMessage = await this.loginPage.getErrorMessageText();
        this.logger.info(`Login failed with message: ${errorMessage}`);
        return errorMessage;
    }

    /**
     * Verify user is on the dashboard after login
     * Migrated from: DashBoardPage.loggedInUserName()
     */
    async verifyLoggedIn(expectedUsername: string): Promise<void> {
        this.logger.info('Verifying user is logged in on dashboard');
        await this.dashboardPage.expectUsernameVisible();
        await this.dashboardPage.expectUsernameContains(expectedUsername);
        this.logger.info('User is logged in successfully');
    }

    /**
     * Take a named screenshot (replaces TakeScreenShot.java utility)
     * Migrated from: new TakeScreenShot().takeScreenshot("testPass_1")
     */
    async captureScreenshot(name: string): Promise<Buffer> {
        this.logger.info(`Capturing screenshot: ${name}`);
        return await this.loginPage.takeScreenshot(name);
    }
}
