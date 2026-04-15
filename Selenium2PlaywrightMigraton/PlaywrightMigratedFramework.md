# Migration Plan: Selenium to Playwright

## 1. Overview
This document outlines the strategy for migrating the Selenium test suite `testng_vwo_retry_prop_improved_pom_part4.xml` (which executes `TestVWOLogin_04_Retry_Prop_Improved_POM.java`) to the Advanced Playwright Framework. 

**Target Test Case Repository:** `PlaywrightMigratedFramework` (to be created as the destination for our migrated code, utilizing the base of the `Advance-Playwright-framework`).

### Addressing Core Architecture Questions:
*   **Reporting (Allure vs Custom):** While Selenium used Allure, the Advanced Playwright framework already contains a `CustomTTAReporter.ts` alongside standard HTML/JSON Playwright reporters. We will utilize this existing `CustomTTAReporter` instead of installing Allure manually, honoring the advanced framework's built-in capabilities.
*   **Parallel Testing:** Yes! Playwright supports out-of-the-box parallel execution. The `playwright.config.ts` is explicitly configured with `fullyParallel: true` and `workers: process.env.CI ? 2 : 3`, meaning tests will run concurrently significantly faster than standard TestNG.
*   **POM vs Page Factory:** Playwright strictly utilizes the **Page Object Model (POM)**. The *"Page Factory"* concept (`@FindBy` annotations, `PageFactory.initElements()`) is a Selenium-exclusive mechanism for resolving stale element exceptions. Playwright handles automatic waiting and element resolution natively via `Locators`, meaning we just write pure POM locators using arrow functions (e.g., `loginButton = () => this.page.locator('button')`).
*   **Multiple Environments:** Supported! Just like Selenium used `PropertiesReader` and `data.properties`, Playwright utilizes `dotenv`. The `playwright.config.ts` uses `baseURL: process.env.BASE_URL`. We can effortlessly run multiple environments by passing different `.env` files (e.g., `.env.qa`, `.env.prod`) at runtime.
*   **Test Data (Apache POI vs Native JSON):** In Selenium, `Apache POI` is required to read Excel files. In Playwright (and modern JS/TS frameworks), there's no need for bulky external libraries like Apache POI. We will use native built-in `.json` test data files and standard TypeScript `import data from '../testdata/logindata.json'` statements. It is infinitely faster and universally supported.
*   **CI/CD (Jenkinsfile):** The Advanced framework already ships with a robust `Jenkinsfile`! It uses the `mcr.microsoft.com/playwright:v1.40.0-jammy` Docker image as its Jenkins agent. It handles dependencies, artifact archiving (reports, screenshots), passing credentials (`BASE_URL`), and dynamic parameters to trigger tests (smoke vs regression, browser selection). We will copy this directly into your migrated project.
*   **Locator Strategies:** When migrating from Selenium (`By.xpath` or `By.id`), we will prioritize Playwright's resilient user-facing locators where possible: `getByRole`, `getByText`, or `getByTestId`. However, standard `.locator('#id')` or `.locator('//xpath')` string selectors are fully supported via the `.locator()` API.
*   **Test Artifacts:** Instead of relying entirely on your custom Selenium `ScreenshotListener`, the Playwright configuration natively outputs and archives:
    *   **Trace Viewers** (`trace: 'retain-on-failure'`): A unique timeline recording of the DOM, network, and console.
    *   **Videos** (`video: 'retain-on-failure'`): Screen recordings of the test execution.
    *   **Screenshots** (`screenshot: 'only-on-failure'`).
    *   **HTML & JSON Results** output into the `test-results/` and `playwright-report/` directories.

## 2. Test Case Analysis
**Selenium Source:** `TestVWOLogin_04_Retry_Prop_Improved_POM.java`

*   **Behavior Check:** The test case simulates a pass/fail scenario to trigger and test the retry mechanism.
    *   `testFail()` navigates to `https://app.vwo.com` and explicitly fails via `Assert.assertTrue(false);`
    *   `testPass()` navigates to `https://app.vwo.com`, calls `TakeScreenShot.takeScreenshot()`, and passes via `Assert.assertTrue(true);`
