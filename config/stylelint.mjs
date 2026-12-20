/**
 * Shareable Stylelint config that keeps raw colors, shadows, spacing and radii
 * out of CSS. Use design-system tokens (var(--ads-*)) or the generated
 * Tailwind utilities instead.
 *
 * In a product repo:
 *   // stylelint.config.mjs
 *   export { default } from '@joseebasanta/agentic-design-system/stylelint'
 */
const keywords = [
  'inherit', 'initial', 'unset', 'revert', 'currentColor', 'currentcolor', 'transparent', 'none', 'auto', '0',
  // Forced-colors system colors.
  'Canvas', 'CanvasText', 'Highlight', 'HighlightText', 'LinkText', 'GrayText', 'ButtonText', 'ButtonFace', 'ButtonBorder',
  // Visually hidden pattern.
  '-1px', '1px',
]

export default {
  plugins: ['stylelint-declaration-strict-value'],
  rules: {
    'color-no-hex': [true, { message: 'Use a color token: var(--ads-color-*). See tokens.md.' }],
    'function-disallowed-list': [['rgb', 'rgba', 'hsl', 'hsla', 'oklch', 'lab', 'lch'], {
      message: 'Use a color token: var(--ads-color-*). See tokens.md.',
    }],
    'scale-unlimited/declaration-strict-value': [[
      '/color$/', 'fill', 'stroke', 'background',
      'gap', 'row-gap', 'column-gap',
      '/^padding/', '/^margin/', 'border-radius',
    ], {
      ignoreValues: keywords,
      ignoreFunctions: true,
      expandShorthand: false,
      message: 'Use a design token: var(--ads-color-*), var(--ads-spacing-*), var(--ads-radius-*) or var(--ads-shadow-*). See tokens.md.',
    }],
  },
}
