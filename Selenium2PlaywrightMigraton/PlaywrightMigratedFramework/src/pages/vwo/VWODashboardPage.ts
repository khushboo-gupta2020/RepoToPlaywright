import { expect, Page } from '@playwright/test';

/**
 * VWO Dashboard Page Object
 * Migrated from: com.thetestingacademy.pages.pageObjectModel.vwo.improved_POM.DashBoardPage
 *
 * Selenium locators mapped to Playwright:
 *   By.xpath("//h6") → getByRole('heading', { level: 6 })
 */
export class VWODashboardPage {
    private page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    // ============================================
    // LOCATORS (arrow functions per framework convention)
    // ============================================

    usernameHeading = () => this.page.getByRole('heading', { level: 6 });

    // ============================================
    // ACTIONS
    // ============================================

    /**
     * Get the logged-in username displayed on the dashboard
     * Migrated from: DashBoardPage.loggedInUserName()
     */
    async getLoggedInUserName(): Promise<string> {
        return (await this.usernameHeading().textContent()) || '';
    }

    // ============================================
    // ASSERTIONS
    // ============================================

    /**
     * Expect the username heading to be visible
     * Migrated from: WaitHelpers.visibilityOfElement(userNameOnDashboard)
     */
    async expectUsernameVisible(): Promise<void> {
        await expect(this.usernameHeading()).toBeVisible();
    }

    /**
     * Expect the username heading to contain specific text
     */
    async expectUsernameContains(expectedName: string): Promise<void> {
        await expect(this.usernameHeading()).toContainText(expectedName);
    }
}
