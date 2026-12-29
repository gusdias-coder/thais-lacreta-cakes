import { defineConfig } from '@playwright/test';

export default defineConfig({
  webServer: {
    command: 'node tests/server.cjs dist 4383',
    url: 'http://127.0.0.1:4383/thais-lacreta-cakes/',
  },
  testDir: 'tests',
  workers: 3,
  timeout: 120000,
  use: { baseURL: 'http://127.0.0.1:4383', locale: 'pt-BR', actionTimeout: 6000 },
  projects: ['chromium', 'firefox', 'webkit'].map((name) => ({ name, use: { browserName: name } })),
});
