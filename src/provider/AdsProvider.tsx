import { createContext, useContext } from 'react'
import type { AnchorHTMLAttributes, ComponentType, ReactNode, Ref } from 'react'

/** Props every navigation component passes to the link component. */
export type AdsLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  ref?: Ref<HTMLAnchorElement>
}

/** A router link such as Next.js `Link` or a React Router adapter. */
export type AdsLinkComponent = ComponentType<AdsLinkProps>

interface AdsContextValue {
  linkComponent?: AdsLinkComponent
}

const AdsContext = createContext<AdsContextValue>({})

export interface AdsProviderProps {
  /**
   * Component used to render enabled navigation in LinkButton, BreadcrumbItem, StepIndicatorItem,
   * TabMenuItem, Tag, CommandMenuItem and ProviderAuthButton, for client-side routing. It receives `href`, `ref`,
   * `className` and native anchor attributes, and must render an `<a>`.
   * Omit it to render a native anchor.
   */
  linkComponent?: AdsLinkComponent
  children: ReactNode
}

/**
 * Optional app-level configuration. Wrap the app once.
 * @example
 * ```tsx
 * import NextLink from 'next/link'
 * import { AdsProvider } from '@joseebasanta/agentic-design-system'
 *
 * <AdsProvider linkComponent={NextLink}>{children}</AdsProvider>
 * ```
 */
export function AdsProvider({ linkComponent, children }: AdsProviderProps) {
  return <AdsContext.Provider value={{ linkComponent }}>{children}</AdsContext.Provider>
}

/** @internal Returns the configured link component, or a native anchor. */
export function useLinkComponent(): AdsLinkComponent | 'a' {
  return useContext(AdsContext).linkComponent ?? 'a'
}
