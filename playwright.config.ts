import { defineConfig, devices } from '@playwright/test'

// Simulated browsers only: this does not replace trying the site on a real phone.
export default defineConfig({
  testDir: 'tests',
  timeout: 90_000,
  workers: 2,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4180' },
  webServer: { command: 'npx vite preview --port 4180 --strictPort', url: 'http://localhost:4180', reuseExistingServer: !process.env.CI },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' } },
  snapshotPathTemplate: 'tests/pictures/{arg}{ext}',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } } },
    { name: 'firefox', use: devices['Desktop Firefox'], grepInvert: /@chromium/ },
    { name: 'webkit', use: devices['Desktop Safari'], grepInvert: /@chromium/ },
  ],
})
