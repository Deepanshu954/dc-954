import { defineConfig } from '@playwright/test';

// The browser tests run against the finished build: `npm run build`, then `npm run test:browser`.
// The email service is replaced by a stand-in on this computer, so no real email is ever sent.
const SITE = 3954;
const EMAIL_SERVICE = 3955;

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${SITE}` },

  webServer: [
    {
      command: `node tests/browser/fake-email-service.ts ${EMAIL_SERVICE}`,
      port: EMAIL_SERVICE,
    },
    {
      command: `next start --port ${SITE}`,
      port: SITE,
      env: {
        RESEND_BASE_URL: `http://localhost:${EMAIL_SERVICE}`,
        RESEND_API_KEY: 'stand-in',
        CONTACT_TO: 'name@example.com',
        UPSTASH_REDIS_REST_URL: '',
        UPSTASH_REDIS_REST_TOKEN: '',
      },
    },
  ],
});
