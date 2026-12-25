import { Children, createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { avatarDefaults, avatarGroupDefaults, compactAvatarGroupDefaults } from './Avatar.defaults'
import {
  avatarBottomStatuses, avatarColors, avatarSizes, avatarTopStatuses, compactAvatarGroupSizes,
  getAvatarGroupIssues, getAvatarIssues, getCompactAvatarGroupIssues,
} from './Avatar.contract'
import { BottomStatus, Person, TopStatus } from './Avatar.status'
import './Avatar.css'

/** Width and height in pixels. */
export type AvatarSize = 80 | 72 | 64 | 56 | 48 | 40 | 32 | 24 | 20
export type AvatarColor = 'gray' | 'yellow' | 'blue' | 'sky' | 'purple' | 'red'
export type AvatarTopStatus = 'verified' | 'pin' | 'favorite' | 'add' | 'remove' | 'notification'
export type AvatarBottomStatus = 'online' | 'offline' | 'busy' | 'away'

export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'color' | 'role' | 'onClick'> {
  /**
   * Full name of the person: "Sophia Williams". It gives the initials, and screen readers say it.
   * When the name is already written next to the avatar, add `aria-hidden` so it is not said twice.
   */
  name: string
  /** Picture of the person. It fills the circle; a transparent picture shows `color` behind it. */
  src?: string
  /**
   * Shown without a picture, or when it cannot load: `initials` (one letter up to 32, two from 40),
   * or `icon` for someone unknown: `<Avatar name="Unassigned" fallback="icon" />`.
   * @default 'initials'
   */
  fallback?: 'initials' | 'icon'
  /**
   * Background. It has no meaning, so give each person the same color everywhere.
   * @default 'gray'
   */
  color?: AvatarColor
  /**
   * Width and height in pixels. A group sets it for the avatars inside.
   * @default 40
   */
  size?: AvatarSize
  /**
   * Mark in the top corner. `add` and `remove` are not buttons: put the avatar inside a `<button>`
   * whose `aria-label` says the action.
   */
  topStatus?: AvatarTopStatus
  /** Dot in the bottom corner. Only the color changes, so write the status in words when it matters. */
  bottomStatus?: AvatarBottomStatus
  /** Company logo in the bottom corner, in place of `bottomStatus`: `{ name: 'Apex', logo: <img src="…" alt="" /> }`. */
  company?: { name: string; logo: ReactNode }
}

interface GroupProps extends Omit<ComponentPropsWithRef<'ul'>, 'children' | 'role'> {
  /** `Avatar` components, most important first. Their `size` and statuses are ignored. */
  children: ReactNode
  /** Number of all people, when you load only some of them. Without it, the avatars inside are counted. */
  total?: number
  /** Who these people are: "Reviewers". Use `aria-labelledby` when a heading already says it. */
  'aria-label'?: string
  /**
   * What screen readers say for "+9". Set it to translate.
   * @default (count) => `${count} more`
   */
  moreLabel?: (count: number) => string
}

export interface AvatarGroupProps extends GroupProps {
  /**
   * Avatars shown before "+9".
   * @default 4
   */
  max?: number
  /**
   * Width and height of every avatar, in pixels.
   * @default 40
   */
  size?: AvatarSize
}

export interface CompactAvatarGroupProps extends GroupProps {
  /**
   * Avatars shown before "+9".
   * @default 3
   */
  max?: number
  /**
   * Width and height of every avatar, in pixels. The pill is 4 px taller.
   * @default 24
   */
  size?: 40 | 32 | 24
  /**
   * `raised` has a soft shadow. `stroke` adds an outline, for white backgrounds.
   * @default 'raised'
   */
  visualStyle?: 'raised' | 'stroke'
}

/** Size that a group gives to its avatars. */
const GroupSize = createContext<AvatarSize | null>(null)

const initialsType: Record<AvatarSize, string> = {
  80: 'title-h5', 72: 'title-h5', 64: 'title-h5', 56: 'label-lg', 48: 'label-lg', 40: 'label-md', 32: 'label-sm', 24: 'label-xs', 20: 'label-xs',
}
const moreType: Record<AvatarSize, string> = {
  80: 'title-h5', 72: 'title-h5', 64: 'title-h5', 56: 'title-h5', 48: 'title-h6', 40: 'label-md', 32: 'label-sm', 24: 'label-xs', 20: 'subheading-2xs',
}
const compactMoreType = { 40: 'paragraph-md', 32: 'paragraph-sm', 24: 'paragraph-xs' } as const

/** Words for screen readers. `add` and `remove` say nothing: the button around the avatar does. */
const statusWords: Partial<Record<AvatarTopStatus | AvatarBottomStatus, string>> = {
  verified: 'verified', pin: 'pinned', favorite: 'favorite', notification: 'new notification',
  online: 'online', offline: 'offline', busy: 'busy', away: 'away',
}

/** First letter of the first and last words: "Ana María Ruiz" gives AR. Skips emoji and punctuation. */
function initialsOf(name: unknown, count: number) {
  const words = typeof name === 'string' ? name.trim().split(/\s+/) : []
  const letters = words.flatMap((word) => word.match(/[\p{L}\p{N}]\p{M}*/u)?.[0] ?? [])
  return (count === 1 ? letters.slice(0, 1) : [...new Set([0, letters.length - 1])].map((index) => letters[index])).join('').toUpperCase()
}

/**
 * A small round picture of a person: a photo, their initials or an icon. Use it to show who did,
 * wrote or owns something.
 *
 * It is a picture, not a button. Use AvatarGroup for several people.
 * @example
 * ```tsx
 * import { Avatar } from '@joseebasanta/agentic-design-system'
 *
 * // On its own: screen readers say "Sophia Williams, online"
 * <Avatar name="Sophia Williams" src="/people/sophia.jpg" bottomStatus="online" />
 *
 * // Next to the name: aria-hidden, so it is not said twice
 * <Avatar aria-hidden name="Emma Wright" color="sky" /> Emma Wright
 * ```
 */
export function Avatar(props: AvatarProps) {
  const {
    name, src, fallback, color, size, topStatus, bottomStatus, company, className,
    'aria-label': ariaLabel, 'aria-hidden': ariaHidden,
    ...attributes
  } = props
  const groupSize = useContext(GroupSize)
  devWarn('Avatar', getAvatarIssues(props, groupSize !== null))

  // Untyped callers can pass anything: fall back to the default, or show no status.
  const pixels = groupSize ?? avatarSizes.find((option) => option === size) ?? avatarDefaults.size
  const tone = avatarColors.find((option) => option === color) ?? avatarDefaults.color
  const top = groupSize === null ? avatarTopStatuses.find((option) => option === topStatus) : undefined
  const bottom = groupSize === null ? avatarBottomStatuses.find((option) => option === bottomStatus) : undefined
  const logo = groupSize === null && !bottom ? company : undefined

  const image = useRef<HTMLImageElement>(null)
  const [failedSrc, setFailedSrc] = useState<string>()
  // A picture from server HTML can fail before React listens for the error.
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth === 0) setFailedSrc(src)
  }, [src])

  const initials = fallback === 'icon' ? '' : initialsOf(name, pixels > 32 ? 2 : 1)
  const hidden = ariaHidden === true || ariaHidden === 'true'
  const label = ariaLabel ?? [name, top && statusWords[top], bottom ? statusWords[bottom] : logo?.name].filter(Boolean).join(', ')

  return (
    <span
      {...attributes}
      role={hidden ? undefined : 'img'}
      aria-label={hidden ? undefined : label}
      aria-hidden={ariaHidden}
      className={cx('ads-avatar', `ads-avatar--${pixels}`, `ads-avatar--${tone}`, className)}
    >
      <span className="ads-avatar__picture">
        {src && src !== failedSrc
          ? <img ref={image} className="ads-avatar__image" src={src} alt="" onError={() => setFailedSrc(src)} />
          : initials
            ? <span aria-hidden="true" className={`ads-type-${initialsType[pixels]}`}>{initials}</span>
            : <Person />}
      </span>
      {top && <TopStatus status={top} />}
      {bottom && <BottomStatus status={bottom} />}
      {logo && <span aria-hidden="true" className="ads-avatar__status ads-avatar__status--bottom ads-avatar__company"><span className="ads-avatar__logo">{logo.logo}</span></span>}
    </span>
  )
}

