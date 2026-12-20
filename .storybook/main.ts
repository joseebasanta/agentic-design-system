import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "storybook-addon-pseudo-states"
  ],
  "framework": "@storybook/react-vite",
  // Writes manifests/components.json (props, descriptions, examples) for agents and MCP clients.
  features: { componentsManifest: true },
  // TypeScript 7 has no compiler JS API for react-docgen-typescript.
  // The source interfaces are structured for the default React docgen parser.
  typescript: {
    reactDocgen: 'react-docgen',
  },
};
export default config;
