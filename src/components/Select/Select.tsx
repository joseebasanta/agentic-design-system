import { createContext, use, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, CSSProperties, KeyboardEvent, ReactNode, Ref } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { InputSlot } from '../../internal/InputSlot'
import { HintText } from '../HintText'
import { Label } from '../Label'
import { compactSelectDefaults, inlineSelectDefaults, selectDefaults, selectOptionDefaults } from './Select.defaults'
import {
  getCompactSelectIssues, getInlineSelectIssues, getOptionListIssues, getSelectIssues, getSelectOptionIssues, selectSizes,
} from './Select.contract'
import './Select.css'

/** Height: medium 40, small 36, x-small 32 px. */
export type SelectSize = 'medium' | 'small' | 'x-small'
/** Which side of the field the list lines up with. */
export type SelectAlign = 'start' | 'end'

type ManagedAttributes = 'children' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'role' | 'className' | 'style' | 'ref'
  | 'aria-expanded' | 'aria-haspopup' | 'aria-controls' | 'aria-activedescendant' | 'aria-label' | 'aria-labelledby'
  | 'formAction' | 'formEncType' | 'formMethod' | 'formNoValidate' | 'formTarget' | 'popoverTarget' | 'popoverTargetAction'

interface SharedSelectProps extends Omit<ComponentPropsWithRef<'button'>, ManagedAttributes> {
  /** `SelectOption`s, in `SelectGroup`s when there are different kinds. */
  children?: ReactNode
  /** The value of the chosen option. An empty string means no answer yet. Use it with `onValueChange`. */
  value?: string
  /** The value at the start, when a plain form reads the answer by its `name`. */
  defaultValue?: string
  /** Runs with the value of the option when people choose another one. */
  onValueChange?: (value: string) => void
  /** Name of the answer in a form. */
  name?: string
  /** What the browser may fill in: "country". The option values or texts must match. */
  autoComplete?: string
  /**
   * People cannot open it, and a form does not send it.
   * @default false
   */
  disabled?: boolean
  /** The button that shows the answer. */
  ref?: Ref<HTMLButtonElement>
}

export interface SelectProps extends Omit<SharedSelectProps, 'aria-invalid'> {
  /** Required visible name of the field: "Country". */
  label: string
  /** Muted text after the label: "(Optional)". Do not combine "(Optional)" with `required`. */
  sublabel?: string
  /** A `CompactButton` with an info icon after the label. It must open something, such as an explanation. */
  info?: ReactNode
  /** One short sentence under the field. Hidden while there is an `error`. */
  hint?: string
  /** What to do, when the answer is missing or wrong: "Select a country." It replaces the hint. */
  error?: string
  /**
   * Height: medium 40, small 36, x-small 32 px. Use the same as the fields around it.
   * @default 'medium'
   */
  size?: SelectSize
  /**
   * Shows while there is no answer. Say what to choose: "Select a country".
   * @default 'Select an option'
   */
  placeholder?: string
  /** Decorative icon at the start: `<Icon name="global-line" />`. The picture of the chosen option replaces it. */
  leadingIcon?: ReactNode
  /**
   * There must be an answer. Shows a "*". A form without one is not sent, and the browser's message shows under the field.
   * @default false
   */
  required?: boolean
  /** Class for the root element with the label, the field and the hint. Native attributes and `ref` go to the button. */
  className?: string
  /** Style for the root element. */
  style?: CSSProperties
}

export interface CompactSelectProps extends SharedSelectProps {
  /** What people choose, for screen readers: "Rows per page". It is not visible, so the page around must make it clear. */
  label: string
  /**
   * Height: medium 40, small 36, x-small 32 px. Inside a `TextInput` it follows the field.
   * @default 'medium'
   */
  size?: SelectSize
  /**
   * Shows while there is no answer, if there is no `leadingIcon`.
   * @default 'Select'
   */
  placeholder?: string
  /** Shows instead of the placeholder while there is no answer: `<Icon name="global-line" />`. */
  leadingIcon?: ReactNode
  /**
   * Which side the list lines up with. Use `end` at the end of a row. It moves by itself when it does not fit.
   * @default 'start', or 'end' at the end of a TextInput
   */
  align?: SelectAlign
  /** Class for the root element. Native attributes and `ref` go to the button. */
  className?: string
  /** Style for the root element. */
  style?: CSSProperties
}