/** The first people, and how many are left. */
function split(children: ReactNode, max: number | undefined, defaultMax: number, total: number | undefined) {
  const people = Children.toArray(children)
  const shown = people.slice(0, Number.isInteger(max) && max! > 0 ? max : defaultMax)
  return { people, shown, more: Math.max(total ?? 0, people.length) - shown.length }
}

function More({ count, label, className }: { count: number; label: (count: number) => string; className: string }) {
  return (
    <li className={className}>
      {/* Right-to-left pages would turn "+9" into "9+". */}
      <span aria-hidden="true" dir="ltr">+{count}</span>
      <span className="ads-avatar-group__hidden">{label(count)}</span>
    </li>
  )
}

/**
 * Several people in little space: overlapping avatars, then "+9" for the rest. Use it for the
 * members of a project or the people in a meeting.
 *
 * It counts the rest for you. Use CompactAvatarGroup inside a row or a card.
 * @example
 * ```tsx
 * import { Avatar, AvatarGroup } from '@joseebasanta/agentic-design-system'
 *
 * <AvatarGroup aria-label="Project members" size={32} total={13}>
 *   <Avatar name="Sophia Williams" src="/people/sophia.jpg" />
 *   <Avatar name="Emma Wright" color="sky" />
 *   <Avatar name="Matthew Johnson" color="purple" />
 *   <Avatar name="Laura Perez" color="red" />
 * </AvatarGroup>
 * ```
 */
