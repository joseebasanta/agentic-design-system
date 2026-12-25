import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { compactButtonDefaults } from './CompactButton.defaults'
import { compactButtonAppearances, compactButtonSizes, compactButtonVisualStyles, getCompactButtonIssues } from './CompactButton.contract'
import './CompactButton.css'

/** neutral for normal surfaces, inverse for dark or colored ones. */
export type CompactButtonAppearance = 'neutral' | 'inverse'
/** ghost has no surface, stroke has a border, raised has a surface and a soft shadow. */
export type CompactButtonVisualStyle = 'ghost' | 'stroke' | 'raised'
/** Square size: large 24, medium 20 px (with a 24 px click area). */
export type CompactButtonSize = 'large' | 'medium'

interface CompactButtonBaseProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /**
   * Required accessible name. Say the action and what it acts on, such as "Remove
   * brief.pdf", so repeated buttons are not all called "Remove". Keep the same name
   * when `aria-expanded` or `aria-pressed` changes.
   */
  'aria-label': string
  /** Required decorative icon: `<Icon name="close-line" />`. The button sets its size (20 px in large, 18 px in medium). */
  icon: ReactNode
  /**
   * Square size: large 24 or medium 20 px. Medium keeps a 24 px click area, so leave
   * at least 4 px between medium buttons. From 28 px up, use IconButton.
   * @default 'large'
   */
  size?: CompactButtonSize
  /**
   * Fully round corners instead of 6 px. Match the shapes around it and use one shape per group.
   * @default false
   */
  fullRadius?: boolean
  /**
   * Set it when the button opens or closes something. While it is true the button
   * shows the active look.
   */
  'aria-expanded'?: ComponentPropsWithRef<'button'>['aria-expanded']
  /**
   * Set it when the button turns something on or off, such as Pin. While it is true
   * the button shows the active look.
   */
  'aria-pressed'?: ComponentPropsWithRef<'button'>['aria-pressed']
  /**
   * Makes the action unavailable and removes it from the tab order.
   * @default false
   */
  disabled?: boolean
  /**
   * Makes the action unavailable but keeps keyboard focus. Use it instead of
   * `disabled` when pressing the button is what makes it unavailable, such as
   * reaching the minimum in a stepper.
   */
  'aria-disabled'?: ComponentPropsWithRef<'button'>['aria-disabled']
  /** Runs on click, Enter or Space. Blocked while `disabled` or `aria-disabled`. */
  onClick?: ComponentPropsWithRef<'button'>['onClick']
  /**
   * Native button type. The default never submits a form by accident.
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset'
}

interface NeutralCompactButtonProps {
  /**
   * `neutral` for normal surfaces. `inverse` is a white icon for a surface that stays
   * dark or colored in both modes; it only has the ghost style.
   * @default 'neutral'
   */
  appearance?: 'neutral'
  /**
   * `ghost` is the usual choice inside another component. `stroke` has a border, for a
   * button that must be noticed on its own. `raised` has a surface and a soft shadow,
   * for gray surfaces.
   * @default 'ghost'
   */
  visualStyle?: CompactButtonVisualStyle
}

interface InverseCompactButtonProps {
  /** White icon for a surface that stays dark or colored in both modes. */
  appearance: 'inverse'
  /** Inverse only has the ghost style. */
  visualStyle?: 'ghost'
}

export type CompactButtonProps = CompactButtonBaseProps & (NeutralCompactButtonProps | InverseCompactButtonProps)

/** What an untyped caller might pass. Removed, so it never reaches the DOM. */
type UnsupportedProps = { children?: unknown; active?: unknown; loading?: unknown; href?: unknown }

/** Untyped callers can pass anything: fall back to the default instead of rendering an unstyled button. */
function supported<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return allowed.find((option) => option === value) ?? fallback
}

/**
 * A very small icon-only button that sits inside another component: close a tip,
 * remove a file, expand a section, step a value. Use it only where a 28 px
 * IconButton does not fit.
 *
 * Use IconButton in toolbars and for main touch targets, Button when the action
 * needs a visible label, and LinkButton to navigate.
 * @example
 * ```tsx
 * import { CompactButton, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <CompactButton icon={<Icon name="close-line" />} aria-label="Close tip" onClick={closeTip} />
 * <CompactButton icon={<Icon name="arrow-down-s-line" />} aria-label="Payment details"
 *   visualStyle="stroke" aria-expanded={open} onClick={toggle} />
 * ```
 */
export function CompactButton(props: CompactButtonProps) {
  const {
    icon,
    appearance = compactButtonDefaults.appearance,
    visualStyle = compactButtonDefaults.visualStyle,
    size = compactButtonDefaults.size,
    fullRadius = compactButtonDefaults.fullRadius,
    disabled = compactButtonDefaults.disabled,
    type = compactButtonDefaults.type,
    'aria-disabled': ariaDisabled,
    onClick,
    className,
    children: _children,
    active: _active,
    loading: _loading,
    href: _href,
    ...attributes
  } = props as CompactButtonProps & UnsupportedProps
  devWarn('CompactButton', getCompactButtonIssues(props))
  const tone = supported(appearance, compactButtonAppearances, compactButtonDefaults.appearance)
  const style = tone === 'inverse' ? 'ghost' : supported(visualStyle, compactButtonVisualStyles, compactButtonDefaults.visualStyle)
  const blocked = ariaDisabled === true || ariaDisabled === 'true'

  return (
    <button {...attributes} type={type} disabled={disabled} aria-disabled={ariaDisabled}
      className={cx(
        'ads-compact-button',
        `ads-compact-button--${tone}`,
        `ads-compact-button--${style}`,
        `ads-compact-button--${supported(size, compactButtonSizes, compactButtonDefaults.size)}`,
        fullRadius && 'ads-compact-button--full-radius',
        className,
      )}
      // Enter and Space arrive as a click, so this one guard covers the keyboard too.
      onClick={(event) => {
        if (blocked) { event.preventDefault(); event.stopPropagation(); return }
        onClick?.(event)
      }}>
      <span className="ads-compact-button__icon" aria-hidden="true">{icon}</span>
    </button>
  )
}