export interface InlineSelectProps extends SharedSelectProps {
  /** What people choose, for screen readers: "Currency". The text around it must make it clear to everyone else. */
  label: string
  /**
   * Shows while there is no answer. Better: start with one.
   * @default 'Select'
   */
  placeholder?: string
  /** Decorative icon at the start. The picture of the chosen option replaces it. */
  leadingIcon?: ReactNode
  /**
   * Which side the list lines up with. It moves by itself when it does not fit.
   * @default 'start', or 'end' at the end of a TextInput
   */
  align?: SelectAlign
  /** Class for the root element. Native attributes and `ref` go to the button. */
  className?: string
  /** Style for the root element. */
  style?: CSSProperties
}

export interface SelectGroupProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'title' | 'role'> {
  /** What the options have in common: "Europe". Without it, a line separates the group from the one above. */
  title?: string
  /** `SelectOption`s. */
  children?: ReactNode
}

export interface SelectOptionProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'role' | 'id' | 'onClick' | 'onSelect' | 'onPointerMove'> {
  /** What the form and `onValueChange` get. Every option in the list has another one. */
  value: string
  /** The text people choose, in a few words: "France". */
  children: string
  /**
   * What the closed `CompactSelect` or `InlineSelect` shows instead of the text: "EUR" for "Euro".
   * Screen readers still say the text.
   */
  shortLabel?: string
  /** Short muted text after the label, only in the list: "@james". */
  sublabel?: string
  /** Decorative icon: `<Icon name="home-4-line" />`. The row sets its size. */
  leadingIcon?: ReactNode
  /** A picture instead of an icon: a flag, a logo, or `<Avatar size={20} name="Wei Chen" />`. */
  media?: ReactNode
  /** One `<Badge>` after the text, such as "New". It also shows in the closed `Select`. */
  badge?: ReactNode
  /**
   * People can read the option but not choose it. Leave out what somebody can never choose.
   * @default false
   */
  disabled?: boolean
}

type Look = 'field' | 'compact' | 'inline'

/**
 * The options render in three places: the chosen one in the closed field, all of them in a hidden
 * native select for the form, and all of them in the open list.
 */
interface Place {
  place: 'field' | 'form' | 'list'
  look: Look
  value: string
  /** The `id` of the row that Enter would choose, and whether it was reached with the keyboard. */
  active?: { id: string; byKey: boolean }
  choose?: (value: string) => void
  point?: (id: string) => void
}

const PlaceContext = createContext<Place | undefined>(undefined)

/** From the Figma prototype. */
const listGap = 10
/** Eight and a half rows, so people see that there is more. */
const listHeight = 346
const windowEdge = 8

/** Below the field, or above it when there is more room. Never outside the window. */
function placeList(panel: HTMLElement, field: HTMLElement, align: SelectAlign) {
  const target = field.getBoundingClientRect()
  // Inside a TextInput the list keeps its distance from the whole field.
  const { top, bottom } = (field.closest('.ads-text-input__field') ?? field).getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  panel.style.minWidth = `${Math.min(target.width, clientWidth - 2 * windowEdge)}px`
  const list = panel.firstElementChild!
  const height = Math.min(listHeight, panel.offsetHeight + list.scrollHeight - list.clientHeight)
  const below = clientHeight - bottom - listGap - windowEdge
  const above = top - listGap - windowEdge
  const up = height > below && above > below
  panel.style.maxHeight = `${Math.max(80, Math.min(listHeight, up ? above : below))}px`
  panel.style.top = up ? 'auto' : `${Math.max(windowEdge, bottom + listGap)}px`
  panel.style.bottom = up ? `${clientHeight - top + listGap}px` : 'auto'
  const atLeft = (align === 'start') === (getComputedStyle(field).direction !== 'rtl')
  const left = Math.min(atLeft ? target.left : target.right - panel.offsetWidth, clientWidth - panel.offsetWidth - windowEdge)
  panel.style.left = `${Math.max(windowEdge, left)}px`
}

