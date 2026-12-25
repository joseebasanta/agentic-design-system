import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    {
      name: "@storybook/addon-docs",
      // MDX has no table syntax of its own; without this, Markdown tables render as raw | text.
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "storybook-addon-pseudo-states",
    // Serves an MCP endpoint at /mcp on the dev server (npm run storybook) so coding
    // agents can list components, read their docs and props, and get story URLs.
    "@storybook/addon-mcp"
  ],
  "framework": "@storybook/react-vite",
  // Writes manifests/components.json (props, descriptions, examples) for agents and MCP clients.
  // Its fields are $ref links; scripts/build-agent-docs.mjs inlines them into components.full.json.
  features: { componentsManifest: true },
  // Test-only stories (Figma matrices, themes, edge cases) run in every check but stay out of
  // the sidebar and docs pages, so people and agents see a few real examples. The sidebar's
  // tag filter brings them back. They also carry '!manifest', which hides them from agents.
  tags: { 'test-only': { defaultFilterSelection: 'exclude', hideFromAutodocs: true } },
  // The manifest reads types with react-component-meta through the TypeScript 6 compiler
  // API (the `typescript` package is TypeScript 6; `tsc` comes from @typescript/native, 7).
  // Controls and the args table use react-docgen.
  // The source interfaces are structured for the default React docgen parser.
  typescript: {
    reactDocgen: 'react-docgen',
  },
};
export default config;