export function AvatarGroup(props: AvatarGroupProps) {
  const { children, max, total, size, moreLabel = avatarGroupDefaults.moreLabel, className, ...attributes } = props
  const { people, shown, more } = split(children, max, avatarGroupDefaults.max, total)
  devWarn('AvatarGroup', getAvatarGroupIssues(props, people.length))
  const pixels = avatarSizes.find((option) => option === size) ?? avatarGroupDefaults.size

  // Safari drops list semantics from lists without markers, unless the role is explicit.
  return (
    <GroupSize value={pixels}>
      <ul {...attributes} role="list" className={cx('ads-avatar-group', `ads-avatar-group--${pixels}`, className)}>
        {shown.map((person, index) => <li key={index}>{person}</li>)}
        {more > 0 && <More count={more} label={moreLabel} className={`ads-avatar-group__more ads-avatar--${pixels} ads-type-${moreType[pixels]}`} />}
      </ul>
    </GroupSize>
  )
}

/**
 * Several people in a small pill, for a row in a feed, a table cell or a card.
 *
 * Use AvatarGroup when the faces are the main content.
 * @example
 * ```tsx
 * import { Avatar, CompactAvatarGroup } from '@joseebasanta/agentic-design-system'
 *
 * <CompactAvatarGroup aria-label="Shared with" visualStyle="stroke" total={7}>
 *   <Avatar name="Sophia Williams" src="/people/sophia.jpg" />
 *   <Avatar name="Emma Wright" color="sky" />
 *   <Avatar name="Matthew Johnson" color="purple" />
 * </CompactAvatarGroup>
 * ```
 */
export function CompactAvatarGroup(props: CompactAvatarGroupProps) {
  const { children, max, total, size, visualStyle, moreLabel = compactAvatarGroupDefaults.moreLabel, className, ...attributes } = props
  const { people, shown, more } = split(children, max, compactAvatarGroupDefaults.max, total)
  devWarn('CompactAvatarGroup', getCompactAvatarGroupIssues(props, people.length))
  const pixels = compactAvatarGroupSizes.find((option) => option === size) ?? compactAvatarGroupDefaults.size

  return (
    <GroupSize value={pixels}>
      <ul {...attributes} role="list" className={cx(
        'ads-compact-avatar-group',
        `ads-compact-avatar-group--${pixels}`,
        visualStyle === 'stroke' && 'ads-compact-avatar-group--stroke',
        className,
      )}>
        {shown.map((person, index) => <li key={index}>{person}</li>)}
        {more > 0 && <More count={more} label={moreLabel} className={`ads-compact-avatar-group__more ads-type-${compactMoreType[pixels]}`} />}
      </ul>
    </GroupSize>
  )
}
