import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { CompactButton } from '../CompactButton'
import { KeyIcon } from '../KeyIcon'
import { contentLabelDefaults } from './ContentLabel.defaults'
import { getContentCardIssues, getContentLabelIssues, headingLevels, present } from './ContentLabel.contract'
import './ContentLabel.css'

export type ContentLabelHeadingLevel = 2 | 3 | 4 | 5 | 6
/** Height with one line of description: medium 40, large 48 px. */
export type ContentLabelSize = 'medium' | 'large'

interface ContentProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title'> {
  /** The title: a name or a few words, such as "Change password". */
  children: string
  /** Short muted text after the title: "(You)", "2 min ago". */
  sublabel?: string
  /** One sentence under the title. */
  description?: ReactNode
  /** Icon in a circle at the start: `<Icon name="lock-line" />`. Its size is set for you. */
  leadingIcon?: ReactNode
  /**
   * Picture at the start, in place of `leadingIcon`: an `Avatar`, a logo or a colored `KeyIcon`.
   * Screen readers skip it, because the title says who or what it is.
   */
  media?: ReactNode
  /**
   * Makes the title a heading, 2 to 6. Set it when this is the title of a card or a section.
   * Leave it out in a list of people or settings.
   */
  headingLevel?: ContentLabelHeadingLevel
}

export interface ContentLabelProps extends ContentProps {
  /**
   * `large` has a 16 px title and a 14 px description.
   * @default 'medium'
   */
  size?: ContentLabelSize
  /** A `Badge` or `StatusBadge` at the end of the row. */
  badge?: ReactNode
  /** Buttons at the end of the row, after the badge. */
  actions?: ReactNode
}

export interface ContentCardProps extends ContentProps {
  /** A small `Badge` after the title: `<Badge size="small" color="blue">New</Badge>`. */
  badge?: ReactNode
  /** Shows a close button. Your code hides the card and moves the focus to what comes next. */
  onDismiss?: () => void
  /**
   * Name of the close button for screen readers.
   * @default `Dismiss ${children}`
   */
  dismissLabel?: string
}

function Content({ children, sublabel, badge, description, leadingIcon, media, headingLevel, large = false }: Omit<ContentProps, keyof ComponentPropsWithRef<'div'>> & {
  children: string
  badge?: ReactNode
  large?: boolean
}) {
  const level = headingLevels.find((option) => option === headingLevel)
  const Title = level ? `h${level}` as const : 'span'
  return (
    <>
      {present(media) ? <span className="ads-content-label__media" aria-hidden="true">{media}</span>
        : present(leadingIcon) ? <KeyIcon icon={leadingIcon} size={large ? 48 : 40} /> : null}
      <div className="ads-content-label__text">
        <div className="ads-content-label__title-row">
          <Title className={cx(large ? 'ads-type-label-md' : 'ads-type-label-sm', 'ads-content-label__title')}>{children}</Title>
          {sublabel && <span className="ads-type-paragraph-xs ads-content-label__muted">{sublabel}</span>}
          {present(badge) && badge}
        </div>
        {present(description) && (
          <div className={cx(large ? 'ads-type-paragraph-sm' : 'ads-type-paragraph-xs', 'ads-content-label__muted')}>{description}</div>
        )}
      </div>
    </>
  )
}

/**
 * A title with a sentence, and an icon or picture before it: the top of a card, a person in a list,
 * a setting with its button. It has no border: use ContentCard for a box of its own.
 *
 * To name a field, use Label. To choose something, use Checkbox or CheckboxCard.
 * @example
 * ```tsx
 * import { Avatar, Badge, ContentLabel, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <ContentLabel headingLevel={2} leadingIcon={<Icon name="lock-line" />}
 *   description="Use a password you do not use anywhere else.">Change password</ContentLabel>
 *
 * <ContentLabel media={<Avatar name="Emma Wright" />} description="Front-end developer"
 *   badge={<Badge>Owner</Badge>}>Emma Wright</ContentLabel>
 * ```
 */
export function ContentLabel(props: ContentLabelProps) {
  const {
    children, sublabel, description, leadingIcon, media, headingLevel, badge, actions,
    size = contentLabelDefaults.size, className, ...attributes
  } = props
  devWarn('ContentLabel', getContentLabelIssues(props))
  return (
    <div {...attributes} className={cx('ads-content-label', className)}>
      <Content {...{ children, sublabel, description, leadingIcon, media, headingLevel }} large={size === 'large'} />
      {(present(badge) || present(actions)) && <div className="ads-content-label__end">{badge}{actions}</div>}
    </div>
  )
}

/**
 * A title with a sentence in a small card, which people can close: a tip, something new, a suggestion.
 *
 * Use Alert when something is wrong or needs an answer, and CheckboxCard to choose.
 * @example
 * ```tsx
 * import { Badge, ContentCard, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <ContentCard leadingIcon={<Icon name="calendar-line" />} badge={<Badge size="small" color="blue">New</Badge>}
 *   description="Get your numbers every Monday." onDismiss={hide}>Weekly reports</ContentCard>
 * ```
 */
export function ContentCard(props: ContentCardProps) {
  const {
    children, sublabel, description, leadingIcon, media, headingLevel, badge, onDismiss, dismissLabel = `Dismiss ${children}`,
    className, ...attributes
  } = props
  devWarn('ContentCard', getContentCardIssues(props))
  return (
    <div {...attributes} className={cx('ads-content-label', 'ads-content-card', className)}>
      <Content {...{ children, sublabel, description, leadingIcon, media, headingLevel, badge }} />
      {onDismiss && <CompactButton icon={<Icon name="close-line" size={20} />} aria-label={dismissLabel} onClick={() => onDismiss()} />}
    </div>
  )
}
