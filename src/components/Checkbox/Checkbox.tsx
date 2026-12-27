import { cloneElement, isValidElement, useId } from 'react'
import type { ComponentPropsWithRef, CSSProperties, ReactElement, ReactNode, Ref } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { Badge } from '../Badge'
import type { BadgeProps } from '../Badge'
import { checkboxCardDefaults, checkboxDefaults } from './Checkbox.defaults'
import { getCheckboxCardIssues, getCheckboxIssues } from './Checkbox.contract'
import './Checkbox.css'

type ManagedAttributes = 'type' | 'children' | 'className' | 'style' | 'dangerouslySetInnerHTML' | 'size'

/** Side of the box: before or after the text. */
export type CheckboxControlPosition = 'start' | 'end'

interface CheckboxBaseProps extends Omit<ComponentPropsWithRef<'input'>, ManagedAttributes> {
  /** Required visible label and accessible name, such as "Remember me". Clicking it toggles the box. */
  label: string
  /** Optional muted text after the label, such as "(Optional)". */
  sublabel?: string
  /**
   * A small badge after the label: `<Badge size="small" color="blue">New</Badge>`. Screen readers
   * read it with the label. It turns gray when the checkbox is disabled.
   */
  badge?: ReactNode
  /** Class for the root element. Native attributes and `ref` go to the input. */
  className?: string
  /** Style for the root element. */
  style?: CSSProperties
}

export interface CheckboxProps extends CheckboxBaseProps {
  /** Optional supporting text under the label; linked with aria-describedby. The label becomes medium weight. */
  description?: string
  /**
   * A link under the text: `<LinkButton size="small" href="/privacy">Learn more</LinkButton>`.
   * Clicking it does not toggle the box.
   */
  actions?: ReactNode
  /**
   * Side of the box. `start` is the usual choice. `end` puts it at the far side of the
   * container, for a settings list where the boxes line up on the right.
   * @default 'start'
   */
  controlPosition?: CheckboxControlPosition
  /**
   * Mixed state for a parent of partly selected items. Visual and announced as
   * "mixed"; a click still toggles `checked`, so update both in onChange.
   * @default false
   */
  indeterminate?: boolean
  /**
   * Native disabled. The value is not submitted. Explain why nearby.
   * @default false
   */
  disabled?: boolean
}

export interface CheckboxCardProps extends CheckboxBaseProps {
  /** Optional supporting text under the label; linked with aria-describedby. */
  description?: string
  /** Decorative icon in a circle at the start: `<Icon name="shield-check-line" />`. The card sets its size. */
  leadingIcon?: ReactNode
  /**
   * A picture at the start instead of an icon: `<Avatar size={40} name="Wei Chen" />`, or a brand or
   * payment logo up to 40 px. Hidden from screen readers, so the label must say who or what it is.
   */
  media?: ReactNode
  /**
   * Native disabled. The value is not submitted. Say why in the description.
   * @default false
   */
  disabled?: boolean
}

/** What an untyped caller might pass to the card. Removed, so it never reaches the DOM. */
type UnsupportedCardProps = { actions?: unknown; indeterminate?: unknown; controlPosition?: unknown }

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) (ref as { current: T | null }).current = value
}

/** Ids that connect the input to its texts. */
function useCheckboxIds(props: CheckboxBaseProps & { description?: string }) {
  const generatedId = useId()
  const id = props.id ?? `ads-checkbox-${generatedId}`
  const descriptionId = props.description ? `${id}-description` : undefined
  return {
    descriptionId,
    input: {
      id,
      'aria-describedby': [props['aria-describedby'], descriptionId].filter(Boolean).join(' ') || undefined,
    },
  }
}

/** The native input over the drawn box. */
function CheckboxControl({ indeterminate = false, ref, ...inputProps }: ComponentPropsWithRef<'input'> & { indeterminate?: boolean }) {
  return (
    <span className="ads-checkbox__control">
      <input
        {...inputProps}
        // indeterminate is a DOM property only. A new callback each render keeps it in sync.
        ref={(element) => {
          assignRef(ref, element)
          if (element) element.indeterminate = indeterminate
        }}
        type="checkbox"
        data-indeterminate={indeterminate || undefined}
        className="ads-checkbox__input"
      />
      <span className="ads-checkbox__box" aria-hidden="true" />
    </span>
  )
}

