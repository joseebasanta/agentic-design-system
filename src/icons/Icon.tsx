import { useEffect, useState } from 'react'
import type { ComponentPropsWithRef, CSSProperties } from 'react'
import type { IconName } from './catalog.generated'
import { resolveIconUrl } from './assets'
import './Icon.css'

export type IconProps = Omit<ComponentPropsWithRef<'span'>, 'children'> & {
  /** Icon name from `iconCatalog`, such as "file-copy-line" or "arrow-right-s-line". */
  name: IconName
  /**
   * 24 is the Figma canvas size. Use 20 in Button, IconButton and medium LinkButton slots, 16 in small LinkButton slots.
   * @default 24
   */
  size?: 16 | 20 | 24
  /** Accessible name for an informative standalone icon. Omit for decorative icons; name actions on their button instead. */
  label?: string
}

function useIconUrl(name: string) {
  const immediate = resolveIconUrl(name)
  const [loaded, setLoaded] = useState<{ name: string; url?: string }>()
  useEffect(() => {
    if (typeof immediate === 'string' || immediate === undefined) return
    let active = true
    void immediate.then((url) => { if (active) setLoaded({ name, url }) })
    return () => { active = false }
  }, [name, immediate])
  if (typeof immediate === 'string') return immediate
  return loaded?.name === name ? loaded.url : undefined
}

/**
 * A single-color icon that inherits `currentColor`. Decorative unless `label` is set.
 * @example
 * ```tsx
 * import { Icon } from '@joseebasanta/agentic-design-system'
 *
 * <Icon name="arrow-right-s-line" size={20} />
 * <Icon name="checkbox-circle-fill" size={16} label="Upload complete" />
 * ```
 */
export function Icon({ name, size = 24, label, className, style, ...props }: IconProps) {
  const url = useIconUrl(name)
  const iconStyle: CSSProperties = {
    width: size,
    height: size,
    maskImage: url ? `url("${url}")` : undefined,
    ...style,
  }

  return (
    <span
      {...props}
      className={['ads-icon', className].filter(Boolean).join(' ')}
      style={iconStyle}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
