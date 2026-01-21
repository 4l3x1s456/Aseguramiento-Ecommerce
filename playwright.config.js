// @ts-check
/**
 * Playwright Test Configuration for regression testing
 */
const usePublicServer = !!process.env.PW_PUBLIC;
const port = Number(process.env.PORT || 3001);
const baseURL = process.env.BASE_URL || `http://localhost:${port}`;

/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
  testDir: 'tests/e2e',
  timeout: 30 * 1000,
  retries: 1,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'on',
    video: 'off'
  },
  webServer: {
    command: usePublicServer
      ? `npx http-server public -p ${port} -s`
      : 'npm run start',
    port,
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
};

module.exports = config;
