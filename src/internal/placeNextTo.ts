export interface Placement {
  /** Which side of the button the panel lines up with, in reading direction. */
  align: 'start' | 'end'
  /** Space to the button, and the smallest space to the edge of the window, in pixels. */
  gap: number
  edge: number
}

/** Puts a fixed panel below a button, or above it when only that fits. Never outside the window. */
export function placeNextTo(panel: HTMLElement, anchor: HTMLElement, { align, gap, edge }: Placement) {
  const target = anchor.getBoundingClientRect()
  const { offsetWidth: width, offsetHeight: height } = panel
  const { clientWidth, clientHeight } = document.documentElement
  const atLeft = (align === 'start') === (getComputedStyle(anchor).direction !== 'rtl')
  const left = Math.min(atLeft ? target.left : target.right - width, clientWidth - width - edge)
  const below = target.bottom + gap
  const above = target.top - gap - height
  const lowest = clientHeight - height - edge
  const top = below > lowest && above >= edge ? above : Math.min(below, lowest)
  panel.style.left = `${Math.max(edge, left)}px`
  panel.style.top = `${Math.max(edge, top)}px`
}