function CheckboxText({ label, sublabel, badge, description, disabled, strong, titleId, descriptionId }: Pick<CheckboxProps, 'label' | 'sublabel' | 'badge' | 'description' | 'disabled'> & {
  strong: boolean
  titleId?: string
  descriptionId?: string
}) {
  const badgeElement = disabled && isValidElement(badge) && badge.type === Badge
    ? cloneElement(badge as ReactElement<BadgeProps>, { disabled: true })
    : badge
  return (
    <span className="ads-checkbox__text">
      <span id={titleId} className="ads-checkbox__title">
        <span className={strong ? 'ads-type-label-sm' : 'ads-type-paragraph-sm'}>{label}</span>
        {sublabel && <span className="ads-type-paragraph-xs ads-checkbox__sublabel">{sublabel}</span>}
        {badgeElement && <span className="ads-checkbox__badge">{badgeElement}</span>}
      </span>
      {description && <span id={descriptionId} className="ads-type-paragraph-xs ads-checkbox__description">{description}</span>}
    </span>
  )
}

/**
 * A native checkbox with a visible label for an independent yes/no choice, or one
 * of several independent options. Use it controlled (`checked` + `onChange`) or
 * uncontrolled (`defaultChecked`). Native attributes and `ref` go to the
 * `<input type="checkbox">`; `className` and `style` go to the root element.
 * @example
 * ```tsx
 * import { Checkbox } from '@joseebasanta/agentic-design-system'
 *
 * <Checkbox label="Remember me" name="remember" defaultChecked />
 * <Checkbox label="Email me about product updates" checked={subscribed}
 *   onChange={(event) => setSubscribed(event.target.checked)} />
 * ```
 */
export function Checkbox(props: CheckboxProps) {
  const {
    label,
    sublabel,
    badge,
    description,
    actions,
    controlPosition = checkboxDefaults.controlPosition,
    indeterminate = checkboxDefaults.indeterminate,
    disabled = checkboxDefaults.disabled,
    className,
    style,
    ...inputProps
  } = props
  devWarn('Checkbox', getCheckboxIssues(props))
  const { descriptionId, input } = useCheckboxIds(props)
  const hasActions = Boolean(actions)
  
  const field = (
    <label className={cx(
      'ads-checkbox',
      description && 'ads-checkbox--described',
      controlPosition === 'end' && 'ads-checkbox--control-end',
      disabled && 'ads-checkbox--disabled',
      !hasActions && className,
    )} style={hasActions ? undefined : style} htmlFor={input.id}>
      <CheckboxControl {...inputProps} {...input} indeterminate={indeterminate} disabled={disabled} />
      <CheckboxText {...{ label, sublabel, badge, description, disabled, descriptionId }} strong={Boolean(description)} />
    </label>
  )
  if (!hasActions) return field
  // A link inside the <label> would become part of the name and of the click target.
  return (
    <div className={cx('ads-checkbox-field', controlPosition === 'end' && 'ads-checkbox-field--control-end', className)} style={style}>
      {field}
      <div className="ads-checkbox-field__actions">{actions}</div>
    </div>
  )
}

/**
 * A checkbox as a card, for a few options that need a picture or a sentence each: add-ons,
 * people, accounts. The whole card toggles it. Use Checkbox for simple lists and consent.
 *
 * Group the cards in a `<fieldset>` with a `<legend>`. Do not put links or buttons inside.
 * @example
 * ```tsx
 * import { CheckboxCard, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <CheckboxCard label="Daily backups" sublabel="$5 / month" description="Restore any day of the last month."
 *   leadingIcon={<Icon name="shield-check-line" />} name="add-ons" value="backups" />
 * ```
 */
export function CheckboxCard(props: CheckboxCardProps) {
  const {
    label,
    sublabel,
    badge,
    description,
    leadingIcon,
    media,
    disabled = checkboxCardDefaults.disabled,
    className,
    style,
    actions: _actions,
    indeterminate: _indeterminate,
    controlPosition: _controlPosition,
    ...inputProps
  } = props as CheckboxCardProps & UnsupportedCardProps
  devWarn('CheckboxCard', getCheckboxCardIssues(props))
  const { descriptionId, input } = useCheckboxIds(props)
  const titleId = `${input.id}-title`
  // The description is inside the <label>. Without this it is read as part of the name and then again.
  const labelledBy = inputProps['aria-labelledby'] ?? (descriptionId && !inputProps['aria-label'] ? titleId : undefined)

  return (
    <label className={cx('ads-checkbox', 'ads-checkbox-card', disabled && 'ads-checkbox--disabled ads-checkbox-card--disabled', className)}
      style={style} htmlFor={input.id}>
      {media ? <span className="ads-checkbox-card__media" aria-hidden="true">{media}</span>
        : leadingIcon ? <span className="ads-checkbox-card__icon" aria-hidden="true">{leadingIcon}</span> : null}
      <CheckboxText {...{ label, sublabel, badge, description, disabled, titleId, descriptionId }} strong />
      <CheckboxControl {...inputProps} {...input} aria-labelledby={labelledBy} disabled={disabled} />
    </label>
  )
}
