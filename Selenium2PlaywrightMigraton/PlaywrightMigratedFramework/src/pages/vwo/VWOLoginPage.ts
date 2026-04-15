import { expect, Page } from '@playwright/test';

/**
 * VWO Login Page Object
 * Migrated from: com.thetestingacademy.pages.pageObjectModel.vwo.improved_POM.LoginPage
 *
 * Selenium locators mapped to Playwright:
 *   By.id("login-username")       → getByRole('textbox', { name: 'email' })
 *   By.id("login-password")       → getByRole('textbox', { name: 'password' })
 *   By.id("js-login-btn")         → getByRole('button', { name: /sign in/i })
 *   By.id("js-notification-box-msg") → getByTestId('notification-box-msg')
 */
export class VWOLoginPage {
    private page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    // ============================================
    // LOCATORS (arrow functions per framework convention)
    // ============================================

    usernameInput = () => this.page.getByRole('textbox', { name: /email/i });
    passwordInput = () => this.page.getByRole('textbox', { name: /password/i });
    signInButton = () => this.page.getByRole('button', { name: /sign in/i });
    errorMessage = () => this.page.locator('#js-notification-box-msg');

    // ============================================
    // ACTIONS (single UI interactions)
    // ============================================

    /**
     * Navigate to VWO login page
     * Migrated from: CommonToAllPage.openVWOUrl() → getDriver().get(PropertiesReader.readKey("url"))
     */
    async navigate(): Promise<void> {
        const vwoUrl = process.env.VWO_URL || 'https://app.vwo.com';
        await this.page.goto(vwoUrl);
    }

    /**
     * Enter username/email
     * Migrated from: enterInput(username, user)
     */
    async enterUsername(username: string): Promise<void> {
        await this.usernameInput().fill(username);
    }

    /**
     * Enter password
     * Migrated from: enterInput(password, pwd)
     */
    async enterPassword(password: string): Promise<void> {
        await this.passwordInput().fill(password);
    }

    /**
     * Click the Sign In button
     * Migrated from: clickElement(signButton)
     */
    async clickSignIn(): Promise<void> {
        await this.signInButton().click();
    }

    /**
     * Get the error message text
     * Migrated from: getText(error_message)
     */
    async getErrorMessageText(): Promise<string> {
        return (await this.errorMessage().textContent()) || '';
    }

    /**
     * Take a screenshot with a descriptive name
     * Migrated from: new TakeScreenShot().takeScreenshot("testPass_1")
     */
    async takeScreenshot(name: string): Promise<Buffer> {
        return await this.page.screenshot({
            path: `test-results/screenshots/${name}.png`,
            fullPage: true,
        });
    }

    // ============================================
    // ASSERTIONS (inline expectations)
    // ============================================

    /**
     * Expect error message to be visible
     * Migrated from: WaitHelpers.checkVisibility(getDriver(), error_message)
     */
    async expectErrorVisible(): Promise<void> {
        await expect(this.errorMessage()).toBeVisible();
    }

    /**
     * Expect error message to contain specific text
     */
    async expectErrorMessageContains(text: string): Promise<void> {
        await expect(this.errorMessage()).toContainText(text);
    }

    /**
     * Expect username field to be visible
     */
    async expectUsernameFieldVisible(): Promise<void> {
        await expect(this.usernameInput()).toBeVisible();
    }

    /**
     * Expect password field to be visible
     */
    async expectPasswordFieldVisible(): Promise<void> {
        await expect(this.passwordInput()).toBeVisible();
    }

    /**
     * Expect sign in button to be enabled
     */
    async expectSignInButtonEnabled(): Promise<void> {
        await expect(this.signInButton()).toBeEnabled();
    }
}
