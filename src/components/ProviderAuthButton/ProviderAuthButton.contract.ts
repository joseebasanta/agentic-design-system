import { providerProfiles } from './ProviderAuthButton.profiles'

/** Props the component sets itself. Passed values are ignored with a warning. */
export const managedProviderAuthProps = ['dangerouslySetInnerHTML', 'role', 'aria-label', 'aria-labelledby',
  'aria-hidden', 'aria-busy', 'aria-disabled', 'aria-pressed', 'aria-selected', 'aria-haspopup', 'as', 'asChild',
  'type', 'appearance', 'size', 'state', 'logo', 'icon', 'leadingIcon', 'trailingIcon', 'color', 'target', 'title', 'tabIndex', 'onAction', 'label', 'behavior'] as const

/** True when href is an HTTP(S) route without credentials or a placeholder. */
export function isSafeAuthDestination(href: unknown) {
  if (typeof href !== 'string' || !href.trim() || href.trim().startsWith('#') || [...href].some(char => char.charCodeAt(0) <= 32)) return false
  try {
    const url = new URL(href, 'https://provider-auth.invalid')
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
  } catch {
    return false
  }
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getProviderAuthButtonIssues(props: Record<string, unknown>) {
  const issues: string[] = []
  const { provider, children, href, onClick, disabled, loading } = props
  const isLink = href !== undefined
  if (typeof provider !== 'string' || !Object.hasOwn(providerProfiles, provider)) {
    issues.push(`provider must be one of ${Object.keys(providerProfiles).join(', ')}. There is no default provider.`)
  }
  const name = typeof provider === 'string' && Object.hasOwn(providerProfiles, provider)
    ? providerProfiles[provider as keyof typeof providerProfiles].name : ''
  if (typeof children !== 'string' || !children.trim() || /^login\s+with\s+brand$/i.test(children.trim())
    || (name && children.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
    issues.push('children must be the complete localized action and provider, such as "Continue with Google", not the provider name alone.')
  }
  for (const prop of managedProviderAuthProps) {
    if (props[prop] !== undefined) {
      issues.push(prop === 'label' || prop === 'onAction' || prop === 'behavior'
        ? `${prop} was removed. Pass the label as children, onClick for an action, or href for navigation.`
        : `${prop} is set by the component and was ignored.`)
    }
  }
  if (props.iconOnly && props.fullWidth) issues.push('iconOnly and fullWidth cannot combine; fullWidth was ignored.')
  if (disabled && loading) issues.push('disabled and loading are mutually exclusive; disabled wins.')
  if (disabled && (typeof props['aria-describedby'] !== 'string' || !props['aria-describedby'].trim())) {
    issues.push('a disabled provider needs aria-describedby pointing to a visible reason, such as "GitHub sign-in is temporarily unavailable."')
  }
  if (isLink) {
    if (!isSafeAuthDestination(href)) issues.push('href must be an HTTP(S) authentication-start route without credentials. The link renders as unavailable.')
    if (loading !== undefined || props.loadingMessage !== undefined) issues.push('loading applies to onClick actions only. Links ignore it.')
  } else if (typeof onClick !== 'function') {
    issues.push('needs onClick (popup or SDK) or href (authentication-start route).')
  }
  if (!isLink && loading && (typeof props.loadingMessage !== 'string' || !props.loadingMessage.trim())) {
    issues.push('loading needs a localized, stage-specific loadingMessage, such as "Opening Google sign-in."')
  }
  return issues
}
