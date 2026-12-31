import { Children, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { ComponentPropsWithRef, MouseEvent, ReactNode, Ref } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import { tagDefaults } from './Tag.defaults'
import { getTagGroupIssues, getTagIssues, tagVisualStyles } from './Tag.contract'
import './Tag.css'

/** stroke is white with a border; lighter is light gray, for a white surface with many other borders. */
export type TagVisualStyle = 'stroke' | 'lighter'

interface TagBaseProps {
  /** One to three words, or a name: "Design", "James Brown". */
  children: string
  /**
   * `stroke` is white with a border. `lighter` is light gray and quieter. Use the same in a group.
   * @default 'stroke'
   */
  visualStyle?: TagVisualStyle
  /** Short muted text after the label, such as how many there are: "(4)". */
  sublabel?: string
  /** Decorative icon before the label: `<Icon name="hashtag" />`. The tag sets its size. */
  leadingIcon?: ReactNode
  /**
   * A picture before the label: an `Avatar`, a flag or a logo. The tag makes it 16 px. Screen
   * readers skip it, so the label must say who or what it is.
   */
  media?: ReactNode
}

// `media` is also an old attribute of links.
type Managed = 'children' | 'color' | 'dangerouslySetInnerHTML' | 'media'

interface CanBeDisabled {
  /**
   * Gray look, and nothing can be pressed. Say why nearby. For a tag that people may read but not
   * remove, leave `onDismiss` out instead.
   * @default false
   */
  disabled?: boolean
}

/** A label that does nothing. */
export interface TagLabelProps extends TagBaseProps, CanBeDisabled, Omit<ComponentPropsWithRef<'span'>, Managed | 'onClick'> {
  onDismiss?: never
  dismissLabel?: never
  onClick?: never
  href?: never
}

/** A tag with an "x". */
export interface TagDismissProps extends TagBaseProps, CanBeDisabled, Omit<ComponentPropsWithRef<'span'>, Managed | 'onClick'> {
  /** Adds the "x" button, and runs when people press it. Remove the tag from your list. */
  onDismiss: (event: MouseEvent<HTMLButtonElement>) => void
  /** Name of the "x" button for screen readers. The default is "Remove" and the label: "Remove Design". Translate it. */
  dismissLabel?: string
  onClick?: never
  href?: never
}

/** A tag that is a button. */
export interface TagButtonProps extends TagBaseProps, CanBeDisabled, Omit<ComponentPropsWithRef<'button'>, Managed | 'type' | 'disabled'> {
  /** Makes the whole tag a button. */
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
  /** Set it when the tag turns a filter on and off. While it is true the tag shows the active look. */
  'aria-pressed'?: ComponentPropsWithRef<'button'>['aria-pressed']
  onDismiss?: never
  dismissLabel?: never
  href?: never
}

/** A tag that is a link. */
export interface TagLinkProps extends TagBaseProps, Omit<ComponentPropsWithRef<'a'>, Managed | 'href'> {
  /** Makes the whole tag a link, such as to all articles about a topic. */
  href: string
  onDismiss?: never
  dismissLabel?: never
  disabled?: never
}

/** A tag does one thing: `onDismiss`, `onClick` or `href`. Without them it is only a label. */
export type TagProps = TagLabelProps | TagDismissProps | TagButtonProps | TagLinkProps

export interface TagGroupProps extends Omit<ComponentPropsWithRef<'ul'>, 'children' | 'color' | 'role'> {
  /** `Tag` components. Give each a `key` from your data, not its place in the list. */
  children?: ReactNode
  /** What the tags are, such as "Topics". Required, unless `aria-labelledby` points to a visible heading. */
  'aria-label'?: string
}

/** What an untyped caller might pass or mix. */
type AnyTagProps = TagBaseProps & CanBeDisabled & Omit<ComponentPropsWithRef<'button'>, Managed | 'type' | 'ref' | 'onClick'> & {
  ref?: Ref<never>
  href?: string
  onDismiss?: TagDismissProps['onDismiss']
  dismissLabel?: string
  onClick?: (event: never) => void
  active?: unknown
  selected?: unknown
}

/**
 * A small label for a topic, a person or a filter, that people can remove, press or follow.
 *
 * Use Badge for a word or number that only informs, and StatusBadge for the state of something.
 * @example
 * ```tsx
 * import { Tag, TagGroup } from '@joseebasanta/agentic-design-system'
 *
 * <TagGroup aria-label="Topics">
 *   {topics.map((topic) => <Tag key={topic} onDismiss={() => remove(topic)}>{topic}</Tag>)}
 * </TagGroup>
 * ```
 */
export function Tag(props: TagProps) {
  const {
    children,
    visualStyle = tagDefaults.visualStyle,
    sublabel,
    leadingIcon,
    media,
    disabled = tagDefaults.disabled,
    onDismiss,
    dismissLabel = `Remove ${children}`,
    onClick,
    href,
    'aria-pressed': pressed,
    className,
    ref,
    active: _active,
    selected: _selected,
    ...attributes
  } = props as AnyTagProps
  const LinkComponent = useLinkComponent()
  devWarn('Tag', getTagIssues(props))

  const picture = media != null && media !== false
    ? <span className="ads-tag__media" aria-hidden="true">{media}</span>
    : leadingIcon != null && leadingIcon !== false && <span className="ads-tag__icon" aria-hidden="true">{leadingIcon}</span>
  // Untyped callers can pass anything: fall back to the default.
  const look = tagVisualStyles.find((option) => option === visualStyle) ?? tagDefaults.visualStyle
  const classes = cx(
    'ads-tag', 'ads-type-label-xs', `ads-tag--${look}`,
    picture && 'ads-tag--with-picture', disabled && 'ads-tag--disabled', className,
  )
  const content = <>
    {picture}
    <span className="ads-tag__text">
      {children}
      {sublabel && <> <span className="ads-type-paragraph-xs ads-tag__sublabel">{sublabel}</span></>}
    </span>
  </>

  if (!onDismiss && href !== undefined && !disabled) {
    return (
      <LinkComponent {...attributes as ComponentPropsWithRef<'a'>} ref={ref as Ref<HTMLAnchorElement>} href={href} className={classes}
        onClick={onClick as TagLinkProps['onClick']}>{content}</LinkComponent>
    )
  }
  if (!onDismiss && onClick && href === undefined) {
    return (
      <button {...attributes} ref={ref as Ref<HTMLButtonElement>} type="button" disabled={disabled} aria-pressed={pressed} className={classes}
        onClick={onClick as TagButtonProps['onClick']}>{content}</button>
    )
  }
  return (
    // A span cannot be disabled. As a group it can, so screen readers hear it too.
    <span {...attributes as ComponentPropsWithRef<'span'>} {...disabled && { role: 'group', 'aria-disabled': true }}
      ref={ref as Ref<HTMLSpanElement>} className={classes}>
      {content}
      {onDismiss && (
        <button type="button" className="ads-tag__dismiss" aria-label={dismissLabel} disabled={disabled} onClick={onDismiss}>
          <Icon name="close-fill" size={16} />
        </button>
      )}
    </span>
  )
}

/**
 * A list of tags that goes on to the next line when there is no room. When people remove a tag
 * with the keyboard, the focus goes to the next one, so they can go on.
 *
 * After the last tag is gone, move the focus yourself, such as to the field that adds tags.
 * @example
 * ```tsx
 * import { Tag, TagGroup } from '@joseebasanta/agentic-design-system'
 *
 * <TagGroup aria-label="Filter by topic">
 *   <Tag aria-pressed={design} onClick={() => setDesign(!design)}>Design</Tag>
 *   <Tag aria-pressed={code} onClick={() => setCode(!code)}>Code</Tag>
 * </TagGroup>
 * ```
 */
export function TagGroup(props: TagGroupProps) {
  const { children, className, ref, onFocus, onBlur, ...attributes } = props
  devWarn('TagGroup', getTagGroupIssues(props))
  const list = useRef<HTMLUListElement>(null)
  useImperativeHandle<HTMLUListElement | null, HTMLUListElement | null>(ref, () => list.current)
  const focused = useRef<{ element: Element; index: number } | null>(null)

  // React sends no blur when it removes the element that has the focus, so `focused` still has it here.
  useLayoutEffect(() => {
    const last = focused.current
    if (!last || last.element.isConnected) return
    focused.current = null
    // Something else, such as a dialog, may have taken the focus already.
    const { activeElement, body } = document
    if (activeElement && activeElement !== body) return
    const items = [...list.current?.children ?? []]
    const closest = [...items.slice(last.index), ...items.slice(0, last.index).reverse()]
    const next = closest.map((item) => item.querySelector<HTMLElement>('button:not(:disabled), a[href]')).find(Boolean)
    next?.focus()
  })

  const tags = Children.toArray(children)
  if (tags.length === 0) return null
  return (
    // Safari drops the list role without bullets, so it is set again.
    <ul {...attributes} ref={list} role="list" className={cx('ads-tag-group', className)}
      onFocus={(event) => {
        const item = event.target.closest('li')
        focused.current = { element: event.target, index: item ? [...event.currentTarget.children].indexOf(item) : 0 }
        onFocus?.(event)
      }}
      onBlur={(event) => {
        focused.current = null
        onBlur?.(event)
      }}>
      {tags.map((tag, index) => (
        <li key={typeof tag === 'object' && 'key' in tag && tag.key != null ? tag.key : index} className="ads-tag-group__item">{tag}</li>
      ))}
    </ul>
  )
}
