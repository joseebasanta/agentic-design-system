import { Children, createContext, Fragment, isValidElement, use } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import { breadcrumbItemDefaults, breadcrumbsDefaults } from './Breadcrumbs.defaults'
import { breadcrumbsDividers, getBreadcrumbItemIssues, getBreadcrumbsIssues } from './Breadcrumbs.contract'
import './Breadcrumbs.css'

/** The mark between two levels. */
export type BreadcrumbsDivider = 'arrow' | 'slash' | 'dot'

export interface BreadcrumbsProps extends Omit<ComponentPropsWithRef<'nav'>, 'children' | 'color' | 'role'> {
  /** One `BreadcrumbItem` per level, from the top level to the current page. */
  children?: ReactNode
  /**
   * The mark between levels. Use the same one everywhere in a product.
   * @default 'arrow'
   */
  divider?: BreadcrumbsDivider
  /**
   * The name screen readers use for this navigation. Translate it.
   * @default 'Breadcrumbs'
   */
  'aria-label'?: string
}

export interface BreadcrumbItemProps extends Omit<ComponentPropsWithRef<'a'>, 'children' | 'color' | 'role'> {
  /** The name of the page, the same as its title. */
  children: string
  /** Where this level goes. Leave it out for the current page, which is the last item. */
  href?: string
  /** Optional icon before the name: `<Icon name="settings-2-line" size={20} />`. */
  leadingIcon?: ReactNode
  /**
   * Shows only the icon, and keeps the name for screen readers. Use it for a home icon.
   * @default false
   */
  iconOnly?: boolean
}

/** Set around each item: whether it is the last one. Undefined outside Breadcrumbs. */
const LastItemContext = createContext<boolean | undefined>(undefined)

/** Every level gets its own list item, also when some come together in a fragment. */
function toLevels(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? toLevels(child.props.children) : [child])
}

/**
 * The path from the top of the product to the current page, with a link to every level above it.
 * Use it above the page title when pages are two or more levels deep.
 * @example
 * ```tsx
 * import { BreadcrumbItem, Breadcrumbs, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <Breadcrumbs>
 *   <BreadcrumbItem href="/" leadingIcon={<Icon name="home-smile-2-line" size={20} />} iconOnly>Home</BreadcrumbItem>
 *   <BreadcrumbItem href="/blog">Blog</BreadcrumbItem>
 *   <BreadcrumbItem>The power of minimalism in design</BreadcrumbItem>
 * </Breadcrumbs>
 * ```
 */
export function Breadcrumbs(props: BreadcrumbsProps) {
  const {
    children,
    divider: requestedDivider = breadcrumbsDefaults.divider,
    'aria-label': label = breadcrumbsDefaults['aria-label'],
    className,
    ...attributes
  } = props
  const items = toLevels(children)
  devWarn('Breadcrumbs', getBreadcrumbsIssues(props, items.length))
  if (items.length === 0) return null

  // Untyped callers can pass anything: fall back to the default.
  const divider = breadcrumbsDividers.find((option) => option === requestedDivider) ?? breadcrumbsDefaults.divider

  return (
    <nav {...attributes} aria-label={label} className={cx('ads-breadcrumbs', className)}>
      <ol className="ads-breadcrumbs__list">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            // The position is the identity of a level: the list always starts at the top.
            <li key={index} className="ads-breadcrumbs__level">
              <LastItemContext value={last}>{item}</LastItemContext>
              {!last && (
                <span className="ads-type-label-sm ads-breadcrumbs__divider" aria-hidden="true">
                  {divider === 'arrow' ? <Icon name="arrow-right-s-line" size={20} /> : divider === 'slash' ? '/' : '•'}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/**
 * One level of Breadcrumbs. With `href` it is a link. The last item without `href` is the current
 * page. Uses the AdsProvider `linkComponent` when set, so client-side routing works.
 * @example
 * ```tsx
 * import { BreadcrumbItem, Breadcrumbs } from '@joseebasanta/agentic-design-system'
 *
 * <Breadcrumbs>
 *   <BreadcrumbItem href="/settings">Settings</BreadcrumbItem>
 *   <BreadcrumbItem>Notifications</BreadcrumbItem>
 * </Breadcrumbs>
 * ```
 */
export function BreadcrumbItem(props: BreadcrumbItemProps) {
  const {
    children,
    href,
    leadingIcon,
    iconOnly: requestedIconOnly = breadcrumbItemDefaults.iconOnly,
    className,
    ...attributes
  } = props
  const LinkComponent = useLinkComponent()
  const last = use(LastItemContext)
  devWarn('BreadcrumbItem', getBreadcrumbItemIssues(props, last !== undefined))

  const hasIcon = leadingIcon != null && leadingIcon !== false
  const iconOnly = requestedIconOnly && hasIcon
  const classes = cx('ads-type-label-sm', 'ads-breadcrumb-item', iconOnly && 'ads-breadcrumb-item--icon-only', className)
  const content = <>
    {hasIcon && <span className="ads-breadcrumb-item__icon" aria-hidden="true">{leadingIcon}</span>}
    <span className={iconOnly ? 'ads-breadcrumb-item__visually-hidden' : 'ads-breadcrumb-item__label'}>{children}</span>
  </>

  if (href === undefined) {
    // An anchor without href is HTML's placeholder for a link that is not active: not focusable, read as text.
    return <a aria-current={last ? 'page' : undefined} {...attributes} className={classes}>{content}</a>
  }
  return <LinkComponent {...attributes} href={href} className={classes}>{content}</LinkComponent>
}
