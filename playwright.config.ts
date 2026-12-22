import { defineConfig } from '@playwright/test';

// The browser tests run against the finished files in out/: `npm run build`, then `npm run test:browser`.
const PORT = 3954;

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: { command: `node tests/browser/file-server.ts ${PORT}`, port: PORT },
});