*   **Retry Logic:** Handled via TestNG's `@Test(retryAnalyzer = RetryAnalyzer.class)` and `<listener class-name="...RetryListener">` in the `testng.xml`.
*   **Data Driven/Properties:** While the name suggests "Prop", this specific file hardcodes the URL `https://app.vwo.com` rather than using `PropertiesReader`.
*   **Logging:** Uses `LogManager.getLogger` (Log4j2).
*   **Reporting:** Allure `@Owner` and `@Description` annotations.

## 3. Java to TypeScript Equivalent Mapping
The table below maps the existing Selenium dependencies to their Playwright equivalents in the new Advanced Framework:

| Selenium/Java Component | Playwright/TypeScript Equivalent | Notes |
| :--- | :--- | :--- |
| `TestVWOLogin_04_Retry_Prop_Improved_POM.java` | `tests/vwo/login.spec.ts` | Test specs are written in TypeScript using `@playwright/test`. |
| `testng_vwo_retry_prop_improved_pom_part4.xml` | `playwright.config.ts` | Test configuration, suite definitions, retries, and runner settings are located in the Playwright config file. |
| `RetryAnalyzer.class` & `RetryListener.class` | Built-in `retries` parameter | In `playwright.config.ts`, `retries: process.env.CI ? 2 : 0` handles this automatically. No custom class needed. |
| `DriverManager.java` / `CommonToAllTest.java` | Playwright Core `page`/`browser` fixtures | Playwright manages isolated browser contexts out of the box per test. No custom driver managers are needed. |
| `TakeScreenShot.java` / `ScreenshotListener.java` | Built-in `screenshot` configuration | In `playwright.config.ts`, `screenshot: 'only-on-failure'` handles automated screenshots. Alternatively, `await page.screenshot()` can be used. |
| Log4j (`LogManager.getLogger`) | `console.log` / internal logging module | Custom logger from the Advanced Framework (e.g., inside `utils/logger.ts` or basic console logs with Playwright tracing). |
| `Assert` (TestNG) / `assertThat` (AssertJ) | `expect(page)` | Playwright provides web-first async assertions (e.g., `expect(page).toHaveTitle()`). |
| Allure Annotations (`@Owner`, `@Description`) | `test.info().annotations` & Allure Reporter | Playwright has robust Allure integration (`allure-playwright` reporter). |
| `PropertiesReader.java` (data.properties) | `process.env` / `.env` / `testdata/` | Data will be provided via `.env` file or custom JSON config data files depending on the framework standard. |

## 4. Migration Order & Strategy

We will follow a bottom-up approach to ensure foundational dependencies are ready before writing the test spec.

### Phase 1: Environment & Tooling (Config)
1.  **Repository Setup:** Copy the `Advance-Playwright-framework` base into the new `PlaywrightMigratedFramework` folder.
2.  **Configuration Check:** Verify `playwright.config.ts` has the following enabled:
    *   Retry mechanic (`retries: 2`).
    *   Screenshots on failure (`screenshot: 'only-on-failure'`).
    *   Allure reporting configuration.

### Phase 2: Page Objects (Pages)
1.  **Create Login Page:** Create `src/pages/VWOLoginPage.ts`. 
2.  **Migration:** Since `TestVWOLogin_04...` is essentially an empty test focusing on the retry listener, we can either:
    *   Build out a real Login POM (Selectors, actions for VWO login) just in case.
    *   Or, accurately reproduce the stubbed test's logic.
3.  **Result:** Ensure we have a `navigate()` method mapping to `getDriver().get()`.

### Phase 3: Modules/Fixtures
1.  **Fixtures:** Verify that `src/fixtures/` has a fixture mapping for our page objects so we can easily inject `VWOLoginPage` into the tests.

### Phase 4: Test Implementation (Tests)
1.  **Create Spec:** Create `src/tests/vwo/login.retry.spec.ts`.
2.  **Translate Pass/Fail logic:** 
    *   Replicate `testFail()` using `expect(true).toBeFalsy()` to force the retry.
    *   Replicate `testPass()` capturing a manual screenshot.
3.  **Annotations:** Apply Allure descriptions through `test.info().annotations.push(...)`.

### Phase 5: Verification
1.  Run the spec using `npx playwright test src/tests/vwo/vwo-login.retry.spec.ts --project=chromium`.
2.  Verify in the console/reports that the Playwright test runner naturally retried the failed test based on the global suite configuration, effectively eliminating the need for `RetryAnalyzer.java`.

---

## 5. Complete Migration File Inventory

