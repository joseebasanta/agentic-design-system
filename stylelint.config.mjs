import tokens from './config/stylelint.mjs'

export default {
  ...tokens,
  // Foundation docs render raw specimens on purpose; story CSS is demo layout.
  ignoreFiles: ['src/foundations/**', 'src/**/*.stories.css', 'dist/**', 'storybook-static/**', 'src/tokens/**'],
}