interface ControlProps extends SharedSelectProps {
  /** The public component, for warnings. */
  component: 'Select' | 'CompactSelect' | 'InlineSelect'
  /** Which of the three looks to draw. */
  look: Look
  /** The name for screen readers, when no visible label gives it. */
  label?: string
  /** The `id` of the visible label. */
  labelId?: string
  /** The text without an answer. */
  placeholder: string
  /** The icon without an answer, or when the chosen option has no picture. */
  leadingIcon?: ReactNode
  /** The edge of the field where the list lines up. */
  align: SelectAlign
  /** Whether the form needs an answer. */
  required?: boolean
  /** The browser's own message when a required answer is missing, and nothing once there is one. */
  onValidity?: (message: string | undefined) => void
  /** For the element around the field and its list. */
  className?: string
  /** For the element around the field and its list. */
  style?: CSSProperties
}

/** The field and its list. The three public components put it in a different look. */
function SelectControl({
  component, look, label, labelId, children, value: controlled, defaultValue = '', onValueChange, name, autoComplete, form,
  placeholder, leadingIcon, align, required = false, disabled, onValidity, className, style, ref,
  onKeyDown, onKeyUp, onClick, onBlur, onMouseDown, ...attributes
}: ControlProps) {
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const native = useRef<HTMLSelectElement>(null)
  const openedWith = useRef<string>(undefined)
  const typed = useRef({ text: '', at: 0 })
  useImperativeHandle(ref, () => button.current!, [])
  const listId = useId()
  const [inner, setInner] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<Place['active']>()
  const value = controlled ?? inner

  const rows = () => [...panel.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []]

  function choose(next: string) {
    onValidity?.(undefined)
    if (next === value) return
    setInner(next)
    onValueChange?.(next)
  }

  function moveTo(row: HTMLElement | undefined, byKey: boolean) {
    if (!row) return
    setActive({ id: row.id, byKey })
    row.scrollIntoView({ block: 'nearest' })
  }

  function show(key?: string) {
    openedWith.current = key
    typed.current = { text: '', at: 0 }
    button.current?.focus()
    setOpen(true)
  }

  function findTyped(key: string, at: number, current: number) {
    const all = rows()
    const text = (at - typed.current.at < 500 ? typed.current.text : '') + key.toLowerCase()
    typed.current = { text, at }
    // The same letter again goes to the next option that starts with it.
    const again = [...text].every((letter) => letter === text[0])
    const from = again ? current + 1 : Math.max(current, 0)
    return [...all.slice(from), ...all.slice(0, from)]
      .find((row) => row.querySelector('.ads-select-option__label')?.textContent.toLowerCase().startsWith(again ? text[0]! : text))
  }

  useLayoutEffect(() => {
    const list = panel.current
    const field = button.current
    if (!open || !list || !field) return
    const place = (event?: Event) => {
      // Scrolling the list itself moves nothing.
      if (!(event?.target instanceof Node && list.contains(event.target))) placeList(list, field, align)
    }
    list.showPopover()
    place()

    const all = rows()
    const chosen = all.findIndex((row) => row.ariaSelected === 'true')
    const key = openedWith.current
    const start = key === 'Home' ? all[0] : key === 'End' ? all.at(-1) : all[Math.max(chosen, 0)]
    moveTo((key?.length === 1 && key !== ' ' ? findTyped(key, performance.now(), chosen) : undefined) ?? start, key !== undefined)

    const resized = new ResizeObserver(() => place())
    resized.observe(list)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      resized.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      list.hidePopover()
      setActive(undefined)
    }
    // Only opening places the list and picks the first row.
  }, [open, align])

  useEffect(() => {
    if (open) devWarn(component, getOptionListIssues(rows().map((row) => row.dataset.value ?? ''), value))
  }, [open, component, value])

  // A form reset gives the first answer back.
  const latest = useRef(value)
  useLayoutEffect(() => { latest.current = value })
  const inForm = name !== undefined || required
  useEffect(() => {
    const owner = native.current?.form
    if (!owner) return
    const reset = () => {
      setInner(defaultValue)
      onValidity?.(undefined)
      // The browser resets its own fields after this event.
      setTimeout(() => { if (native.current) native.current.value = latest.current })
    }
    owner.addEventListener('reset', reset)
    return () => owner.removeEventListener('reset', reset)
  }, [inForm, form, defaultValue])

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event
    const plain = !event.ctrlKey && !event.metaKey && !event.altKey
    // A space belongs to the text while people type a name with two words.
    const typing = plain && key.length === 1 && (key !== ' ' || (open && typed.current.text !== '' && performance.now() - typed.current.at < 500))
    if (!open) {
      if (typing || ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) {
        event.preventDefault()
        if (!event.repeat) show(key)
      }
      return
    }
    const all = rows()
    const current = all.findIndex((row) => row.id === active?.id)
    const go = (index: number) => {
      event.preventDefault()
      moveTo(all[Math.max(0, Math.min(index, all.length - 1))], true)
    }
    if (key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    } else if (typing) {
      event.preventDefault()
      moveTo(findTyped(key, performance.now(), current), true)
    } else if (key === 'Enter' || key === ' ' || key === 'Tab' || (key === 'ArrowUp' && event.altKey)) {
      // Tab goes on to the next field by itself.
      if (key !== 'Tab') event.preventDefault()
      // Holding the key that opened the list must not choose.
      if (!event.repeat) {
        if (all[current]?.ariaDisabled !== 'true') all[current]?.click()
        else if (key === 'Tab') setOpen(false)
      }
    } else if (key === 'ArrowDown') go(current + 1)
    else if (key === 'ArrowUp') go(current - 1)
    else if (key === 'PageDown') go(current + 8)
    else if (key === 'PageUp') go(current - 8)
    else if (key === 'Home') go(0)
    else if (key === 'End') go(all.length - 1)
  }

  const shared = { look, value }
  return (
    <span className={cx('ads-select__control', `ads-select__control--${look}`, className)} style={style}>
      <button
        {...attributes}
        ref={button}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? active?.id : undefined}
        aria-label={labelId ? undefined : label}
        aria-labelledby={labelId}
        aria-required={required || undefined}
        className="ads-type-paragraph-sm ads-select__field"
        onMouseDown={(event) => {
          onMouseDown?.(event)
          // The click moves the focus. Safari would take it away first, which closes the list.
          event.preventDefault()
        }}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          if (open) setOpen(false)
          else show()
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (!event.defaultPrevented) handleKey(event)
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event)
          // Firefox clicks a button when Space goes up.
          if (event.key === ' ') event.preventDefault()
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setOpen(false)
        }}
      >
        {leadingIcon != null && leadingIcon !== false && <span className="ads-select__picture ads-select__icon" aria-hidden="true">{leadingIcon}</span>}
        <PlaceContext value={{ ...shared, place: 'field' }}>{children}</PlaceContext>
        <span className="ads-select__placeholder">{placeholder}</span>
        <Icon name={open ? 'arrow-up-s-line' : 'arrow-down-s-line'} size={20} className="ads-select__arrow" />
      </button>
      {inForm && (
        // Sends the answer, and takes what the browser fills in. People and screen readers use the button.
        <select ref={native} className="ads-select__native" tabIndex={-1} aria-hidden="true" name={name} form={form}
          autoComplete={autoComplete} required={required} disabled={disabled} value={value}
          onChange={(event) => choose(event.target.value)}
          onFocus={() => button.current?.focus()}
          onInvalid={(event) => onValidity?.(event.currentTarget.validationMessage)}>
          <option value="" />
          <PlaceContext value={{ ...shared, place: 'form' }}>{children}</PlaceContext>
        </select>
      )}
      <span ref={panel} popover="manual" className="ads-select__panel" onMouseDown={(event) => event.preventDefault()}>
        {open && (
          <span id={listId} role="listbox" aria-label={labelId ? undefined : label} aria-labelledby={labelId} className="ads-select__list">
            <PlaceContext value={{
              ...shared,
              place: 'list',
              active,
              choose: (next) => { choose(next); setOpen(false) },
              point: (id) => { if (id !== active?.id) setActive({ id, byKey: false }) },
            }}>{children}</PlaceContext>
          </span>
        )}
      </span>
    </span>
  )
}

