
# Environment Configuration and Initial Login Tests

## Overview

The Playwright project uses environment-based configuration to execute Sauce Demo login tests across different environments and browsers.

The implementation consists of the following components:

| Component | Responsibility |
|---|---|
| `src/config/environments.ts` | Defines supported environment names and their default settings. |
| `src/core/env.ts` | Selects the environment, applies environment-variable overrides, validates the base URL, and returns runtime configuration. |
| `playwright.config.ts` | Loads environment variables using `dotenv/config` and passes the resolved URL to Playwright through `use.baseURL`. |
| `tests/fixtures.ts` | Provides Sauce Demo credentials and reusable test fixtures. |
| `src/pages/` | Contains page objects that encapsulate locators and UI interactions. |
| `tests/saucedemo/login.spec.ts` | Contains the initial Sauce Demo login test scenarios. |

The project currently supports three browser projects:

- Chromium
- Firefox
- WebKit

---

## 1. Environment Configuration

### Supported Environments

Set `TEST_ENV` to select the target environment.

Supported values:

- `dev`
- `qa`
- `uat`

If `TEST_ENV` is not specified, `loadEnv()` defaults to `qa`.

The current defaults in `src/config/environments.ts` are:

| Environment | Default URL | Default User ID |
|---|---|---|
| `dev` | `https://www.saucedemo.com/` | `standard_user` |
| `qa` | `https://qa.example.com/` | `qa-test-user` |
| `uat` | `https://uat.example.com/` | `uat-test-user` |

**Note:** The QA and UAT URLs are placeholders and must be replaced with the actual environment URLs before executing tests against those environments.

### Environment Variable Resolution

`src/core/env.ts` applies the following configuration rules:

| Variable | Description | Default / Behavior |
|---|---|---|
| `TEST_ENV` | Selects the target environment. | Defaults to `qa`. |
| `BASE_URL` | Overrides the selected environment's default URL. | Uses the environment default when not provided. |
| `TEST_USER_ID` | Overrides the selected environment's default user ID. | Uses the environment default when not provided. |
| `CI` | Identifies CI execution. | Converted into the `isCi` boolean. |

Additional validation rules:

- `BASE_URL` must be an absolute HTTP or HTTPS URL.
- The resolved URL is normalized with a trailing slash.
- `BASE_URL` takes precedence over the URL defined in `environments.ts`.
- Playwright uses the resolved `baseUrl` for navigation.
- Using `page.goto('/')` navigates to the selected base URL.

### Important: Environment User ID vs. Sauce Demo Accounts

Although `environments.ts` defines a `userId`, the current login fixture does not use it.

The Sauce Demo login fixture reads its credentials separately from:

- `SAUCE_USER`
- `SAUCE_PASSWORD`
- `SAUCE_LOCKED_USER`

This keeps the standard and locked-out test accounts explicit.

The project standard is to source configuration values from environment variables rather than hardcoding them in source files. Environment-specific defaults should therefore be externalized where applicable.

---

## 2. Local `.env` Setup

Create a `.env` file in the repository root, alongside `package.json`.

### Example `.env` Configuration

```env
TEST_ENV=dev
BASE_URL=https://www.saucedemo.com/

SAUCE_USER=*******
SAUCE_PASSWORD=*******
SAUCE_LOCKED_USER=locked_out_user
```

### Loading Environment Variables

`playwright.config.ts` imports `dotenv/config`, which automatically loads the root `.env` file into `process.env` before `loadEnv()` executes.

Example:

```typescript
import 'dotenv/config';
```

The environment configuration module then resolves the selected environment and applies any explicit environment-variable overrides.

The Sauce Demo fixtures read the required credentials from `process.env`.

If a required credential is missing, the fixture throws an error instead of silently continuing with invalid configuration.

### Git Ignore and Credential Security

Never commit `.env` files or store real credentials in source files or documentation.

Update the repository's `.gitignore` with the following rules:

```gitignore
.env
.env.*
!.env.example
```

These rules:

- Ignore the root `.env` file.
- Ignore environment-specific files such as `.env.dev` and `.env.qa`.
- Allow `.env.example` to be committed as a safe configuration template.

Create an optional `.env.example` file containing blank values or clearly fake placeholders:

```env
TEST_ENV=dev
BASE_URL=

SAUCE_USER=
SAUCE_PASSWORD=
SAUCE_LOCKED_USER=
```

Each developer should create their own local `.env` file.

For CI/CD execution, credentials should be injected through the pipeline's secret-management mechanism rather than committed to the repository.

---

## 3. Running Tests Against an Environment

All commands should be executed from the repository root.

### Run Tests Against Development

In PowerShell:

```powershell
$env:TEST_ENV = "dev"

npx playwright test tests/saucedemo/login.spec.ts --project=chromium
```

This executes the login spec against the development environment using Chromium.

