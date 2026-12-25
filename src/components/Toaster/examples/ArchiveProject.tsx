import { useRef, useState } from 'react'
import { Button, LinkButton, toast } from '@joseebasanta/agentic-design-system'

const allProjects = ['Website redesign', 'Spring campaign']

/**
 * Lets people undo instead of asking "Are you sure?" first. Needs `<Toaster />` once at the app root.
 * - A toast with `actions` stays until it is closed, so there is time to undo.
 * - `toast()` returns a function that closes it; call it when the action is done.
 * - The archived row is gone, so focus moves to the heading.
 */
export function ArchiveProject() {
  const [archived, setArchived] = useState<string[]>([])
  const heading = useRef<HTMLHeadingElement>(null)

  function archive(project: string) {
    setArchived((current) => [...current, project])
    heading.current?.focus()
    const close = toast(`${project} archived.`, {
      status: 'success',
      actions: <LinkButton onClick={() => {
        setArchived((current) => current.filter((item) => item !== project))
        close()
      }}>Undo</LinkButton>,
    })
  }

  const projects = allProjects.filter((project) => !archived.includes(project))
  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-12)', inlineSize: 'min(100%, 24rem)' }}>
      <h2 ref={heading} tabIndex={-1} className="ads-type-title-h6" style={{ margin: 0 }}>Projects</h2>
      {projects.map((project) => (
        <div key={project} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="ads-type-paragraph-sm">{project}</span>
          <Button size="small" appearance="neutral" visualStyle="stroke" aria-label={`Archive ${project}`} onClick={() => archive(project)}>Archive</Button>
        </div>
      ))}
      {projects.length === 0 && <p className="ads-type-paragraph-sm" style={{ margin: 0 }}>No active projects.</p>}
    </div>
  )
}