const knownSize = (size: SelectSize) => selectSizes.includes(size) ? size : selectDefaults.size

/**
 * A field where people choose one option from a list that opens. Use it for about seven options or
 * more. RadioGroup shows a few options at once, and Dropdown is for actions.
 *
 * Native button attributes, events and `ref` go to the button; `className` and `style` go to the
 * root element.
 * @example
 * ```tsx
 * import { Icon, Select, SelectOption } from '@joseebasanta/agentic-design-system'
 *
 * <Select label="Payment type" value={type} onValueChange={setType} placeholder="Select a type">
 *   <SelectOption value="rent" leadingIcon={<Icon name="home-4-line" />}>Rent</SelectOption>
 *   <SelectOption value="taxes" leadingIcon={<Icon name="file-list-2-line" />}>Taxes</SelectOption>
 * </Select>
 * ```
 */
export function Select(props: SelectProps) {
  const {
    label, sublabel, info, hint, error, size = selectDefaults.size, placeholder = selectDefaults.placeholder,
    required = selectDefaults.required, disabled = selectDefaults.disabled, className, style, id: requestedId,
    'aria-describedby': describedBy, ref, ...control
  } = props
  devWarn('Select', getSelectIssues(props))
  const button = useRef<HTMLButtonElement>(null)
  useImperativeHandle(ref, () => button.current!, [])
  const generatedId = useId()
  const id = requestedId ?? `ads-select-${generatedId}`
  const [missing, setMissing] = useState<string>()
  const problem = typeof error === 'string' && error.trim() !== '' ? error : missing
  const message = problem ?? hint
  const messageId = message ? `${id}-message` : undefined

  return (
    <div className={cx('ads-select', `ads-select--${knownSize(size)}`, className)} style={style}>
      <Label id={`${id}-label`} htmlFor={id} sublabel={sublabel} required={required} info={info}
        onClick={(event) => {
          // Moves to the field, as with a native select. It does not open the list.
          event.preventDefault()
          button.current?.focus()
        }}>{label}</Label>
      <SelectControl {...control} ref={button} component="Select" look="field" id={id} labelId={`${id}-label`} align="start"
        placeholder={placeholder} required={required} disabled={disabled} onValidity={setMissing}
        aria-invalid={problem ? true : undefined}
        aria-describedby={[describedBy, messageId].filter(Boolean).join(' ') || undefined} />
      {message && <HintText id={messageId} appearance={problem ? 'error' : 'neutral'} disabled={disabled}>{message}</HintText>}
    </div>
  )
}

