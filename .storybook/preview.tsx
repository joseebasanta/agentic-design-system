import type { Preview } from '@storybook/react-vite'
import '../src/index.css'

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      // Every story fails the test run on an accessibility violation.
      // Known, tracked exceptions are scoped to individual stories with a
      // comment that names the issue; never relax this global policy.
      test: 'error'
    }
  },
};

export default preview;
