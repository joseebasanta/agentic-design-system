import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { dividerDefaults } from './Divider.defaults'
import { getDividerIssues } from './Divider.contract'
import './Divider.css'

/**
 * line: a 1 px rule. line-spacing: a 1 px rule with 1.5 px above and below, for
 * menus. text-line: content centered on the rule, such as "OR" or a button.
 * text: an uppercase section label without a rule. solid-text: the section label
 * on a tinted band.
 */
export type DividerVariant = 'line' | 'line-spacing' | 'text-line' | 'text' | 'solid-text'

export interface DividerProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> {
  /**
   * line and line-spacing separate content (role="separator"). text-line centers
   * children on the rule. text and solid-text label a group of content.
   * @default 'line'
   */
  variant?: DividerVariant
  /**
   * Content for text-line, text and solid-text: short uppercase-styled text such as
   * "or" or "Amount & account", or for text-line a Button/IconButton. Ignored by line variants.
   */
  children?: ReactNode
}

/**
 * Separates or labels groups of content. Line variants render a
 * `role="separator"`; text variants render their text normally so it is read,
 * and hide the rules from assistive technology.
 * @example
 * ```tsx
 * import { Divider } from '@joseebasanta/agentic-design-system'
 *
 * <Divider />
 * <Divider variant="text-line">or</Divider>
 * <Divider variant="solid-text">Amount & account</Divider>
 * ```
 */
export function Divider(props: DividerProps) {
  const { variant = dividerDefaults.variant, children, className, ...attributes } = props
  devWarn('Divider', getDividerIssues(props))
  const classes = cx('ads-divider', `ads-divider--${variant}`, className)

  if (variant === 'line' || variant === 'line-spacing') {
    return <div {...attributes} role="separator" aria-orientation="horizontal" className={classes} />
  }
  if (variant === 'text-line') {
    const isText = typeof children === 'string' || typeof children === 'number'
    return (
      <div {...attributes} className={classes}>
        <span className="ads-divider__rule" aria-hidden="true" />
        {isText ? <span className="ads-type-subheading-2xs ads-divider__text">{children}</span> : children}
        <span className="ads-divider__rule" aria-hidden="true" />
      </div>
    )
  }
  return (
    <div {...attributes} className={classes}>
      <span className="ads-type-subheading-xs ads-divider__text">{children}</span>
    </div>
  )
}
