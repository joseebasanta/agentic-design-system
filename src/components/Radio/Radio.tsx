import { cloneElement, createContext, isValidElement, useContext, useId, useMemo } from 'react'
import type { ChangeEvent, ComponentPropsWithRef, CSSProperties, ReactElement, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { Badge } from '../Badge'
import type { BadgeProps } from '../Badge'
import { HintText } from '../HintText'
import { Label } from '../Label'
import { radioCardDefaults, radioDefaults, radioGroupDefaults } from './Radio.defaults'
import { getRadioCardIssues, getRadioGroupIssues, getRadioIssues } from './Radio.contract'
import './Radio.css'

type ManagedAttributes = 'type' | 'children' | 'className' | 'style' | 'dangerouslySetInnerHTML' | 'size' | 'value'

/** Side of the circle: before or after the text. */
export type RadioControlPosition = 'start' | 'end'

interface RadioBaseProps extends Omit<ComponentPropsWithRef<'input'>, ManagedAttributes> {
  /** What the group and the form get when this one is chosen: "spam". Different for every option. */
  value: string
  /** Required visible label and accessible name, such as "Spam". Clicking it chooses the option. */
  label: string
  /** Optional muted text after the label, such as "(Gluten-free)" or a price. */
  sublabel?: string
  /**
   * A small badge after the label: `<Badge size="small" color="blue">New</Badge>`. Screen readers
   * read it with the label. It turns gray when the option is disabled.
   */
  badge?: ReactNode
  /** Class for the root element. Native attributes and `ref` go to the input. */
  className?: string
  /** Style for the root element. */
  style?: CSSProperties
}

export interface RadioProps extends RadioBaseProps {
  /** Optional supporting text under the label; linked with aria-describedby. The label becomes medium weight. */
  description?: string
  /**
   * A link under the text: `<LinkButton size="small" href="/formats">Learn more</LinkButton>`.
   * Clicking it does not choose the option.
   */
  actions?: ReactNode
  /**
   * Side of the circle. `end` puts it at the far side of the container, for a settings list.
   * Use the same side for the whole group.
   * @default 'start'
   */
  controlPosition?: RadioControlPosition
  /**
   * This option cannot be chosen. Say why in the description. To disable all of them, use `disabled` on the group.
   * @default false
   */
  disabled?: boolean
}

export interface RadioCardProps extends RadioBaseProps {
  /** Optional supporting text under the label; linked with aria-describedby. */
  description?: string
  /** Decorative icon in a circle at the start: `<Icon name="building-line" />`. The card sets its size. */
  leadingIcon?: ReactNode
  /**
   * A picture at the start instead of an icon: `<Avatar size={40} name="Wei Chen" />`, or a brand or
   * payment logo up to 40 px. Hidden from screen readers, so the label must say who or what it is.
   */
  media?: ReactNode
  /**
   * This option cannot be chosen. Say why in the description.
   * @default false
   */
  disabled?: boolean
}

export interface RadioGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onChange' | 'role' | 'aria-invalid' | 'aria-required'> {
  /** Two or more `Radio`s, or two or more `RadioCard`s. For columns, put them in your own grid inside the group. */
  children: ReactNode
  /**
   * The question, or the name of the setting: "Event type". If a title on the page already asks it, leave this out
   * and pass `aria-labelledby` with the id of the title, or `aria-label` with the same words.
   */
  label?: string
  /** Muted text after the label: "(Optional)". Do not combine "(Optional)" with `required`. */
  sublabel?: string
  /** One sentence under the label that helps people choose. Screen readers read it with the question. */
  description?: string
  /** What to do when the answer is missing or wrong: "Choose a reason". It shows below the options. Omit it when the answer is valid. */
  error?: string
  /** Name of the answer in a form: "reason". Without it the group makes one up, only to connect the options. */
  name?: string
  /** `value` of the chosen option. An empty string means none yet. Use it with `onValueChange`. */
  value?: string
  /** The option that is chosen at the start, when the group keeps the answer itself, as in a plain form. */
  defaultValue?: string
  /** Runs when people choose another option, with its `value`. */
  onValueChange?: (value: string) => void
  /**
   * People must choose one. Shows a "*" after the label, and the browser checks it when the form is sent.
   * @default false
   */
  required?: boolean
  /**
   * Nobody can choose now. The answer is not sent with the form. Say why nearby.
   * @default false
   */
  disabled?: boolean
}

/** What an untyped caller might pass to the card. Removed, so it never reaches the DOM. */
type UnsupportedCardProps = { actions?: unknown; controlPosition?: unknown }

