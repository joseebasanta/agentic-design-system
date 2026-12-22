import { buttonDefaults } from '../Button/Button.defaults'

/** Runtime defaults shared with the Storybook Default column. Behavior defaults come from Button. */
export const fancyButtonDefaults = {
  appearance: 'primary',
  size: 'medium',
  loading: buttonDefaults.loading,
  loadingMessage: buttonDefaults.loadingMessage,
  disabled: buttonDefaults.disabled,
  type: buttonDefaults.type,
  fullWidth: buttonDefaults.fullWidth,
} as const