### Files CREATED (New VWO-specific code)

| # | Selenium Java Source | → Playwright TypeScript Target | Layer |
|---|---|---|---|
| 1 | `pages/vwo/improved_POM/LoginPage.java` + `normal_POM/LoginPage.java` + `LoginPage_PF.java` | `src/pages/vwo/VWOLoginPage.ts` | Page |
| 2 | `pages/vwo/improved_POM/DashBoardPage.java` + `normal_POM/DashBoardPage.java` | `src/pages/vwo/VWODashboardPage.ts` | Page |
| 3 | *(new barrel export)* | `src/pages/vwo/index.ts` | Page |
| 4 | Login flow logic from all test classes | `src/modules/VWOLoginModule.ts` | Module |
| 5 | `data.properties` & `TestData.xlsx` | `src/testdata/vwo-users.json` | TestData |
| 6 | *(new type definitions)* | `src/testdata/vwo-types.ts` | TestData |
| 7 | `TestVWOLogin_04_Retry_Prop_Improved_POM.java` | `src/tests/vwo/vwo-login.retry.spec.ts` | Test |
| 8 | `TestVWOLogin_01/02/03_*.java` + `TestVWOLogin_PF.java` | `src/tests/vwo/vwo-login.spec.ts` | Test |
| 9 | `TestVWOLogin_05_TakeScreen_Retry_Prop_Improved_POM.java` | `src/tests/vwo/vwo-login.screenshot-retry.spec.ts` | Test |
| 10 | `DataDrivenTesting.java` | `src/tests/vwo/vwo-login.ddt.spec.ts` | Test |

### Files MODIFIED (Wiring into existing framework)

| # | File | Change |
|---|---|---|
| 1 | `src/pages/index.ts` | Added VWO barrel exports |
| 2 | `src/modules/index.ts` | Added VWOLoginModule export |
| 3 | `src/fixtures/index.ts` | Added `vwoLoginPage`, `vwoDashboardPage`, `vwoLoginModule` fixtures |
| 4 | `playwright.config.ts` | Changed local `retries: 0` → `retries: 3` (matches RetryAnalyzer maxRetryCount) |
| 5 | `.env` | Added `VWO_URL`, `VWO_USERNAME`, `VWO_PASSWORD`, etc. |

### Files ELIMINATED (No Playwright equivalent needed)

| # | Selenium Java File | Reason |
|---|---|---|
| 1 | `DriverManager.java` | Playwright manages browser lifecycle automatically via fixtures |
| 2 | `DriverManagerTL.java` | Playwright isolates browser contexts per test (no ThreadLocal needed) |
| 3 | `CommonToAllTest.java` | `@BeforeMethod`/`@AfterMethod` replaced by Playwright's fixture system |
| 4 | `CommonToAllPage.java` | Base class wrappers for click/fill/getText violate strict rules — Playwright locators handle this natively |
| 5 | `RetryAnalyzer.java` | Replaced by `retries: 3` in `playwright.config.ts` |
| 6 | `RetryListener.java` | Replaced by `retries: 3` in `playwright.config.ts` |
| 7 | `ScreenshotListener.java` | Replaced by `screenshot: 'only-on-failure'` in `playwright.config.ts` |
| 8 | `TakeScreenShot.java` | Replaced by `page.screenshot()` API |
| 9 | `PropertiesReader.java` | Replaced by `dotenv` + `process.env` |
| 10 | `WaitHelpers.java` | Playwright auto-waits — NO manual waits needed |
| 11 | `UtilExcel.java` | Replaced by native JSON imports |
| 12 | `testng_vwo_retry_prop_improved_pom_part4.xml` | Replaced by `playwright.config.ts` |
| 13 | `pom.xml` | Replaced by `package.json` |
| 14 | `log4j2.xml` | Replaced by framework's `Logger.ts` utility |

## 6. Build Status

✅ **TypeScript compilation: PASSED** (`npx tsc --noEmit` — exit code 0, zero errors)

## 7. How to Run

```bash
# Install dependencies
cd PlaywrightMigratedFramework
npm install

# Run ONLY the migrated VWO test
npx playwright test src/tests/vwo/vwo-login.retry.spec.ts --project=chromium

# Run headed (visible browser)
npx playwright test src/tests/vwo/vwo-login.retry.spec.ts --project=chromium --headed

# View the report
npx playwright show-report
```
