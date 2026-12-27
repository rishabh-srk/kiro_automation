# kiro_automation

Playwright end-to-end tests (TypeScript, Page Object Model) for the [TodoMVC demo](https://demo.playwright.dev/todomvc).

## Prerequisites

- Node.js 18 or later
- npm

## Setup

```bash
git clone https://github.com/rishabh-srk/kiro_automation.git
cd kiro_automation
npm install
npx playwright install
```

## Run the tests

```bash
npx playwright test                      # all browsers, headless
npx playwright test --project=chromium   # Chromium only
npx playwright test --headed             # show the browser
npx playwright test --ui                 # UI mode
npx playwright test --debug              # Playwright Inspector
npx playwright show-report               # open the HTML report
```

On Windows PowerShell, use `npx.cmd` if script execution is blocked.

## Continuous integration

`.github/workflows/playwright.yml` runs every spec in `tests/` on Chromium:

- on push to `main` and `feature/**` branches, and on pull requests into `main`
- on a schedule: Monday to Friday at 09:00 Asia/Kolkata (runs from `main` only)
- manually from the Actions tab ("Run workflow")

Each run uploads the HTML report as `playwright-report-<attempt>`. Failed runs also upload `test-results-<attempt>` with screenshots, videos and traces. Download an artifact, unzip it and run `npx playwright show-report <folder>` to view the report.

## Project structure

```
fixtures/todo.fixture.ts   Fixture that opens the app and provides a TodoPage
pages/TodoPage.ts          Page object: locators, actions, assertion helpers
tests/todo.spec.ts         Tests: add, delete, complete, todo count
tests/todo-manage.spec.ts  Tests: edit, filters, clear completed, persistence
playwright.config.ts       Config (baseURL, browsers, reporter)
```

## Test coverage

- Add a todo (input cleared, order preserved)
- Delete a todo (only the selected one is removed)
- Mark a todo as completed ("Clear completed" appears)
- Verify the items-left count (add, complete, delete, mark all)
- Edit a todo (save on Enter, trim, cancel on Escape, delete when emptied)
- Filters (All, Active, Completed, selected-filter highlight)
- Clear completed
- Persistence after a page reload

## Adding tests

Import `test` and `expect` from `fixtures/todo.fixture.ts`, use the `todoPage` fixture, and add new locators or actions to `pages/TodoPage.ts` instead of writing selectors in specs.
