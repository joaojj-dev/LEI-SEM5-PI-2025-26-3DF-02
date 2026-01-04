import { defineConfig } from 'cypress';
import * as fs from 'fs';
import * as path from 'path';

// Load env vars from cypress.env, or fall back to cypress.env.example
const envPath = path.resolve(__dirname, 'cypress.env');
const envExamplePath = path.resolve(__dirname, 'cypress.env.example');
const envFilePath = fs.existsSync(envPath) ? envPath : fs.existsSync(envExamplePath) ? envExamplePath : null;
if (envFilePath) {
  const isExample = envFilePath === envExamplePath;
  const content = fs.readFileSync(envFilePath, 'utf8');
  content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .forEach((line) => {
      const idx = line.indexOf('=');
      if (idx === -1) return;
      const key = line.slice(0, idx).trim();
      const value = line.slice(idx + 1).trim();
      if (isExample && process.env[key] !== undefined) return;
      process.env[key] = value;
    });
}

// Expose only the CYPRESS_* variables to Cypress.env
const cypressEnv = Object.keys(process.env)
  .filter((k) => k.startsWith('CYPRESS_'))
  .reduce<Record<string, string>>((acc, key) => {
    const value = process.env[key];
    if (value !== undefined) acc[key] = value;
    return acc;
  }, {});

export default defineConfig({
  e2e: {
    setupNodeEvents(on) {
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium') {
          launchOptions.args.push('--no-sandbox');
          launchOptions.args.push('--disable-setuid-sandbox');
          launchOptions.args.push('--disable-dev-shm-usage');
        }
        return launchOptions;
      });
    },
    baseUrl: 'http://localhost:4200',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    video: false,
    env: cypressEnv
  }
});
