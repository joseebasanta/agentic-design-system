import { Banner } from '@joseebasanta/agentic-design-system'

/**
 * Tells people they are offline, for as long as they are.
 * - `announce` makes screen readers say it, because it appears while someone is working.
 * - No close button: the problem is still there. It goes away when the connection is back.
 * - Pass `online` from your app, for example from the browser's `online` and `offline` events.
 */
export function ConnectionBanner({ online }: { online: boolean }) {
  if (online) return null
  return (
    <Banner status="warning" title="You are offline" announce>
      Your changes are saved on this device and will sync later.
    </Banner>
  )
}
