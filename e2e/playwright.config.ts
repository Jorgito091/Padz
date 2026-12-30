import { defineConfig } from '@playwright/test';

if (!process.env.DATABASE_URL) {
  throw new Error('Set DATABASE_URL to a database used only for testing.');
}

// The servers are never reused, so the tests cannot write to a development database by accident.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:3000',
    viewport: { width: 1300, height: 850 },
    actionTimeout: 10_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'npx prisma migrate deploy && npm run build && npm start',
      cwd: '../Back',
      url: 'http://localhost:4000/health',
      timeout: 120_000,
      env: { PORT: '4000', RATE_LIMIT_MAX: '100000' },
    },
    {
      command: 'npm run build && npx vite preview --port 3000 --strictPort',
      cwd: '../Front',
      url: 'http://localhost:3000',
      timeout: 120_000,
      env: { VITE_API_URL: 'http://localhost:4000/api', VITE_SOCKET_URL: 'http://localhost:4000' },
    },
  ],
});