### Run Tests Against QA with an Explicit URL Override

```powershell
$env:TEST_ENV = "qa"
$env:BASE_URL = "https://your-qa-url.example/"

npx playwright test tests/saucedemo/login.spec.ts
```

**Important:** `BASE_URL` takes precedence over the URL configured in `environments.ts`.

The same environment-variable approach can be used for UAT.

### Browser Project Selection

The current Playwright configuration defines three browser projects:

| Project | Browser |
|---|---|
| `chromium` | Chromium |
| `firefox` | Firefox |
| `webkit` | WebKit |

To execute tests in a specific browser:

```bash
npx playwright test tests/saucedemo/login.spec.ts --project=chromium
```

To execute tests across all configured browser projects:

```bash
npx playwright test tests/saucedemo/login.spec.ts
```

When `--project` is omitted, Playwright runs the spec against all three configured browser projects.

---

## 4. Initial Login Tests

The initial login scenarios are implemented in:

`tests/saucedemo/login.spec.ts`

The spec covers two user-visible behaviors.

### Scenario 1: Successful Login

**Test objective:** Verify that a standard user can successfully authenticate and access the inventory page.

Expected behavior:

1. Open the Sauce Demo login page.
2. Enter valid standard-user credentials.
3. Submit the login form.
4. Verify that the Products heading is visible on the inventory page.

### Scenario 2: Locked-Out User Login

**Test objective:** Verify that a locked-out user cannot authenticate.

Expected behavior:

1. Open the Sauce Demo login page.
2. Enter locked-out-user credentials.
3. Submit the login form.
4. Verify that an appropriate error message is displayed.
5. Verify that the user remains on the login page.

### Fixtures and Page Object Model

The spec uses the following fixtures from `tests/fixtures.ts`:

- `loginPage`
- `inventoryPage`
- `sauceUsers`

Page objects encapsulate locators and UI interactions, keeping the test specifications clean and maintainable.

#### LoginPage

Responsible for:

- Login form locators.
- Opening the login page using `open()`.
- Performing login interactions using `logIn()`.

Locator strategies:

- Username and password fields use `getByPlaceholder()`.
- Login button uses a role-based locator.
- Locked-out error uses a role-based locator.

#### InventoryPage

Responsible for:

- Exposing the Products heading.
- Supporting successful-login assertions.

### Assertion Strategy

Assertions use Playwright's retrying `expect` matchers.

This ensures that assertions automatically wait for the expected UI state instead of relying on fixed delays.

Avoid using unnecessary fixed waits such as:

```typescript
await page.waitForTimeout(5000);
```

Prefer:

```typescript
await expect(inventoryPage.productsHeading).toBeVisible();
```

This improves test stability and reduces unnecessary execution time.

---

## 5. Repeating the Login Tests

To validate test stability, repeat the login spec three times across every configured browser project.

Execute:

```bash
npx playwright test tests/saucedemo/login.spec.ts --repeat-each=3
```

This executes both login scenarios three times in each configured browser project.

With three browser projects and two test scenarios:

- 2 test scenarios
- 3 repetitions per scenario
- 3 browser projects

**Total: 18 test executions.**

This is useful for identifying intermittent failures and evaluating test reliability across browsers.

---

## 6. Project Execution Summary

| Requirement | Command |
|---|---|
| Run login tests in Chromium | `npx playwright test tests/saucedemo/login.spec.ts --project=chromium` |
| Run login tests in all browsers | `npx playwright test tests/saucedemo/login.spec.ts` |
| Repeat login tests three times | `npx playwright test tests/saucedemo/login.spec.ts --repeat-each=3` |
| Run all project tests | `npx playwright test` |

---

## 7. Best Practices

- Keep credentials and sensitive configuration outside source code.
- Never commit `.env` or environment-specific secret files.
- Maintain `.env.example` as a safe configuration template.
- Use environment variables to select execution environments.
- Validate mandatory environment variables before executing tests.
- Keep environment resolution centralized in `src/core/env.ts`.
- Keep UI locators and interactions inside page objects.
- Keep test specifications focused on business behavior.
- Prefer Playwright's retrying assertions over fixed waits.
- Execute tests across Chromium, Firefox, and WebKit to improve cross-browser confidence.
- Use CI/CD secrets for credentials in automated pipeline execution.

---

## 8. Expected Project Structure

```text
playwright-project/
│
├── .env                       # Local environment variables (not committed)
├── .env.example               # Safe environment template (committed)
├── .gitignore
├── package.json
├── playwright.config.ts
│
├── src/
│   ├── config/
│   │   └── environments.ts
│   │
│   ├── core/
│   │   └── env.ts
│   │
│   └── pages/
│       ├── login.page.ts
│       └── inventory.page.ts
│
└── tests/
    ├── fixtures.ts
    │
    └── saucedemo/
        └── login.spec.ts
```

---

**End of Documentation**
