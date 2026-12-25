import { Children, createContext, use } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { buttonGroupDefaults, buttonGroupItemDefaults } from './ButtonGroup.defaults'
import { buttonGroupSizes, getButtonGroupIssues, getButtonGroupItemIssues } from './ButtonGroup.contract'
import './ButtonGroup.css'

/** Height: small 36, x-small 32, 2x-small 24 px. */
export type ButtonGroupSize = 'small' | 'x-small' | '2x-small'

export interface ButtonGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'color' | 'role'> {
  /** Two to six `ButtonGroupItem`s. */
  children?: ReactNode
  /**
   * What the buttons are for, such as "Time range" or "Text style". Screen readers say it
   * before the first button. Required, unless `aria-labelledby` points to a visible heading.
   */
  'aria-label'?: string
  /**
   * Height of every button: small 36, x-small 32 or 2x-small 24 px. Use 2x-small only inside
   * cards and widgets.
   * @default 'small'
   */
  size?: ButtonGroupSize
  /**
   * Fills the container and gives every button the same width. Use it in cards and on phones.
   * @default false
   */
  fullWidth?: boolean
}

export interface ButtonGroupItemProps extends Omit<ComponentPropsWithRef<'button'>, 'children' | 'color' | 'type'> {
  /** One or two words: "List view". Required with `iconOnly` too, because screen readers read it. */
  children: string
  /** Runs on click, Enter or Space. Blocked while `disabled` or `aria-disabled`. */
  onClick?: ComponentPropsWithRef<'button'>['onClick']
  /**
   * Set it when the button turns something on, such as Bold, or picks one option, such as
   * "1 week". While it is true the button shows the active look.
   */
  'aria-pressed'?: ComponentPropsWithRef<'button'>['aria-pressed']
  /** Set it when the button opens something, such as a menu. While it is true the button shows the active look. */
  'aria-expanded'?: ComponentPropsWithRef<'button'>['aria-expanded']
  /** Decorative icon before the label: `<Icon name="list-check" />`. The group sets its size. */
  leadingIcon?: ReactNode
  /** Decorative icon after the label, such as an arrow on a button that opens a menu. */
  trailingIcon?: ReactNode
  /**
   * Shows only `leadingIcon`, and keeps the label for screen readers. Use it for icons
   * everyone knows, such as arrows or Bold.
   * @default false
   */
  iconOnly?: boolean
  /**
   * Makes the action unavailable and removes it from the tab order.
   * @default false
   */
  disabled?: boolean
  /**
   * Makes the action unavailable but keeps keyboard focus. Use it instead of `disabled` when
   * pressing the button is what makes it unavailable, such as Next on the last page.
   */
  'aria-disabled'?: ComponentPropsWithRef<'button'>['aria-disabled']
}

/** What an untyped caller might pass. Removed, so it never reaches the DOM. */
type UnsupportedProps = { size?: unknown; href?: unknown; active?: unknown; selected?: unknown; loading?: unknown; type?: unknown }

/** The size of the group around an item. Undefined outside ButtonGroup. */
const GroupSizeContext = createContext<ButtonGroupSize | undefined>(undefined)

/**
 * Two to six small buttons that belong together, joined in one border: pick a time range,
 * switch a view, format text, go to the previous or next item.
 *
 * Use Button for the main action of a page or form, and separate buttons for "Save" and "Cancel".
 * @example
 * ```tsx
 * import { ButtonGroup, ButtonGroupItem } from '@joseebasanta/agentic-design-system'
 *
 * <ButtonGroup aria-label="Time range">
 *   <ButtonGroupItem aria-pressed={range === 'day'} onClick={() => setRange('day')}>Day</ButtonGroupItem>
 *   <ButtonGroupItem aria-pressed={range === 'week'} onClick={() => setRange('week')}>Week</ButtonGroupItem>
 *   <ButtonGroupItem aria-pressed={range === 'month'} onClick={() => setRange('month')}>Month</ButtonGroupItem>
 * </ButtonGroup>
 * ```
 */
export function ButtonGroup(props: ButtonGroupProps) {
  const {
    children,
    size: requestedSize = buttonGroupDefaults.size,
    fullWidth = buttonGroupDefaults.fullWidth,
    className,
    ...attributes
  } = props
  devWarn('ButtonGroup', getButtonGroupIssues(props, Children.toArray(children).length))
  // Untyped callers can pass anything: fall back to the default.
  const size = buttonGroupSizes.find((option) => option === requestedSize) ?? buttonGroupDefaults.size

  return (
    <div {...attributes} role="group"
      className={cx('ads-button-group', `ads-button-group--${size}`, fullWidth && 'ads-button-group--full-width', className)}>
      <GroupSizeContext value={size}>{children}</GroupSizeContext>
    </div>
  )
}

/**
 * One button of a ButtonGroup. Set `aria-pressed` when it turns something on or picks an option;
 * the active look follows.
 * @example
 * ```tsx
 * import { ButtonGroup, ButtonGroupItem, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <ButtonGroup aria-label="Text style">
 *   <ButtonGroupItem iconOnly leadingIcon={<Icon name="bold" />} aria-pressed={bold} onClick={toggleBold}>Bold</ButtonGroupItem>
 *   <ButtonGroupItem iconOnly leadingIcon={<Icon name="italic" />} aria-pressed={italic} onClick={toggleItalic}>Italic</ButtonGroupItem>
 * </ButtonGroup>
 * ```
 */
export function ButtonGroupItem(props: ButtonGroupItemProps) {
  const {
    children,
    leadingIcon,
    trailingIcon,
    iconOnly: requestedIconOnly = buttonGroupItemDefaults.iconOnly,
    disabled = buttonGroupItemDefaults.disabled,
    'aria-disabled': ariaDisabled,
    onClick,
    className,
    size: _size,
    href: _href,
    active: _active,
    selected: _selected,
    loading: _loading,
    type: _type,
    ...attributes
  } = props as ButtonGroupItemProps & UnsupportedProps
  const size = use(GroupSizeContext)
  devWarn('ButtonGroupItem', getButtonGroupItemIssues(props, size !== undefined))

  const hasLeading = leadingIcon != null && leadingIcon !== false
  const iconOnly = requestedIconOnly && hasLeading
  const hasTrailing = !iconOnly && trailingIcon != null && trailingIcon !== false
  const blocked = ariaDisabled === true || ariaDisabled === 'true'

  return (
    <button {...attributes} type="button" disabled={disabled} aria-disabled={ariaDisabled}
      className={cx(
        size === '2x-small' ? 'ads-type-label-xs' : 'ads-type-label-sm',
        'ads-button-group-item',
        iconOnly ? 'ads-button-group-item--icon-only'
          : hasLeading && hasTrailing ? 'ads-button-group-item--two-icons'
            : (hasLeading || hasTrailing) && 'ads-button-group-item--one-icon',
        className,
      )}
      // Enter and Space arrive as a click, so this one guard covers the keyboard too.
      onClick={(event) => {
        if (blocked) { event.preventDefault(); event.stopPropagation(); return }
        onClick?.(event)
      }}>
      <span className="ads-button-group-item__content">
        {hasLeading && <span className="ads-button-group-item__icon" aria-hidden="true">{leadingIcon}</span>}
        <span className={iconOnly ? 'ads-button-group-item__visually-hidden' : 'ads-button-group-item__label'}>{children}</span>
        {hasTrailing && <span className="ads-button-group-item__icon" aria-hidden="true">{trailingIcon}</span>}
      </span>
    </button>
  )
}
