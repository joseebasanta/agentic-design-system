import { useEffect, useState } from 'react'
import { Button, LinkButton, notify } from '@joseebasanta/agentic-design-system'

/**
 * Tells people that background work finished while they were doing something else.
 * Needs `<Toaster />` once at the app root.
 * - Say what is ready and link to it. It stays on screen because it has `actions`.
 * - Keep the result reachable on the page too; a notification can be closed by mistake.
 */
export function ResearchRun() {
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    // Replace with your agent run or job.
    const timer = setTimeout(() => {
      setRunning(false)
      notify('Your research is ready', {
        status: 'success',
        description: '12 sources on battery recycling, with a one-page summary.',
        actions: <LinkButton href="#report">Open report</LinkButton>,
      })
    }, 1000)
    return () => clearTimeout(timer)
  }, [running])

  return <Button loading={running} loadingMessage="Researching" onClick={() => setRunning(true)}>Start research</Button>
}
