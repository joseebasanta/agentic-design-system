import { LinkButton, ProgressBar } from '@joseebasanta/agentic-design-system'

export type PlanUsageProps = {
  storage: { usedGb: number; totalGb: number }
  images: { used: number; total: number }
}

/**
 * How much of a plan is used.
 * - `role="meter"`, because these numbers go up and down. Nothing gets "done".
 * - From 90% on the color changes, and the sentence says what that means.
 */
export function PlanUsage({ storage, images }: PlanUsageProps) {
  const imagesLeft = images.total - images.used
  const almostOut = imagesLeft <= images.total * 0.1

  return (
    <section aria-labelledby="usage-title" style={{ display: 'grid', gap: 'var(--ads-spacing-24)' }}>
      <h2 id="usage-title" className="ads-type-label-md" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Your plan</h2>
      <ProgressBar role="meter" value={storage.usedGb} max={storage.totalGb}
        description={`${storage.usedGb} GB of ${storage.totalGb} GB used.`}>
        Storage
      </ProgressBar>
      <ProgressBar role="meter" value={images.used} max={images.total} valueLabel={`${images.used} of ${images.total}`}
        status={almostOut ? 'warning' : 'information'}
        description={almostOut
          ? <>{imagesLeft} left this month. <LinkButton size="small" href="#plans">Compare plans</LinkButton></>
          : 'Starts again on the first day of the month.'}>
        Images
      </ProgressBar>
    </section>
  )
}