/**
 * A small select without a visible label, where space is limited: rows per page, a country code.
 * It shows the picture of the chosen option, or its `shortLabel`. Inside a TextInput
 * (`leadingSelect`, `trailingSelect`) it becomes part of the field.
 * @example
 * ```tsx
 * import { CompactSelect, SelectOption, TextInput } from '@joseebasanta/agentic-design-system'
 *
 * <CompactSelect label="Rows per page" size="small" value={rows} onValueChange={setRows}>
 *   <SelectOption value="25" shortLabel="25">25 rows</SelectOption>
 *   <SelectOption value="50" shortLabel="50">50 rows</SelectOption>
 * </CompactSelect>
 *
 * <TextInput label="Amount" inputMode="decimal" trailingSelect={
 *   <CompactSelect label="Currency" name="currency" defaultValue="eur">
 *     <SelectOption value="eur" shortLabel="EUR">Euro</SelectOption>
 *     <SelectOption value="usd" shortLabel="USD">US dollar</SelectOption>
 *   </CompactSelect>
 * } />
 * ```
 */
export function CompactSelect(props: CompactSelectProps) {
  const slot = use(InputSlot)
  const {
    size = compactSelectDefaults.size, placeholder = compactSelectDefaults.placeholder,
    align = slot?.side ?? compactSelectDefaults.align, disabled = compactSelectDefaults.disabled, className, ...control
  } = props
  devWarn('CompactSelect', getCompactSelectIssues(props, slot !== undefined))
  return (
    <SelectControl {...withoutFieldProps(control)} component="CompactSelect" look="compact" align={align} placeholder={placeholder}
      disabled={disabled || slot?.disabled}
      className={cx('ads-select', `ads-select--${slot?.size ?? knownSize(size)}`, slot && 'ads-select--in-input', className)} />
  )
}

/**
 * A select that looks like text, for a choice inside a sentence or at the end of a TextInput
 * (`trailingSelect`): "Show prices in USD".
 * @example
 * ```tsx
 * import { InlineSelect, SelectOption } from '@joseebasanta/agentic-design-system'
 *
 * Show prices in{' '}
 * <InlineSelect label="Currency" value={currency} onValueChange={setCurrency}>
 *   <SelectOption value="usd" shortLabel="USD">US dollar</SelectOption>
 *   <SelectOption value="eur" shortLabel="EUR">Euro</SelectOption>
 * </InlineSelect>
 * ```
 */
