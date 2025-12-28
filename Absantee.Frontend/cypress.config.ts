import { defineConfig } from 'cypress';
import * as fs from 'fs';
import * as path from 'path';

// Load env vars from cypress.env
const envPath = path.resolve(__dirname, 'cypress.env');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .forEach((line) => {
      const idx = line.indexOf('=');
      if (idx === -1) return;
      const key = line.slice(0, idx).trim();
      const value = line.slice(idx + 1).trim();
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
    baseUrl: 'http://localhost:4200',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    video: false,
    env: cypressEnv
  }
});
