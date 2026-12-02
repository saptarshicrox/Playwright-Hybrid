
# Playwright Test Execution Guide

All commands must be executed from the repository root.

The current Playwright configuration defines three browser projects:

- Chromium
- Firefox
- WebKit

---

## 1. Run Tests

### Run All Tests

Execute all tests across every configured browser project:

```bash
npx playwright test
```

### Run a Specific Spec

```bash
npx playwright test tests/saucedemo/login.spec.ts
```

### Run Tests in a Directory

```bash
npx playwright test tests/saucedemo
```

---

## 2. Run Tests Against a Specific Browser

Use the `--project` option to select the browser.

**Chromium:**

```bash
npx playwright test --project=chromium
```

**Firefox:**

```bash
npx playwright test --project=firefox
```

**WebKit:**

```bash
npx playwright test --project=webkit
```

### Combine a Spec and Browser Project

To execute a specific spec against a particular browser:

```bash
npx playwright test tests/saucedemo/login.spec.ts --project=chromium
```

---

## 3. Repeat Tests

Repeating tests helps identify intermittent failures and evaluate test stability.

### Repeat Across All Configured Browsers

Repeat the login spec three times across Chromium, Firefox, and WebKit:

```bash
npx playwright test tests/saucedemo/login.spec.ts --repeat-each=3
```

### Repeat in a Specific Browser

Repeat the login spec three times in Chromium only:

```bash
npx playwright test tests/saucedemo/login.spec.ts --project=chromium --repeat-each=3
```

---

## 4. Run Tests by Title or Tag

Playwright supports filtering tests using the `--grep` and `--grep-invert` options.

### Run Tests by Title

Run tests whose title contains `standard_user`:

```bash
npx playwright test --grep "standard_user"
```

### Run Tests by Tag

Run tests tagged with `@smoke`:

```bash
npx playwright test --grep "@smoke"
```

### Exclude Tests by Tag

Exclude tests tagged with `@regression`:

```bash
npx playwright test --grep-invert "@regression"
```

---

## 5. Choose How Tests Run

Playwright provides multiple execution modes for debugging and interactive test development.

### Run with Visible Browser Windows

Launch browsers in headed mode:

```bash
npx playwright test --headed
```

### Open Interactive UI Mode

Launch Playwright's interactive UI mode:

```bash
npx playwright test --ui
```

### Run with the Playwright Debugger

Execute tests in debug mode:

```bash
npx playwright test --debug
```

### Limit Execution to One Worker

Run tests sequentially using a single worker:

```bash
npx playwright test --workers=1
```

---

## 6. Select the Environment

The root `.env` file is automatically loaded by the Playwright configuration using `dotenv/config`.

Use PowerShell to select the target environment before executing tests.

### Run Against Development

```powershell
$env:TEST_ENV = "dev"
npx playwright test
```

### Run Against QA with a Custom URL

```powershell
$env:TEST_ENV = "qa"
$env:BASE_URL = "https://your-qa-url.example/"

npx playwright test
```

**Important:**

- `TEST_ENV` selects the target environment.
- `BASE_URL` overrides the URL configured for the selected environment.
- Environment variables set through PowerShell apply to the current PowerShell session.

---

## 7. Inspect Test Results

### List Discovered Tests Without Executing Them

Use `--list` to see which tests Playwright discovers:

```bash
npx playwright test --list
```

### Open the HTML Report

After test execution, open the generated HTML report:

```bash
npx playwright show-report
```

The report provides an overview of test execution, including:

- Passed tests
- Failed tests
- Skipped tests
- Execution duration
- Error details
- Test steps and attachments, when available

---

## 8. Available NPM Scripts

The project also provides the following npm scripts for commonly used Playwright commands:

| NPM Script | Purpose |
|---|---|
| `npm test` | Run the Playwright test suite. |
| `npm run test:headed` | Execute tests with visible browser windows. |
| `npm run test:debug` | Execute tests in Playwright debug mode. |
| `npm run test:report` | Open the Playwright HTML report. |

Execute an npm script using:

```bash
npm test
```

For example, to run tests in headed mode:

```bash
npm run test:headed
```

---

## 9. Quick Command Reference

| Requirement              | Command                                             |
|--------------------------|-----------------------------------------------------|
| Run all tests            | `npx playwright test`                               |
| Run a specific spec      | `npx playwright test tests/saucedemo/login.spec.ts` |
| Run a directory          | `npx playwright test tests/saucedemo`               |
| Run Chromium with headed | `npx playwright test --project=chromium --headed`   |
| Run Firefox              | `npx playwright test --project=firefox`             |
| Run WebKit               | `npx playwright test --project=webkit`              |
| Repeat tests three times | `npx playwright test --repeat-each=3`               |
| Filter by title          | `npx playwright test --grep "standard_user"`        |
| Run smoke tests          | `npx playwright test --grep "@smoke"`               |
| Exclude regression tests | `npx playwright test --grep-invert "@regression"`   |
| Run headed               | `npx playwright test --headed`                      |
| Open UI mode             | `npx playwright test --ui`                          |
| Run debugger             | `npx playwright test --debug`                       |
| Use one worker           | `npx playwright test --workers=1`                   |
| List discovered tests    | `npx playwright test --list`                        |
| Open HTML report         | `npx playwright show-report`                        |

---

**End of Test Execution Guide**
    