export function InlineSelect(props: InlineSelectProps) {
  const slot = use(InputSlot)
  const {
    placeholder = inlineSelectDefaults.placeholder, align = slot?.side ?? inlineSelectDefaults.align,
    disabled = inlineSelectDefaults.disabled, className, ...control
  } = props
  devWarn('InlineSelect', getInlineSelectIssues(props))
  return (
    <SelectControl {...withoutFieldProps(control)} component="InlineSelect" look="inline" align={align} placeholder={placeholder}
      disabled={disabled || slot?.disabled} className={cx('ads-select', className)} />
  )
}

/** What an untyped caller might pass. Removed, so it never reaches the DOM. */
function withoutFieldProps<Props extends object>(props: Props) {
  const rest = { ...props } as Record<string, unknown>
  for (const prop of ['size', 'error', 'required', 'hint', 'options']) delete rest[prop]
  return rest as Props
}

/**
 * Options of the same kind in a select, with a title or a line above them.
 * @example
 * ```tsx
 * import { SelectGroup, SelectOption } from '@joseebasanta/agentic-design-system'
 *
 * <SelectGroup title="Europe">
 *   <SelectOption value="fr">France</SelectOption>
 * </SelectGroup>
 * ```
 */
export function SelectGroup({ title, children, className, ...attributes }: SelectGroupProps) {
  const id = useId()
  if (use(PlaceContext)?.place !== 'list') return children
  return (
    <span {...attributes} role="group" aria-labelledby={title ? id : undefined} className={cx('ads-select-group', title && 'ads-select-group--titled', className)}>
      {title && <span id={id} role="presentation" className="ads-type-subheading-xs ads-select-group__title">{title}</span>}
      {children}
    </span>
  )
}

/**
 * One option of a Select, CompactSelect or InlineSelect.
 * @example
 * ```tsx
 * import { Avatar, SelectOption } from '@joseebasanta/agentic-design-system'
 *
 * <SelectOption value="wei" media={<Avatar size={20} name="Wei Chen" />} sublabel="@wei">Wei Chen</SelectOption>
 * ```
 */
export function SelectOption(props: SelectOptionProps) {
  const {
    value, children, shortLabel, sublabel, leadingIcon, media, badge, disabled = selectOptionDefaults.disabled, className, ...attributes
  } = props
  const select = use(PlaceContext)
  const id = useId()
  devWarn('SelectOption', getSelectOptionIssues(props, select !== undefined))
  if (!select) return null

  const chosen = value === select.value
  if (select.place === 'form') return <option value={value} disabled={disabled}>{children}</option>

  const hasMedia = media != null && media !== false
  const picture = hasMedia ? media : leadingIcon
  const hasPicture = picture != null && picture !== false
  const image = hasPicture && <span aria-hidden="true" className={cx('ads-select__picture', hasMedia ? 'ads-select__media' : 'ads-select__icon')}>{picture}</span>

  if (select.place === 'field') {
    if (!chosen) return null
    const short = select.look === 'field' ? undefined : shortLabel
    // The picture says enough in the small one, as in Figma. Screen readers get the text.
    const hidden = short !== undefined || (select.look === 'compact' && hasPicture)
    return (
      <span className="ads-select__chosen">
        {image}
        <span className={hidden ? 'ads-select__visually-hidden' : 'ads-select__text'}>{children}</span>
        {short !== undefined && <span aria-hidden="true" className="ads-select__text">{short}</span>}
        {select.look === 'field' && badge}
      </span>
    )
  }

  const active = select.active?.id === id
  return (
    // The keyboard is on the button, which points at the active row.
    <span {...attributes} id={id} role="option" aria-selected={chosen} aria-disabled={disabled || undefined} data-value={value}
      className={cx('ads-select-option', active && 'ads-select-option--active', active && select.active?.byKey && 'ads-select-option--by-key', className)}
      onPointerMove={(event) => { if (event.pointerType === 'mouse') select.point?.(id) }}
      onClick={() => { if (!disabled) select.choose?.(value) }}>
      {image}
      <span className="ads-select-option__text">
        <span className="ads-type-paragraph-sm ads-select-option__label">{children}</span>
        {sublabel && <>{' '}<span className="ads-type-paragraph-xs ads-select-option__sublabel">{sublabel}</span></>}
      </span>
      {badge}
      {chosen && <Icon name="check-line" size={20} className="ads-select-option__check" />}
    </span>
  )
}
