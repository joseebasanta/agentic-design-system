/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Examples and stories import the package exactly as a consumer would.
    alias: [
      { find: /^@joseebasanta\/agentic-design-system\/tokens$/, replacement: path.join(import.meta.dirname, 'src/tokens/index.ts') },
      { find: /^@joseebasanta\/agentic-design-system$/, replacement: path.join(import.meta.dirname, 'src/index.ts') },
    ],
  },
  test: {
    projects: [{
      extends: true,
      plugins: [
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({
        configDir: path.join(import.meta.dirname, '.storybook')
      })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{
            browser: 'chromium'
          }]
        }
      }
    }, {
      // Screenshot comparison of the Figma matrices: npm run test:visual.
      extends: true,
      test: {
        name: 'visual',
        include: ['src/**/*.visual.test.tsx'],
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          viewport: { width: 1400, height: 900 },
          instances: [{ browser: 'chromium' }],
          expect: {
            toMatchScreenshot: {
              comparatorName: 'pixelmatch',
              // pixelmatch skips anti-aliased pixels; 0.1 % still catches a recolored 1 px rule.
              comparatorOptions: { threshold: 0.2, allowedMismatchedPixelRatio: 0.001 },
            },
          },
        },
      },
    }]
  }
});
