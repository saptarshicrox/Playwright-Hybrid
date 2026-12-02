Turn this into a README.md file for a Playwright Hybrid project.|
To set up a local Playwright automation environment from scratch on either Windows or macOS, follow these steps in order.

Step 1: Install Node.js & npm (via NVM)

Using a Node Version Manager (NVM) is recommended so you can easily switch Node.js versions across projects without permission errors.

Platform	Installation Steps
Windows	1. Uninstall any existing standalone Node.js installations.
2. Open PowerShell or Command Prompt and run:
   winget install CoreyButler.NVMforWindows
   (Or download nvm-setup.exe from the NVM for Windows Releases page).
3. Close and reopen your terminal as Administrator.
4. Install and activate the Long-Term Support (LTS) version:
   nvm install lts
   nvm use lts
   macOS	1. Open the Terminal app.
2. Install NVM using the official install script:
   curl -o- https://githubusercontent.com | bash
3. Close and reopen Terminal (or run source ~/.zshrc).
4. Install and set the LTS version as default:
   nvm install --lts
   nvm alias default 'lts/*'

Verify your installation (both OS):
bash
node -v   # Should print a version like v22.x.x or v24.x.x
npm -v    # Should print a version like 10.x.x or 11.x.x

# Playwright Hybrid Project

# Overview of env.ts file

Fail-Fast Validation (BASE_URL)

• Missing check: If BASE_URL isn't set in your .env file or CI environment, it throws a clear, actionable error right away rather than letting tests fail later with confusing navigation errors.
• URL format check: Passing raw into new URL(raw) guarantees the string is a valid, full URL (like https://example.com) and not a typo or partial path.

2. Trailing Slash Normalization (baseUrl)

• Why it matters: In JavaScript/Playwright URL resolution, a missing trailing slash can accidentally strip the last path segment.
• For example, new URL('inventory.html', 'https://example.com') resolves to https://example.com (dropping /app).
• Normalizing to https://example.com ensures page.goto('inventory.html') reliably resolves to https://example.com.

3. CI Environment Detection (isCi)

• Converts process.env.CI into a clean boolean (true or false).
• Your playwright.config.ts typically uses this flag to toggle CI-specific behavior—such as enabling retries, running headless, using fewer workers, or failing on test.only (forbidOnly: env.isCi).

4. Type Safety & Testability

• readonly interface: Prevents test files from accidentally mutating env.baseUrl mid-run.
• Default parameter (source = process.env): Reads real environment variables by default, while allowing you to pass mock objects into loadEnv({ BASE_URL: '...' }) if you ever unit-test the helper itself.


# Overview of eslint.config.mjs file


1. Global Ignores

• What it does: Tells ESLint to skip node_modules and Playwright’s auto-generated output folders (playwright-report, test-results, blob-report).
• Why it matters: Prevents ESLint from wasting time scanning third-party code or generated HTML/JSON reports.

2. Base + Type-Aware TypeScript Rules

• What it does: Connects ESLint directly to your tsconfig.json (projectService: true) so it understands actual TypeScript types, not just syntax.
• Key rules enforced:
• no-floating-promises & no-misused-promises: Catches forgotten await keywords on async Playwright calls—the #1 cause of flaky or false-positive tests.
• no-explicit-any: Forces strict typing instead of bypassing TypeScript with any.

3. Playwright Best Practices (tests/** & src/**)

• What it does: Applies recommended rules from eslint-plugin-playwright to both your test specs and your helper/page-object files.
• Key rules enforced: Blocks anti-patterns like test.only, page.pause(), and hard-coded sleeps (playwright/no-wait-for-timeout), nudging you toward Playwright's auto-waiting assertions.

4. Enforcing Page Object Model (tests/** only)

• What it does: Enables playwright/no-raw-locators inside your tests/ folder, while leaving it allowed in src/.
• Why it matters: Strictly enforces architectural separation—all page.locator(), getByRole(), or getByTestId() selectors must live inside Page Objects (src/), keeping your test files (tests/) clean and readable.

5. Named Exports Only (src/** only)

• What it does: Blocks export default inside src/.
• Why it matters: Forces consistent export class LoginPage syntax so imports across your project use exact, predictable names.

6. Plain JS/MJS Fallback

• What it does: Turns off TypeScript type-checking rules for .js, .mjs, and .cjs files (including this config file itself).
• Why it matters: Prevents ESLint from crashing with parsing errors on configuration scripts that aren't included in your tsconfig.json

# Usecases of eslint


1. Prevents "Silent" Test Failures (Missing await)

• The problem: Playwright commands are asynchronous. If you forget await before page.click() or expect(locator).toBeVisible(), the test might pass instantly without actually waiting for the action or assertion to finish.
• How ESLint helps: Rules like no-floating-promises and Playwright-specific checks immediately flag un-awaited actions and assertions in your editor.

2. Eliminates Flaky Tests

• The problem: Using hard-coded pauses like page.waitForTimeout(5000) or brittle CSS/XPath selectors makes tests slow and prone to random failures.
• How ESLint helps: It warns against anti-patterns (no-wait-for-timeout, no-force-option) and nudges you toward Playwright’s built-in auto-waiting assertions (prefer-web-first-assertions) and user-facing locators (getByRole, getByText).

3. Catches Leftover Debugging Code

• The problem: Accidentally pushing test.only(...) or page.pause() to your repository can skip your entire test suite in CI/CD or hang the pipeline indefinitely.
• How ESLint helps: Rules like no-focused-test and no-page-pause block these from slipping into commits.

4. Keeps Your Test Suite Maintainable

• Enforces consistency: Ensures everyone on the team formats page objects, hooks, and assertions the same way.
• Catches unused code: Flags unused variables, imports, or redundant async functions so test files stay clean as the suite grows.


//  Why use dotenv?
   Imagine you have a Playwright automation framework that runs against three environments:
- QA: https://qa.example.com
- Staging: https://staging.example.com
- Production: https://example.com
  Without dotenv, you might hardcode URLs and credentials into your test scripts.

With dotenv, you can externalize these values and access them wherever needed.
2. Installing dotenv
   npm install dotenv


3. Create a .env file
   In your Playwright project root:

.env
BASE_URL=https://qa.example.com

USERNAME=testuser
PASSWORD=TestPassword123

API_KEY=your_api_key
ENV=QA


This file stores configuration separately from your test code.
4. Load dotenv in Playwright
   There are two common approaches.

Approach A: Load it in playwright.config.ts (recommended)
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
use: {
baseURL: process.env.BASE_URL,
},
});


Now Playwright can access the environment variables.



Refer to environment-and-login.md for more details on setting up your .env file and using environment variables in your Playwright tests.
Refer to test-execution-guide.md for instructions on running tests against different environments and inspecting test results.
