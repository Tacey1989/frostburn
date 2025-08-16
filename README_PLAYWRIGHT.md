# Frostburn Playwright Automation

This adds full click automation on your live GitHub Pages site. It will:
- Open the start screen
- Click Frost Mage
- Click Begin Run
- Click a starting map node
- Enter combat
- Take screenshots and save them as build artifacts
- Jump straight into combat via the autostart URL

## Local Run

```bash
npm install
npx playwright install --with-deps
npm test
```

## GitHub Actions

This repo includes `.github/workflows/playwright.yml`. On each push to `main` (or manual run),
it will run the tests against your live site and upload artifacts (report, screenshots, traces).