interface RadioGroupContextValue {
  name: string
  value?: string
  defaultValue?: string
  required: boolean
  disabled: boolean
  onValueChange?: (value: string) => void
}
const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

/** What a radio takes from its group, and the ids that connect the input to its texts. */
function useRadio(props: RadioBaseProps & { description?: string; disabled?: boolean }) {
  const group = useContext(RadioGroupContext)
  const generatedId = useId()
  const id = props.id ?? `ads-radio-${generatedId}`
  const titleId = `${id}-title`
  const descriptionId = props.description ? `${id}-description` : undefined
  const disabled = Boolean(group?.disabled || props.disabled)

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    props.onChange?.(event)
    group?.onValueChange?.(props.value)
  }

  return {
    group,
    titleId,
    descriptionId,
    disabled,
    input: {
      id,
      disabled,
      'aria-describedby': [props['aria-describedby'], descriptionId].filter(Boolean).join(' ') || undefined,
      // The description is inside the <label>. Without this it is read as part of the name and then again.
      'aria-labelledby': props['aria-labelledby'] ?? (descriptionId && !props['aria-label'] ? titleId : undefined),
      ...(group && {
        name: group.name,
        required: group.required,
        // With defaultValue the browser keeps the answer, so resetting the form works.
        ...(group.value !== undefined
          ? { checked: group.value === props.value, defaultChecked: undefined }
          : { checked: undefined, defaultChecked: group.defaultValue === props.value }),
        onChange,
      }),
    },
  }
}

/** The native input over the drawn circle. */
function RadioControl(props: ComponentPropsWithRef<'input'>) {
  return (
    <span className="ads-radio__control">
      <input {...props} type="radio" className="ads-radio__input" />
      <span className="ads-radio__circle" aria-hidden="true" />
    </span>
  )
}

function RadioText({ label, sublabel, badge, description, disabled, strong, titleId, descriptionId }: Pick<RadioProps, 'label' | 'sublabel' | 'badge' | 'description' | 'disabled'> & {
  strong: boolean
  titleId: string
  descriptionId?: string
}) {
  const badgeElement = disabled && isValidElement(badge) && badge.type === Badge
    ? cloneElement(badge as ReactElement<BadgeProps>, { disabled: true })
    : badge
  return (
    <span className="ads-radio__text">
      <span id={titleId} className="ads-radio__title">
        <span className={strong ? 'ads-type-label-sm' : 'ads-type-paragraph-sm'}>{label}</span>
        {sublabel && <span className="ads-type-paragraph-xs ads-radio__sublabel">{sublabel}</span>}
        {badgeElement && <span className="ads-radio__badge">{badgeElement}</span>}
      </span>
      {description && <span id={descriptionId} className="ads-type-paragraph-xs ads-radio__description">{description}</span>}
    </span>
  )
}

/**
 * One option of a RadioGroup, for a choice where only one answer is possible. Native attributes
 * and `ref` go to the `<input type="radio">`; `className` and `style` go to the root element.
 *
 * Use Checkbox when people can pick several, or turn one thing on and off.
 * @example
 * ```tsx
 * import { Radio, RadioGroup } from '@joseebasanta/agentic-design-system'
 *
 * <RadioGroup label="Event type" name="type" defaultValue="in-person">
 *   <Radio value="in-person" label="In person" sublabel="(Up to 40 people)" />
 *   <Radio value="online" label="Online" sublabel="(No limit)" />
 * </RadioGroup>
 * ```
 */
export function Radio(props: RadioProps) {
  const {
    label,
    sublabel,
    badge,
    description,
    actions,
    controlPosition = radioDefaults.controlPosition,
    disabled: _disabled = radioDefaults.disabled,
    className,
    style,
    ...inputProps
  } = props
  const { group, titleId, descriptionId, disabled, input } = useRadio(props)
  devWarn('Radio', getRadioIssues(props, group !== null))
  const hasActions = Boolean(actions)

  const field = (
    <label className={cx(
      'ads-radio',
      description && 'ads-radio--described',
      controlPosition === 'end' && 'ads-radio--control-end',
      disabled && 'ads-radio--disabled',
      !hasActions && className,
    )} style={hasActions ? undefined : style} htmlFor={input.id}>
      <RadioControl {...inputProps} {...input} />
      <RadioText {...{ label, sublabel, badge, description, disabled, titleId, descriptionId }} strong={Boolean(description)} />
    </label>
  )
  if (!hasActions) return field
  // A link inside the <label> would become part of the name and of the click target.
  return (
    <div className={cx('ads-radio-field', controlPosition === 'end' && 'ads-radio-field--control-end', className)} style={style}>
      {field}
      <div className="ads-radio-field__actions">{actions}</div>
    </div>
  )
}

