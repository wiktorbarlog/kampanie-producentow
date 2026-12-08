import { defineConfig } from '@playwright/test'

// Testy kryteriów akceptacji AC-1…AC-12 (kompendium §13).
// Lokalnie: `npm test` uruchamia Vite na porcie 5182.
// Produkcja (W3): `PW_BASE_URL=https://kampanie-producentow.vercel.app npm test`.
const remote = process.env.PW_BASE_URL
const baseURL = remote ?? 'http://localhost:5182'

export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL, locale: 'pl-PL', timezoneId: 'Europe/Warsaw', viewport: { width: 1440, height: 900 } },
  webServer: remote ? undefined : { command: 'npx vite --port 5182 --strictPort --host localhost', url: baseURL, reuseExistingServer: false },
})
