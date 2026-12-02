# Playwright Hybrid Automation Project

A TypeScript-based Playwright hybrid automation framework with environment-driven configuration, reusable test architecture, and code-quality checks.

This guide explains how to prepare a local development environment on Windows or macOS, install project dependencies, configure environment variables, and understand the framework's environment and ESLint configuration.

## Table of Contents

- [Prerequisites](#prerequisites)
- [1. Install Node.js and npm using NVM](#1-install-nodejs-and-npm-using-nvm)
    - [Windows](#windows)
    - [macOS](#macos)
    - [Verify the installation](#verify-the-installation)
- [2. Set up the project](#2-set-up-the-project)
- [3. Configure environment variables with dotenv](#3-configure-environment-variables-with-dotenv)
- [4. Environment configuration: `env.ts`](#4-environment-configuration-envts)
- [5. ESLint configuration: `eslintconfigmjs`](#5-eslint-configuration-eslintconfigmjs)
- [6. Why ESLint matters in this project](#6-why-eslint-matters-in-this-project)
- [7. Related documentation](#7-related-documentation)

## Prerequisites

Before setting up the project, ensure you have:

- Git installed.
- A terminal: PowerShell or Command Prompt on Windows, or Terminal on macOS.
- Access to the project repository.
- Permission to install software on your machine.

Node.js and npm will be installed through NVM in the steps below.

## 1. Install Node.js and npm using NVM

Using a Node Version Manager (NVM) is recommended because it allows you to switch Node.js versions between projects and helps avoid permission issues associated with managing Node.js installations directly.

### Windows

1. Uninstall any existing standalone Node.js installation to avoid conflicts.
2. Open PowerShell or Command Prompt and install NVM for Windows:

   ```powershell
   winget install CoreyButler.NVMforWindows
   ```

   Alternatively, download and run `nvm-setup.exe` from the [NVM for Windows releases](https://github.com/coreybutler/nvm-windows/releases) page.

3. Close and reopen your terminal. If required by your installation, run it as Administrator.
4. Install and activate the latest LTS release:

   ```powershell
   nvm install lts
   nvm use lts
   ```

### macOS

1. Open the Terminal application.
2. Install NVM using the official installation script:

   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
   ```

3. Close and reopen Terminal so the shell configuration is reloaded. If needed, source the appropriate configuration file:

   ```bash
   source ~/.zshrc
   ```

   If you use Bash, the configuration file may instead be `~/.bashrc` or `~/.bash_profile`.

4. Install the latest Node.js LTS release and set it as the default:

   ```bash
   nvm install --lts
   nvm alias default 'lts/*'
   ```

### Verify the installation

Run these commands on either operating system:

```bash
node -v
npm -v
```

The commands should print the installed Node.js and npm versions. The exact version numbers depend on the current LTS release.

## 2. Set up the project

Run the following commands from the repository root.

1. Clone the repository if you have not already done so:

   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. Install the dependencies declared in `package-lock.json`:

   ```bash
   npm ci
   ```

3. Install the Playwright browser binaries required by the project:

   ```bash
   npx playwright install
   ```

   On Linux, if browser operating-system dependencies are missing, you may need:

   ```bash
   npx playwright install --with-deps
   ```

4. Create and configure your local `.env` file as described in the next section.

> **Note:** Use `npm ci` when the repository includes a `package-lock.json`. It installs the locked dependency versions and is suitable for repeatable local and CI builds.

## 3. Configure environment variables with dotenv

### Why use dotenv?

A Playwright automation framework may need to run against multiple environments, such as:

| Environment | Example URL |
|---|---|
| QA | `https://qa.example.com` |
| Staging | `https://staging.example.com` |
| Production | `https://example.com` |

Without environment-based configuration, URLs, usernames, passwords, and API keys may end up hardcoded in test scripts.

`dotenv` loads values from a local `.env` file into Node.js `process.env`. Tests and configuration modules can then read those values without embedding them in source code.

### Install dotenv

If it is not already listed in the project's dependencies, install it:

```bash
npm install dotenv
```

### Create a root `.env` file

Create `.env` in the repository root, alongside `package.json`.

Example:

```env
TEST_ENV=dev
BASE_URL=https://www.saucedemo.com/

SAUCE_USER=standard_user
SAUCE_PASSWORD=secret_sauce
SAUCE_LOCKED_USER=locked_out_user
```

Use the variable names expected by the project's configuration and fixtures. The example above uses the Sauce Demo variables documented by this project.

### Load dotenv in Playwright

The recommended approach is to load dotenv once in `playwright.config.ts`, before environment configuration is evaluated.

```typescript
import 'dotenv/config';
```

For example:

```typescript
import 'dotenv/config';
import { defineConfig } from '@playwright/test';
import { loadEnv } from './src/core/env';

const env = loadEnv();

export default defineConfig({
  use: {
    baseURL: env.baseUrl,
  },
});
```

The example assumes that `loadEnv()` is exported from `src/core/env.ts` and returns a `baseUrl` property. Keep the import path and property names aligned with the actual project implementation.

Once dotenv has loaded the file, values can be accessed through `process.env`, for example:

```typescript
const baseUrl = process.env.BASE_URL;
```

### Protect credentials

Do not commit `.env` files or place real credentials in source code, README files, or other documentation.

Add these rules to `.gitignore`:

```gitignore
.env
.env.*
!.env.example
```

This ignores the local `.env` file and environment-specific files while allowing a safe `.env.example` template to be committed.

Example `.env.example`:

```env
TEST_ENV=dev
BASE_URL=

SAUCE_USER=
SAUCE_PASSWORD=
SAUCE_LOCKED_USER=
```

Use blank values or clearly fake placeholders in `.env.example`. Each developer should create their own local `.env` file. In CI/CD, inject credentials through the pipeline's secret-management facility.

For the project's specific environment-selection behavior, credential requirements, and login-test setup, see [`environment-and-login.md`](./environment-and-login.md).

## 4. Environment configuration: `env.ts`

The `src/core/env.ts` module centralizes environment selection, validation, and runtime configuration. This avoids scattering environment-specific logic throughout test files.

### Fail-fast validation of `BASE_URL`

The environment loader should fail immediately with a clear, actionable error if `BASE_URL` is missing when it is required.

It should also validate the URL before tests begin. Passing the value to JavaScript's `URL` constructor checks that it is a valid absolute URL, such as `https://example.com`, rather than a partial path or malformed value.

Failing early makes configuration problems easier to diagnose than allowing tests to fail later during navigation.

### Trailing-slash normalization

The resolved base URL should be normalized to include a trailing slash.

This matters because relative URL resolution can produce unexpected results when a base URL represents a path and does not end in `/`.

For example:

```typescript
new URL('inventory.html', 'https://example.com/app').toString();
// https://example.com/inventory.html

new URL('inventory.html', 'https://example.com/app/').toString();
// https://example.com/app/inventory.html
```

Normalizing the base URL helps ensure that relative navigation such as `page.goto('inventory.html')` resolves as intended.

### CI environment detection

The environment loader converts `process.env.CI` into a boolean `isCi` value.

The Playwright configuration can use this flag to apply CI-specific behavior, for example:

- Enabling retries in CI.
- Limiting the number of workers.
- Enforcing headless execution.
- Preventing focused tests with `forbidOnly`.

Example:

```typescript
forbidOnly: env.isCi,
```

The exact CI behavior is determined by `playwright.config.ts`.

### Type safety and testability

A readonly configuration interface helps prevent test code from accidentally changing environment settings during a run.

The environment loader can also accept a source parameter that defaults to `process.env`. This makes it possible to test the loader using mock environment values without changing the actual process environment.

For example:

```typescript
const testEnv = loadEnv({
  TEST_ENV: 'dev',
  BASE_URL: 'https://example.test/',
});
```

The example assumes the loader accepts a compatible environment-source object. Use the exact type and property names implemented in `src/core/env.ts`.

## 5. ESLint configuration: `eslint.config.mjs`

The project's ESLint configuration enforces TypeScript quality, Playwright conventions, and architectural boundaries.

### Global ignores

ESLint skips third-party dependencies and generated output directories, including:

- `node_modules`
- `playwright-report`
- `test-results`
- `blob-report`

This prevents linting from wasting time on generated reports and dependency code.

### Base and type-aware TypeScript rules

The configuration connects ESLint to the TypeScript project using type-aware linting, typically through `projectService: true`.

This allows ESLint to understand TypeScript types rather than checking syntax alone.

Important rules include:

- `no-floating-promises`: Flags promises that are not handled or awaited.
- `no-misused-promises`: Detects promises used in places where they are not appropriate.
- `no-explicit-any`: Discourages bypassing TypeScript's type system with `any`.

These rules are particularly useful in Playwright because browser actions and assertions are asynchronous.

### Playwright best practices for `tests/**` and `src/**`

The recommended rules from `eslint-plugin-playwright` are applied to test specifications and supporting framework code.

They help prevent common anti-patterns, including:

- Focused tests such as `test.only`.
- Debugging pauses such as `page.pause()`.
- Hard-coded waits such as `page.waitForTimeout()`.
- Unnecessary forced interactions.

They also encourage Playwright's auto-waiting behavior, web-first assertions, and user-facing locator strategies.

### Enforcing the Page Object Model in `tests/**`

The `playwright/no-raw-locators` rule is enabled for the `tests/` directory while raw locator usage remains permitted in `src/`, where page objects and other UI abstractions live.

This enforces a separation of responsibilities:

- `src/` contains page objects, locators, and UI interaction methods.
- `tests/` contains test scenarios and assertions expressed through fixtures and page objects.

As a result, test specifications remain focused on behavior rather than implementation details.

### Named exports only in `src/**`

The configuration prevents default exports inside `src/`.

For example, use named exports:

```typescript
export class LoginPage {
  // Page object implementation
}
```

This encourages consistent, explicit imports throughout the project.

### Plain JavaScript and MJS fallback

TypeScript-specific type-checking rules are disabled for `.js`, `.mjs`, and `.cjs` files.

This allows JavaScript configuration files, including `eslint.config.mjs`, to be linted without TypeScript parser errors caused by files that are not part of the TypeScript project.

## 6. Why ESLint matters in this project

ESLint is more than a formatting tool. It helps prevent test defects and keeps the framework maintainable as it grows.

### Prevent silent test failures caused by missing `await`

Playwright actions and assertions are asynchronous. Forgetting `await` can allow a test to finish before an operation or assertion has completed.

Rules such as `no-floating-promises` and Playwright-specific lint checks help flag unhandled asynchronous operations in the editor or during linting.

### Reduce flaky tests

Hard-coded pauses and brittle selectors can make tests slow and unreliable.

The configuration discourages patterns such as:

```typescript
await page.waitForTimeout(5000);
```

Prefer locators and retrying assertions that wait for the expected application state:

```typescript
await expect(page.getByRole('heading', { name: 'Products' }))
  .toBeVisible();
```

Playwright's auto-waiting and web-first assertions generally provide more reliable synchronization than fixed delays.

### Catch leftover debugging code

Accidentally committing `test.only()` can cause other tests to be excluded from execution. Leaving `page.pause()` in a test can interrupt automated execution.

Rules such as `no-focused-test` and `no-page-pause` help prevent these debugging artifacts from reaching the shared repository or CI pipeline.

### Keep the test suite maintainable

ESLint promotes consistency across test specifications, fixtures, page objects, and helper modules.

It can also identify unused imports, unused variables, and unnecessary asynchronous functions, helping keep the codebase clean as the framework expands.

## 7. Related documentation

The following documents provide more detailed instructions for common project workflows:

- [`environment-and-login.md`](./environment-and-login.md) — Setting up `.env`, selecting environments, managing Sauce Demo credentials, and understanding the initial login tests.
- [`test-execution-guide.md`](./test-execution-guide.md) — Running tests against different environments and browser projects, filtering and repeating tests, and inspecting execution results.

---

## Quick Setup Checklist

Use this checklist when preparing a new local development machine:

- [ ] Install Git.
- [ ] Install NVM for Windows or NVM for macOS.
- [ ] Install and activate the Node.js LTS version.
- [ ] Verify `node -v` and `npm -v`.
- [ ] Clone the repository.
- [ ] Run `npm ci` from the repository root.
- [ ] Install the required browsers with `npx playwright install`.
- [ ] Create a local `.env` file using the project's required variables.
- [ ] Confirm `.env` is ignored by Git.
- [ ] Review `environment-and-login.md` for environment and credential setup.
- [ ] Run the relevant tests using the commands in `test-execution-guide.md`.
