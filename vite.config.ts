/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

// https://vite.dev/config/
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

// src/icons/assets.ts imports every icon as its own module. Vitest opens a new page for each test
// file, so 30 files made about 100,000 requests, and Chromium sometimes dropped the connection
// ("Browser connection was closed while running tests"). In tests, one module lists the same URLs.
function testIconUrls(): Plugin {
  const icons = path.join(import.meta.dirname, 'src/icons');
  return {
    name: 'ads-test-icon-urls',
    enforce: 'pre',
    load(id) {
      if (id !== path.join(icons, 'assets.ts')) return;
      const names = readdirSync(path.join(icons, 'svg')).filter((file) => file.endsWith('.svg')).map((file) => file.slice(0, -4));
      return `const names = new Set(${JSON.stringify(names)});
export function resolveIconUrl(name) { return names.has(name) ? \`/src/icons/svg/\${name}.svg\` : undefined }`;
    },
  };
}

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [react(), tailwindcss(), process.env.VITEST ? testIconUrls() : undefined],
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
        exclude: ['src/visual/scrollbars.visual.test.tsx'],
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
    }, {
      // The same for ScrollArea, in a browser that shows scrollbars. Playwright hides them, and with them
      // the pictures of every other panel that scrolls would change.
      extends: true,
      test: {
        name: 'visual-scrollbars',
        include: ['src/visual/scrollbars.visual.test.tsx'],
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } }),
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