/**
 * A Radio as a card, for two to about six options that people compare: plans, payment methods,
 * addresses. The whole card chooses it. Use Radio for short or simple answers.
 *
 * It goes in a RadioGroup. Do not put links or buttons inside.
 * @example
 * ```tsx
 * import { Icon, RadioCard, RadioGroup } from '@joseebasanta/agentic-design-system'
 *
 * <RadioGroup label="Workspace" value={type} onValueChange={setType}>
 *   <RadioCard value="personal" label="Personal" description="Only you can open it." leadingIcon={<Icon name="user-6-line" />} />
 *   <RadioCard value="team" label="Team" description="Everyone you invite can open it." leadingIcon={<Icon name="team-line" />} />
 * </RadioGroup>
 * ```
 */
export function RadioCard(props: RadioCardProps) {
  const {
    label,
    sublabel,
    badge,
    description,
    leadingIcon,
    media,
    disabled: _disabled = radioCardDefaults.disabled,
    className,
    style,
    actions: _actions,
    controlPosition: _controlPosition,
    ...inputProps
  } = props as RadioCardProps & UnsupportedCardProps
  const { group, titleId, descriptionId, disabled, input } = useRadio(props)
  devWarn('RadioCard', getRadioCardIssues(props, group !== null))

  return (
    <label className={cx('ads-radio', 'ads-radio-card', disabled && 'ads-radio--disabled ads-radio-card--disabled', className)}
      style={style} htmlFor={input.id}>
      {media ? <span className="ads-radio-card__media" aria-hidden="true">{media}</span>
        : leadingIcon ? <span className="ads-radio-card__icon" aria-hidden="true">{leadingIcon}</span> : null}
      <RadioText {...{ label, sublabel, badge, description, disabled, titleId, descriptionId }} strong />
      <RadioControl {...inputProps} {...input} />
    </label>
  )
}

/**
 * A question with its options, `Radio` or `RadioCard`. It keeps the answer, names the options for
 * the form and shows the error. Tab moves to the chosen option and the arrow keys choose another.
 *
 * Use it controlled (`value` and `onValueChange`) or let a form read it (`name` and `defaultValue`).
 * @example
 * ```tsx
 * import { Radio, RadioGroup } from '@joseebasanta/agentic-design-system'
 *
 * <RadioGroup label="Why are you leaving?" required value={reason} onValueChange={setReason} error={error}>
 *   <Radio value="price" label="It costs too much" />
 *   <Radio value="features" label="It does not do what I need" />
 *   <Radio value="other" label="Something else" />
 * </RadioGroup>
 * ```
 */
export function RadioGroup(props: RadioGroupProps) {
  const {
    children,
    label,
    sublabel,
    description,
    error,
    name: requestedName,
    value,
    defaultValue,
    onValueChange,
    required = radioGroupDefaults.required,
    disabled = radioGroupDefaults.disabled,
    className,
    id: requestedId,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    onChange: _onChange,
    ...attributes
  } = props as RadioGroupProps & { onChange?: unknown }
  devWarn('RadioGroup', getRadioGroupIssues(props))

  const generatedId = useId()
  const id = requestedId ?? `ads-radio-group-${generatedId}`
  const name = requestedName ?? id
  const invalid = typeof error === 'string' && error.trim() !== ''
  const descriptionId = description ? `${id}-description` : undefined
  const errorId = invalid ? `${id}-error` : undefined
  const context = useMemo(() => ({ name, value, defaultValue, required, disabled, onValueChange }),
    [name, value, defaultValue, required, disabled, onValueChange])

  return (
    <div
      {...attributes}
      id={id}
      role="radiogroup"
      aria-labelledby={labelledBy ?? (label ? `${id}-label` : undefined)}
      aria-describedby={[describedBy, descriptionId, errorId].filter(Boolean).join(' ') || undefined}
      aria-required={required || undefined}
      aria-invalid={invalid || undefined}
      aria-disabled={disabled || undefined}
      className={cx('ads-radio-group', className)}
    >
      {(label || description) && (
        <div className="ads-radio-group__header">
          {label && <Label id={`${id}-label`} sublabel={sublabel} required={required}>{label}</Label>}
          {description && <p id={descriptionId} className="ads-type-paragraph-sm ads-radio-group__description">{description}</p>}
        </div>
      )}
      <div className="ads-radio-group__options">
        <RadioGroupContext value={context}>{children}</RadioGroupContext>
      </div>
      {invalid && <HintText id={errorId} appearance="error">{error}</HintText>}
    </div>
  )
}
