import { providerProfiles } from './ProviderAuthButton.profiles'

const managed = ['children', 'dangerouslySetInnerHTML', 'role', 'aria-label', 'aria-labelledby',
  'aria-hidden', 'aria-busy', 'aria-disabled', 'aria-pressed', 'aria-selected', 'aria-haspopup', 'as', 'asChild', 'type', 'style', 'className',
  'appearance', 'size', 'state', 'logo', 'icon', 'leadingIcon', 'trailingIcon', 'color', 'target', 'title', 'tabIndex']

/** Validate the same public contract for JavaScript consumers and typed callers. @internal */
export function validateProviderAuthButtonProps(props: Record<string, unknown>) {
  const { provider, label, behavior = 'action', disabled = false, loading = false } = props
  if (typeof provider !== 'string' || !Object.hasOwn(providerProfiles, provider)) {
    throw new Error('ProviderAuthButton requires a supported provider; there is no default provider.')
  }
  const name = providerProfiles[provider as keyof typeof providerProfiles].name
  if (typeof label !== 'string' || !label.trim() || /^login\s+with\s+brand$/i.test(label.trim())
    || label.trim().toLocaleLowerCase() === name.toLocaleLowerCase()) {
    throw new Error('ProviderAuthButton requires a complete localized action and provider label.')
  }
  for (const prop of managed) {
    if (props[prop] !== undefined) throw new Error(`ProviderAuthButton owns ${prop}; use its documented contract.`)
  }
  for (const prop of ['iconOnly', 'fullWidth', 'disabled', 'loading']) {
    if (props[prop] !== undefined && typeof props[prop] !== 'boolean') throw new Error(`${prop} must be a boolean.`)
  }
  if (behavior !== 'action' && behavior !== 'navigation') throw new Error('Choose action or navigation behavior.')
  if (props.iconOnly && props.fullWidth) throw new Error('Icon-only controls are square; fullWidth requires a visible label.')
  if (disabled && loading) throw new Error('Unavailable and loading are mutually exclusive.')
  if (disabled && (typeof props['aria-describedby'] !== 'string' || !props['aria-describedby'].trim())) {
    throw new Error('Unavailable providers require aria-describedby pointing to a visible explanation.')
  }
  if (behavior === 'action' && (typeof props.onAction !== 'function' || props.href !== undefined || props.onClick !== undefined)) {
    throw new Error('Action requires onAction and cannot also have href or onClick.')
  }
  if (behavior === 'navigation') {
    const href = props.href
    if (typeof href !== 'string' || !href.trim() || href.trim().startsWith('#') || [...href].some(char => char.charCodeAt(0) <= 32)) {
      throw new Error('Navigation requires a real authentication-start destination.')
    }
    let destination: URL
    try { destination = new URL(href, 'https://provider-auth.invalid') }
    catch { throw new Error('Navigation requires a valid destination.') }
    if (!['https:', 'http:'].includes(destination.protocol) || destination.username || destination.password) {
      throw new Error('Authentication destinations must be HTTP(S) routes without embedded credentials.')
    }
    if (props.onAction !== undefined || props.loading !== undefined || props.loadingMessage !== undefined) {
      throw new Error('Navigation cannot use onAction or controlled loading; use action behavior.')
    }
  }
  if (loading && (typeof props.loadingMessage !== 'string' || !props.loadingMessage.trim())) {
    throw new Error('Loading requires a localized, stage-specific loadingMessage.')
  }
}
